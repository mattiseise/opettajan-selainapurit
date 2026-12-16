/*
 * Wilma, suoritukset. Ehdot ovat samat kuin Matin Tampermonkey-skriptissä:
 *   keskeneräinen  linkki, jolla on luokka "failed" (vaaleanpunainen, väri tiedostossa korostus.css)
 *   O-merkintä     suoritus etenee mutta ei ole valmis: solu td.shrink, jonka teksti alkaa
 *                  O-kirjaimella (keltainen merkinnän kehys)
 */
(() => {
  'use strict';

  const SIVU = 'data-apuri-suoritukset';
  const MERKKI = 'data-apuri-o-merkinta';

  function poistaMerkit(paitsi = new Set()) {
    for (const kehys of document.querySelectorAll(`[${MERKKI}]`)) {
      if (!paitsi.has(kehys)) kehys.removeAttribute(MERKKI);
    }
  }

  OpettajanApurit.rekisteroi({
    id: 'suoritukset',
    paivita() {
      document.documentElement.setAttribute(SIVU, '');
      const kehykset = new Set();
      for (const solu of document.querySelectorAll('td.shrink')) {
        // solu -> rivi -> tbody -> taulukko -> merkinnän kehys
        const kehys = solu.parentElement?.parentElement?.parentElement?.parentElement;
        if (kehys && solu.textContent.startsWith('O')) kehykset.add(kehys);
      }
      poistaMerkit(kehykset);
      kehykset.forEach((kehys) => kehys.setAttribute(MERKKI, ''));
    },
    pysayta() {
      document.documentElement.removeAttribute(SIVU);
      poistaMerkit();
    },
    tila() {
      return { tunnistettu: true,
        maara: document.querySelectorAll(`a[href].failed, [${MERKKI}]`).length };
    },
  });
})();
