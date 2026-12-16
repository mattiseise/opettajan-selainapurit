# AGENTS.md: Opettajan selainapurit

Chrome- ja Edge-lisäosa Business Collegen opettajille. Koodi on kansiossa `laajennus/`.

## Säännöt

1. **Lisäosa muuttaa vain opettajan omaa näkymää.** Se ei täytä kenttiä, paina sivun painikkeita eikä tallenna mitään Wilmaan tai itslearningiin.
2. **Ei verkkopyyntöjä.** Ei myöskään kävijäseurantaa eikä ulkoisia fontteja tai skriptejä.
3. **Opiskelijatietoja ei tallenneta.** `chrome.storage.local` sisältää vain avaimet `paalla` (kytkimet), `piilotetut` (sarakkeiden otsikot) ja `paikka` (Sarakkeet-painikkeen paikka). Otsikoita luetaan vain taulukosta, jossa on Nimi-sarake. Älä löysennä tätä ehtoa.
4. **Ainoa käyttöoikeus on `storage`**, ja sivustoja on kaksi: `bc.inschool.fi` ja `space.itslearning.com`.
5. **Wilman riveillä vaihtuu vain taustaväri** (Matti 16.12.2026). Merkinnän kirjaimet kertovat saman ilman väriä. itslearningin soluissa on lisäksi reunaviiva.
6. **Agentit eivät kirjaudu Wilmaan.** Tunnistusehdot tulevat Matin omista skripteistä, ja Matti kokeilee muutokset oikeilla sivuilla. Keksittyjä testisivuja ei tehdä (Matti 16.12.2026).
7. Repoon ei tallenneta kuvakaappauksia eikä sivujen sisältöä Wilmasta tai itslearningista.

## Muutoksen jälkeen

Nosta versio tiedostossa `laajennus/manifest.json` (ilman sitä Matin asennus ei päivity), tarkista että lisäosa latautuu ilman virheitä, ja tee paketti komennolla `uv run --with playwright==1.64.1 python scripts/pakkaa.py`. Jakelu kaupan kautta tai kollegoille vaatii Matin luvan.

Matin oma asennus ladataan suoraan repon kansiosta `laajennus`. Se päivittyy itsestään, kun versio nousee ja valikko avataan (`valikko/kokeilu.js`). Paketista tämä tiedosto jätetään pois.

`README.md` on opettajan ja IT:n käyttöohje. Päivitä se, kun toiminta, oikeudet tai tallennettavat tiedot muuttuvat. Jaettava zip viedään GitHubin Releases-sivulle.
