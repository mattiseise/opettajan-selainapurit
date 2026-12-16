"""Tekee kuvakkeet ja pakkaa lisäosan zipiksi: dist/opettajan-selainapurit-<versio>.zip.

    uv run --with playwright==1.64.1 python scripts/pakkaa.py

Selainta tarvitaan vain, kun kuvakkeet puuttuvat.
"""

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "laajennus"
KOKEILU = "kokeilu.js"  # automaattinen päivitys vain kansiosta asennetussa versiossa
KOOT = (16, 32, 48, 128)
# Taulukko, jonka yksi rivi on korostettu. Värit Business Collegen paletista.
SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="{k}" height="{k}">
<rect width="128" height="128" fill="#3f1424"/>
<rect x="20" y="24" width="88" height="18" fill="#f4f5f2"/>
<rect x="20" y="55" width="88" height="18" fill="#ffc0cb"/>
<rect x="20" y="86" width="88" height="18" fill="#f4f5f2"/></svg>"""


def tee_kuvakkeet() -> None:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        for koko in KOOT:
            page.set_content(f"<body style='margin:0'>{SVG.format(k=koko)}</body>")
            page.locator("svg").screenshot(path=str(SOURCE / "ikonit" / f"ikoni-{koko}.png"))
        browser.close()


def main() -> None:
    if not all((SOURCE / "ikonit" / f"ikoni-{koko}.png").exists() for koko in KOOT):
        tee_kuvakkeet()
    versio = json.loads((SOURCE / "manifest.json").read_text(encoding="utf-8"))["version"]
    kohde = ROOT / "dist" / f"opettajan-selainapurit-{versio}.zip"
    kohde.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(kohde, "w", zipfile.ZIP_DEFLATED) as paketti:
        for polku in sorted(SOURCE.rglob("*")):
            if not polku.is_file() or polku.name.startswith(".") or polku.name == KOKEILU:
                continue
            nimi = str(polku.relative_to(SOURCE))
            if nimi == "valikko/valikko.html":
                sivu = polku.read_text(encoding="utf-8")
                rivi = f'  <script src="{KOKEILU}"></script>\n'
                if rivi not in sivu:
                    raise SystemExit(f"{nimi}: riviä {rivi.strip()} ei löydy")
                paketti.writestr(nimi, sivu.replace(rivi, ""))
            else:
                paketti.write(polku, nimi)
    print(f"OK {kohde.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
