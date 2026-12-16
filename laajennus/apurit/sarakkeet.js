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
    :host { all: initial; position: fixed; top: 120px; right: 16px; z-index: 99999; }
    * { box-sizing: border-box; font-family: Montserrat, "Helvetica Neue", Arial, sans-serif; }
    button { min-height: 36px; padding: 6px 14px; border: 1.5px solid #3f1424; border-radius: 999px;
      background: #fff; color: #3f1424; font-size: 14px; font-weight: 600; cursor: pointer; }
    button:hover { background: #eae3da; }
    button.paa { background: #3f1424; color: #fff; }
    button.paa:hover { background: #2d1f21; }
    :focus-visible { outline: 3px solid #3f1424; outline-offset: 2px; }
    .avaa { display: block; margin-left: auto; }
    section { width: 270px; margin-top: 8px; padding: 14px; border: 1.5px solid #3f1424;
      background: #fff; color: #000; font-size: 14px; line-height: 1.4; }
    [hidden] { display: none !important; }
    h2 { margin: 0 0 8px; color: #3f1424; font-size: 16px; line-height: 1.2; }
    ul { max-height: 46vh; margin: 0 0 12px; padding: 0; overflow: auto; list-style: none; }
    label { display: flex; align-items: center; gap: 10px; min-height: 30px; cursor: pointer;
      overflow-wrap: anywhere; }
    input { flex: none; width: 18px; height: 18px; margin: 0 0 0 4px; accent-color: #3f1424; }
    p { margin: 10px 0 0; font-size: 13px; }`;

  const OHJE = 'Tiedot pysyvät Wilmassa. Valinta muuttaa vain omaa näkymääsi.';
  const PIILOSSA = 'data-apuri-piilossa';
  const siisti = (teksti) => (teksti ?? '').replace(/\s+/g, ' ').trim();
  let paneeli = null;

  function taulukot() {
    return [...document.querySelectorAll('table.detail-table')].filter((taulukko) =>
      [...(taulukko.tHead?.rows[0]?.cells ?? [])]
        .some((solu) => NIMIOTSIKOT.has(siisti(solu.textContent).toLowerCase())));
  }

  function naytaKaikki() {
    document.querySelectorAll(`[${PIILOSSA}]`).forEach((solu) => solu.removeAttribute(PIILOSSA));
  }

  /** Rivin solut ja niiden paikat. Yhdistetty solu (colspan) vie monta saraketta. */
  function asemat(rivi) {
    let sarake = 0;
    return [...rivi.cells].map((solu) => {
      const alku = sarake;
      sarake += solu.colSpan;
      return { solu, alku, loppu: sarake - 1 };
    });
  }

  /**
   * Voiko sarakkeet piilottaa niin, että otsikot ja luvut pysyvät kohdakkain? Kesken rivin oleva solu
   * ei saa ulottua usealle riville eikä olla puoliksi piilotettu.
   */
  function kohdistuu(rivit, piilossa) {
    return rivit.every((solut) => solut.slice(0, -1).every(({ solu, alku, loppu }) => {
      let maara = 0;
      for (let i = alku; i <= loppu; i += 1) if (piilossa.has(i)) maara += 1;
      return solu.rowSpan === 1 && (maara === 0 || maara === loppu - alku + 1);
    }));
  }

  function rajaa(taulukko, piilotetut) {
    const otsikot = asemat(taulukko.tHead.rows[0])
      .map(({ solu, alku, loppu }) => ({ nimi: siisti(solu.textContent), alku, loppu }))
      .filter(({ nimi }) => nimi);
    const piilossa = new Set();
    for (const { nimi, alku, loppu } of otsikot) {
      if (piilotetut.has(nimi)) for (let i = alku; i <= loppu; i += 1) piilossa.add(i);
    }
    const rivit = [...taulukko.rows].map(asemat);
    const onnistuu = !piilossa.size || kohdistuu(rivit, piilossa);
    for (const solut of rivit) {
      for (const { solu, alku, loppu } of solut) {
        let piiloon = onnistuu;
        for (let i = alku; i <= loppu; i += 1) if (!piilossa.has(i)) piiloon = false;
        solu.toggleAttribute(PIILOSSA, piiloon);
      }
    }
    return { nimet: otsikot.map(({ nimi }) => nimi), onnistuu };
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
      paneeli.lista.querySelectorAll('input').forEach((ruutu) => { ruutu.checked = true; });
    }
  }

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
    const kaikki = luo('button', { type: 'button', className: 'paa', textContent: 'Näytä kaikki' });
    const otsikko = luo('h2', { id: 'otsikko', textContent: 'Näkyvät sarakkeet' });
    const osio = luo('section', { id: 'valinnat', hidden: true }, otsikko, lista, kaikki,
      viesti);
    osio.setAttribute('aria-labelledby', 'otsikko');

    const nayta = (auki) => {
      osio.hidden = !auki;
      avaa.setAttribute('aria-expanded', String(auki));
    };
    avaa.addEventListener('click', () => nayta(osio.hidden));
    juuri.addEventListener('keydown', (tapahtuma) => {
      if (tapahtuma.key !== 'Escape' || osio.hidden) return;
      nayta(false);
      avaa.focus();
    });
    kaikki.addEventListener('click', (tapahtuma) => { if (tapahtuma.isTrusted) tallenna([]); });
    const tyyli = new CSSStyleSheet();
    tyyli.replaceSync(TYYLI);
    juuri.adoptedStyleSheets = [tyyli];
    juuri.append(avaa, osio);
    document.body.append(isanta);
    return { isanta, avaa, lista, viesti, nimet: '', piilotetut: new Set() };
  }

  function paivitaPaneeli(nimet, piilotetut, onnistuu) {
    if (paneeli && !paneeli.isanta.isConnected) paneeli = null;
    paneeli ??= luoPaneeli();
    paneeli.piilotetut = piilotetut;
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
    paneeli.maara = onnistuu ? maara : 0;
    paneeli.avaa.textContent = paneeli.maara ? `Sarakkeet (${maara} piilossa)` : 'Sarakkeet';
    const viesti = onnistuu ? OHJE
      : 'Tästä taulukosta ei voi piilottaa valittuja sarakkeita, koska siinä on yhdistettyjä soluja. Kaikki sarakkeet näkyvät.';
    if (paneeli.viesti.textContent !== viesti) paneeli.viesti.textContent = viesti;
  }

  function pysayta() {
    naytaKaikki();
    paneeli?.isanta.remove();
    paneeli = null;
  }

  OpettajanApurit.rekisteroi({
    id: 'sarakkeet',
    paivita(asetukset) {
      const loydetyt = POLKU.test(location.pathname) ? taulukot() : [];
      if (!loydetyt.length) { pysayta(); return; }
      const piilotetut = new Set(Array.isArray(asetukset.piilotetut) ? asetukset.piilotetut : []);
      const tulokset = loydetyt.map((taulukko) => rajaa(taulukko, piilotetut));
      paivitaPaneeli([...new Set(tulokset.flatMap(({ nimet }) => nimet))], piilotetut,
        tulokset.every(({ onnistuu }) => onnistuu));
    },
    pysayta,
    tila() {
      if (!POLKU.test(location.pathname)) return null;
      return { tunnistettu: Boolean(paneeli), maara: paneeli?.maara ?? 0 };
    },
  });
})();
