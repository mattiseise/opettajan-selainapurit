/*
 * Apurien yhteinen osa: asetukset, sivun muutosten seuranta ja tilan kertominen valikolle.
 *
 * Apuri on olio { id, paivita(asetukset), pysayta(), tila() }:
 *   paivita  ajetaan, kun sivu tai asetukset muuttuvat. Saman ajon voi toistaa turvallisesti.
 *   pysayta  palauttaa sivun ennalleen.
 *   tila     palauttaa { tunnistettu, maara } tai null, jos apuri ei kuulu tälle sivulle.
 * Yhden apurin virhe ei pysäytä muita: virheen sattuessa apuri perutaan ja jää pois päältä.
 */
(() => {
  'use strict';

  const apurit = [];
  const virheet = new Set();
  let asetukset = null;
  let ajastin = 0;

  const paalla = (id) => asetukset?.paalla?.[id] !== false;

  function aja(apuri) {
    if (virheet.has(apuri.id)) return;
    try {
      if (paalla(apuri.id)) apuri.paivita(asetukset);
      else apuri.pysayta();
    } catch {
      virheet.add(apuri.id);
      try { apuri.pysayta(); } catch { /* sivu jää niin lähelle alkuperäistä kuin mahdollista */ }
    }
  }

  function ajaKaikki() {
    ajastin = 0;
    if (asetukset) apurit.forEach(aja);
  }

  function ajastaAjo() {
    if (!ajastin) ajastin = setTimeout(ajaKaikki, 150);
  }

  function tilat() {
    return apurit.map((apuri) => {
      if (virheet.has(apuri.id)) return { id: apuri.id, tunnistettu: false, maara: 0 };
      if (!paalla(apuri.id)) return null;
      const tila = apuri.tila();
      return tila && { id: apuri.id, ...tila };
    }).filter(Boolean);
  }

  globalThis.OpettajanApurit = { rekisteroi: (apuri) => { apurit.push(apuri); ajastaAjo(); } };

  // Valikko avaa yhteyden, ja jokainen sivun kehys vastaa omalla tilallaan.
  chrome.runtime.onConnect.addListener((portti) => {
    if (portti.name === 'tila') portti.postMessage(tilat());
  });

  chrome.storage.onChanged.addListener((muutokset, alue) => {
    if (alue !== 'local' || !asetukset) return;
    for (const [avain, { newValue }] of Object.entries(muutokset)) asetukset[avain] = newValue;
    ajaKaikki();
  });

  const lueAsetukset = () => chrome.storage.local.get(['paalla', 'piilotetut', 'paikka'])
    .then((tallennetut) => { asetukset = tallennetut; ajaKaikki(); });

  // Takaisin-painike voi tuoda sivun muistista, jolloin asetukset ovat voineet vaihtua välissä.
  addEventListener('pageshow', (tapahtuma) => {
    if (tapahtuma.persisted) lueAsetukset().catch(() => {});
  });

  lueAsetukset().then(() => {
    new MutationObserver(ajastaAjo).observe(document.documentElement,
      { childList: true, characterData: true, subtree: true });
  });
})();
