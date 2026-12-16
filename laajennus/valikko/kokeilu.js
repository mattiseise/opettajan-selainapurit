/*
 * Vain kansiosta asennettu kokeiluversio: kun kansiossa on uusi versio, lisäosa lataa itsensä uudelleen.
 * pakkaa.py jättää tämän tiedoston pois kauppaan menevästä paketista. Tiedosto luetaan levyltä ilman
 * verkkopyyntöä, joten valikon connect-src pysyy arvossa 'none'.
 */
(async () => {
  'use strict';

  if ((await chrome.management.getSelf()).installType !== 'development') return;

  const lueManifesti = () => new Promise((valmis, virhe) => {
    chrome.runtime.getPackageDirectoryEntry((kansio) => {
      kansio.getFile('manifest.json', {}, (merkinta) => {
        merkinta.file((tiedosto) => tiedosto.text().then(JSON.parse).then(valmis, virhe), virhe);
      }, virhe);
    });
  });

  let uusi;
  try { uusi = (await lueManifesti()).version; } catch { return; }
  if (!uusi || uusi === chrome.runtime.getManifest().version) return;

  const ilmoitus = document.getElementById('paivitys');
  ilmoitus.textContent = `Versio ${uusi} otetaan käyttöön. Lataa sen jälkeen Wilman ja itslearningin sivut uudelleen.`;
  ilmoitus.hidden = false;
  setTimeout(() => chrome.runtime.reload(), 2500);
})();
