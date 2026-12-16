/* Valikko: apurien kytkimet ja niiden tila avoinna olevalla sivulla. */
(async () => {
  'use strict';

  const maara = (n, yksi, monta) => `${n} ${n === 1 ? yksi : monta}`;
  const TEKSTIT = {
    suoritukset: (n) => (n ? `Korostettu ${maara(n, 'merkintä', 'merkintää')}.`
      : 'Korostettavaa ei löytynyt. Tarkista Wilmasta.'),
    palautukset: (n) => (n ? `Korostettu ${maara(n, 'palautus', 'palautusta')}.`
      : 'Korostettavaa ei löytynyt. Tarkista itslearningista.'),
    sarakkeet: (n) => (n ? `${maara(n, 'sarake', 'saraketta')} piilossa.`
      : 'Kaikki sarakkeet näkyvät.'),
  };
  const kytkimet = [...document.querySelectorAll('input[role="switch"]')];
  const sivu = document.getElementById('sivu');

  document.getElementById('versio').textContent = chrome.runtime.getManifest().version;

  const { paalla = {} } = await chrome.storage.local.get('paalla');
  for (const kytkin of kytkimet) {
    kytkin.checked = paalla[kytkin.id] !== false;
    kytkin.addEventListener('change', async () => {
      await chrome.storage.local.set({
        paalla: Object.fromEntries(kytkimet.map((k) => [k.id, k.checked])),
      });
      setTimeout(haeTilat, 100);
    });
  }

  // Sivulla voi olla monta kehystä. Jokainen vastaa erikseen, ja määrät lasketaan yhteen.
  async function haeTilat() {
    const [valilehti] = await chrome.tabs.query({ active: true, currentWindow: true });
    const yhteensa = new Map();
    let vastauksia = 0;
    for (const kytkin of kytkimet) document.getElementById(`${kytkin.id}-tila`).textContent = '';

    const portti = chrome.tabs.connect(valilehti.id, { name: 'tila' });
    portti.onMessage.addListener((tilat) => {
      vastauksia += 1;
      sivu.hidden = true;
      for (const { id, tunnistettu, maara: n } of tilat) {
        const ennen = yhteensa.get(id) ?? { tunnistettu: false, maara: 0 };
        const nyt = { tunnistettu: ennen.tunnistettu || tunnistettu, maara: ennen.maara + n };
        yhteensa.set(id, nyt);
        document.getElementById(`${id}-tila`).textContent = nyt.tunnistettu
          ? TEKSTIT[id](nyt.maara) : 'Näkymää ei tunnistettu. Sivua ei muutettu.';
      }
    });
    portti.onDisconnect.addListener(() => {
      void chrome.runtime.lastError;
      if (vastauksia) return;
      sivu.textContent = 'Apurit toimivat Wilmassa ja itslearningissa. Jos olet jo siellä, lataa sivu uudelleen.';
      sivu.hidden = false;
    });
  }

  haeTilat();
})();
