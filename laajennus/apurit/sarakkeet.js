/*
 * Wilma, tuntimerkinnät: opettaja valitsee, mitkä taulukon sarakkeet näkyvät.
 *
 * Taulukko tunnistetaan luokasta "detail-table" ja siitä, että otsikkorivillä on Nimi-sarake.
 * Muissa taulukoissa otsikko voisi olla opiskelijan nimi, joten niihin ei kosketa eikä niiden
 * otsikoita tallenneta. Selaimeen tallentuvat vain piilotettujen sarakkeiden otsikot.
 */
(() => {
  'use strict';

  const POLKU = /^\/(?:![^/]+\/)?(?:groups|profiles\/classes)\/.+\/attendance/;
  const NIMIOTSIKOT = new Set(['nimi', 'name', 'namn']);
  const TYYLI = `
    :host { all: initial; position: fixed; z-index: 99999; }
    * { box-sizing: border-box; font-family: Montserrat, "Helvetica Neue", Arial, sans-serif; }
    button { min-height: 36px; padding: 6px 14px; border: 1.5px solid #3f1424; border-radius: 999px;
      background: #fff; color: #3f1424; font-size: 14px; font-weight: 600; cursor: pointer; }
    button:hover { background: #eae3da; }
    button.paa { background: #3f1424; color: #fff; }
    button.paa:hover { background: #2d1f21; }
    :focus-visible { outline: 3px solid #3f1424; outline-offset: 2px; }
    .palkki { display: flex; gap: 4px; touch-action: none; }
    .avaa { white-space: nowrap; }
    .siirra { padding: 6px 10px; cursor: grab; }
    .vedetaan button { cursor: grabbing; }
    section { position: absolute; display: flex; flex-direction: column; width: 270px; padding: 14px; border: 1.5px solid #3f1424;
      background: #fff; color: #000; font-size: 14px; line-height: 1.4; }
    [hidden] { display: none !important; }
    h2 { margin: 0 0 8px; color: #3f1424; font-size: 16px; line-height: 1.2; }
    ul { flex: 1 1 auto; min-height: 60px; margin: 0 0 12px; padding: 0; overflow: auto; list-style: none; }
    section button { flex: none; align-self: flex-start; }
    label { display: flex; align-items: center; gap: 10px; min-height: 30px; cursor: pointer;
      overflow-wrap: anywhere; }
    input { flex: none; width: 18px; height: 18px; margin: 0 0 0 4px; accent-color: #3f1424; }
    p { margin: 10px 0 0; font-size: 13px; }`;

  const OHJE = 'Tiedot pysyvät Wilmassa. Valinta muuttaa vain omaa näkymääsi.';
  const PIILOSSA = 'data-apuri-piilossa';
  const LEVEYS = 'data-apuri-leveys';
  const REUNA = 16;
  const siisti = (teksti) => (teksti ?? '').replace(/\s+/g, ' ').trim();
  let paneeli = null;

  function taulukot() {
    return [...document.querySelectorAll('table.detail-table')].filter((taulukko) =>
      [...(taulukko.tHead?.rows[0]?.cells ?? [])]
        .some((solu) => NIMIOTSIKOT.has(siisti(solu.textContent).toLowerCase())));
  }

  function palautaSolu(solu) {
    solu.removeAttribute(PIILOSSA);
    if (!solu.hasAttribute(LEVEYS)) return;
    solu.colSpan = Number(solu.getAttribute(LEVEYS));
    solu.removeAttribute(LEVEYS);
  }

  function naytaKaikki() {
    document.querySelectorAll(`[${PIILOSSA}], [${LEVEYS}]`).forEach(palautaSolu);
  }

  /**
   * Jokaisen solun todellinen paikka: ensimmäinen sarake ja leveys. Yhdistetty solu voi viedä monta
   * saraketta (colspan) tai jatkua alemmille riveille (rowspan), jolloin se siirtää niiden soluja.
   */
  function asemat(taulukko) {
    const tulos = [];
    for (const osa of [taulukko.tHead, ...taulukko.tBodies, taulukko.tFoot]) {
      let jatkuvat = new Map(); // sarake -> montako riviä ylempi solu vielä jatkuu
      for (const rivi of osa?.rows ?? []) {
        const seuraavat = new Map([...jatkuvat].filter(([, n]) => n > 1).map(([i, n]) => [i, n - 1]));
        let alku = 0;
        for (const solu of rivi.cells) {
          while (jatkuvat.has(alku)) alku += 1;
          const leveys = solu.colSpan;
          const rivit = solu.rowSpan === 0 ? Infinity : solu.rowSpan;
          if (rivit > 1) for (let i = 0; i < leveys; i += 1) seuraavat.set(alku + i, rivit - 1);
          tulos.push({ solu, rivi, alku, leveys });
          alku += leveys;
        }
        jatkuvat = seuraavat;
      }
    }
    return tulos;
  }

  /** Piilottaa valitut sarakkeet ja palauttaa taulukon sarakkeiden nimet. */
  function rajaa(taulukko, piilotetut) {
    for (const rivi of taulukko.rows) [...rivi.cells].forEach(palautaSolu);
    const solut = asemat(taulukko);
    const otsikot = solut.filter(({ rivi }) => rivi === taulukko.tHead.rows[0])
      .map(({ solu, alku, leveys }) => ({ nimi: siisti(solu.textContent), alku, leveys }))
      .filter(({ nimi }) => nimi);
    const piilossa = new Set();
    for (const { nimi, alku, leveys } of otsikot) {
      if (piilotetut.has(nimi)) for (let i = 0; i < leveys; i += 1) piilossa.add(alku + i);
    }
    for (const { solu, alku, leveys } of solut) {
      let nakyvia = 0;
      for (let i = 0; i < leveys; i += 1) if (!piilossa.has(alku + i)) nakyvia += 1;
      if (nakyvia === 0) {
        solu.setAttribute(PIILOSSA, '');
      } else if (nakyvia < leveys) {
        solu.setAttribute(LEVEYS, leveys);
        solu.colSpan = nakyvia;
      }
    }
    return otsikot.map(({ nimi }) => nimi);
  }

  function luo(tagi, ominaisuudet = {}, ...lapset) {
    const elementti = Object.assign(document.createElement(tagi), ominaisuudet);
    elementti.append(...lapset);
    return elementti;
  }

  /** Jos lisäosa on päivittynyt sivun ollessa auki, tallennus ei onnistu: palautetaan koko taulukko. */
  async function tallenna(piilotetut) {
    try {
      await chrome.storage.local.set({ piilotetut });
    } catch {
      naytaKaikki();
      if (!paneeli) return;
      paneeli.viesti.textContent = 'Lisäosa on päivittynyt. Lataa sivu uudelleen.';
      paneeli.avaa.textContent = 'Sarakkeet';
      paneeli.kaikki.disabled = true;
      paneeli.lista.querySelectorAll('input').forEach((ruutu) => { ruutu.checked = true; });
    }
  }

  const rajoissa = (luku) => Math.min(1, Math.max(0, luku));

  function luoPaneeli() {
    const isanta = document.createElement('div');
    isanta.id = 'opettajan-apurit-sarakkeet';
    const juuri = isanta.attachShadow({ mode: 'closed' });
    const avaa = luo('button', { type: 'button', className: 'avaa' });
    avaa.setAttribute('aria-expanded', 'false');
    avaa.setAttribute('aria-controls', 'valinnat');
    const lista = luo('ul');
    const viesti = luo('p', { textContent: OHJE });
    viesti.setAttribute('role', 'status');
    const kaikki = luo('button', { type: 'button', className: 'paa', textContent: 'Piilota kaikki' });
    const otsikko = luo('h2', { id: 'otsikko', textContent: 'Näkyvät sarakkeet' });
    const osio = luo('section', { id: 'valinnat', hidden: true }, otsikko, lista, kaikki,
      viesti);
    osio.setAttribute('aria-labelledby', 'otsikko');

    const siirra = luo('button', { type: 'button', className: 'siirra', textContent: '⠿',
      title: 'Siirrä painiketta vetämällä tai nuolinäppäimillä' });
    siirra.setAttribute('aria-label', siirra.title);
    const palkki = luo('div', { className: 'palkki' }, siirra, avaa);

    // Paikka on osuus ikkunan vapaasta tilasta (0 = vasen tai ylä, 1 = oikea tai ala).
    let paikka = { x: 1, y: 1 };
    const tila = () => ({
      leveys: Math.max(1, innerWidth - palkki.offsetWidth - 2 * REUNA),
      korkeus: Math.max(1, innerHeight - palkki.offsetHeight - 2 * REUNA),
    });
    function sijoita(uusi) {
      if (Number.isFinite(uusi?.x) && Number.isFinite(uusi?.y)) {
        paikka = { x: rajoissa(uusi.x), y: rajoissa(uusi.y) };
      }
      const { leveys, korkeus } = tila();
      isanta.style.left = `${REUNA + paikka.x * leveys}px`;
      isanta.style.top = `${REUNA + paikka.y * korkeus}px`;
      const alhaalla = paikka.y > 0.5;
      const oikealla = paikka.x > 0.5;
      osio.style.inset = `${alhaalla ? 'auto' : 'calc(100% + 8px)'} ${oikealla ? '0' : 'auto'} `
        + `${alhaalla ? 'calc(100% + 8px)' : 'auto'} ${oikealla ? 'auto' : '0'}`;
      const ylapuolella = REUNA + paikka.y * korkeus;
      const vapaana = alhaalla ? ylapuolella : innerHeight - ylapuolella - palkki.offsetHeight;
      osio.style.maxHeight = `${Math.max(180, vapaana - 2 * REUNA)}px`;
    }
    const siirraPikseleina = (dx, dy, alusta = paikka) => {
      const { leveys, korkeus } = tila();
      sijoita({ x: alusta.x + dx / leveys, y: alusta.y + dy / korkeus });
    };
    const tallennaPaikka = () => chrome.storage.local.set({ paikka }).catch(() => {});

    let veto = null;
    let vedettiin = false;
    palkki.addEventListener('pointerdown', (tapahtuma) => {
      vedettiin = false;
      if (tapahtuma.button !== 0) return;
      veto = { x: tapahtuma.clientX, y: tapahtuma.clientY, alusta: paikka };
      // Nopea veto karkaa painikkeen päältä, joten liikettä seurataan koko ikkunassa.
      addEventListener('pointermove', veda);
      addEventListener('pointerup', lopeta);
      addEventListener('pointercancel', lopeta);
    });
    function veda(tapahtuma) {
      const dx = tapahtuma.clientX - veto.x;
      const dy = tapahtuma.clientY - veto.y;
      if (!vedettiin) {
        if (Math.hypot(dx, dy) < 5) return;
        vedettiin = true;
        palkki.classList.add('vedetaan');
        oma.vedetaan = true;
      }
      siirraPikseleina(dx, dy, veto.alusta);
    }
    function lopeta(tapahtuma) {
      removeEventListener('pointermove', veda);
      removeEventListener('pointerup', lopeta);
      removeEventListener('pointercancel', lopeta);
      if (vedettiin && tapahtuma.isTrusted) tallennaPaikka();
      veto = null;
      oma.vedetaan = false;
      palkki.classList.remove('vedetaan');
    }
    siirra.addEventListener('keydown', (tapahtuma) => {
      const suunta = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[tapahtuma.key];
      if (!suunta) return;
      tapahtuma.preventDefault();
      siirraPikseleina(...suunta);
      if (tapahtuma.isTrusted) tallennaPaikka();
    });
    const ikkunaMuuttui = () => { if (isanta.isConnected) sijoita(); };
    addEventListener('resize', ikkunaMuuttui);

    const nayta = (auki) => {
      osio.hidden = !auki;
      avaa.setAttribute('aria-expanded', String(auki));
    };
    avaa.addEventListener('click', () => { if (!vedettiin) nayta(osio.hidden); });
    juuri.addEventListener('keydown', (tapahtuma) => {
      if (tapahtuma.key !== 'Escape' || osio.hidden) return;
      nayta(false);
      avaa.focus();
    });
    // Jos jokin sarake on piilossa, painike näyttää kaikki. Muuten se piilottaa kaikki.
    kaikki.addEventListener('click', (tapahtuma) => {
      if (tapahtuma.isTrusted) tallenna(oma.maara ? [] : [...new Set([...oma.piilotetut, ...oma.sarakkeet])]);
    });
    const tyyli = new CSSStyleSheet();
    tyyli.replaceSync(TYYLI);
    juuri.adoptedStyleSheets = [tyyli];
    juuri.append(palkki, osio);
    document.body.append(isanta);
    const oma = { isanta, avaa, lista, kaikki, viesti, sijoita, nimet: '', sarakkeet: [], maara: 0,
      piilotetut: new Set(), vedetaan: false,
      poista() { removeEventListener('resize', ikkunaMuuttui); isanta.remove(); } };
    return oma;
  }

  function paivitaPaneeli(nimet, piilotetut, paikka) {
    if (paneeli && !paneeli.isanta.isConnected) { paneeli.poista(); paneeli = null; }
    paneeli ??= luoPaneeli();
    paneeli.piilotetut = piilotetut;
    paneeli.sarakkeet = nimet;
    const avain = JSON.stringify(nimet);
    if (paneeli.nimet !== avain) {
      paneeli.nimet = avain;
      paneeli.lista.replaceChildren(...nimet.map((nimi) => {
        const ruutu = luo('input', { type: 'checkbox', value: nimi });
        ruutu.addEventListener('change', (tapahtuma) => {
          if (!tapahtuma.isTrusted) return;
          const uudet = new Set(paneeli.piilotetut);
          if (ruutu.checked) uudet.delete(nimi);
          else uudet.add(nimi);
          tallenna([...uudet]);
        });
        return luo('li', {}, luo('label', {}, ruutu, luo('span', { textContent: nimi })));
      }));
    }
    for (const ruutu of paneeli.lista.querySelectorAll('input')) {
      ruutu.checked = !piilotetut.has(ruutu.value);
    }
    const maara = nimet.filter((nimi) => piilotetut.has(nimi)).length;
    paneeli.maara = maara;
    paneeli.kaikki.textContent = maara ? 'Näytä kaikki' : 'Piilota kaikki';
    paneeli.avaa.textContent = maara ? `Sarakkeet (${maara} piilossa)` : 'Sarakkeet';
    if (!paneeli.vedetaan) paneeli.sijoita(paikka);
  }

  function pysayta() {
    naytaKaikki();
    paneeli?.poista();
    paneeli = null;
  }

  OpettajanApurit.rekisteroi({
    id: 'sarakkeet',
    paivita(asetukset) {
      const loydetyt = POLKU.test(location.pathname) ? taulukot() : [];
      if (!loydetyt.length) { pysayta(); return; }
      const piilotetut = new Set(Array.isArray(asetukset.piilotetut) ? asetukset.piilotetut : []);
      const nimet = new Set(loydetyt.flatMap((taulukko) => rajaa(taulukko, piilotetut)));
      paivitaPaneeli([...nimet], piilotetut, asetukset.paikka);
    },
    pysayta,
    tila() {
      if (!POLKU.test(location.pathname)) return null;
      return { tunnistettu: Boolean(paneeli), maara: paneeli?.maara ?? 0 };
    },
  });
})();
