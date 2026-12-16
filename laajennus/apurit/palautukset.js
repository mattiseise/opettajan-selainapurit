/*
 * itslearning: arviointimatriisin solu, jossa on palautuksen tiedostokuvake ja arvioinnin kohdalla
 * pelkkä viiva. Merkintä poistuu, kun solu saa arvioinnin.
 */
(() => {
  'use strict';

  const SOLU = 'div.c-gradebook__cell--content';
  const MERKKI = 'data-apuri-arvioimatta';
  const VIIVA = /^[-–—]$/;

  const arvioimatta = (solu) => Boolean(solu.querySelector('a.file-icon'))
    && [...solu.querySelectorAll('span')].some((osa) => VIIVA.test(osa.textContent.trim()));

  OpettajanApurit.rekisteroi({
    id: 'palautukset',
    paivita() {
      for (const solu of document.querySelectorAll(SOLU)) {
        solu.toggleAttribute(MERKKI, arvioimatta(solu));
      }
    },
    pysayta() {
      document.querySelectorAll(`[${MERKKI}]`).forEach((solu) => solu.removeAttribute(MERKKI));
    },
    tila() {
      if (!document.querySelector(SOLU)) return null;
      return { tunnistettu: true, maara: document.querySelectorAll(`[${MERKKI}]`).length };
    },
  });
})();
