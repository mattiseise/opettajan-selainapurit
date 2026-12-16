# Opettajan selainapurit

Chrome- ja Edge-lisäosa Business Collegen opettajille. Se tuo tärkeät kohdat esiin Wilmassa ja itslearningissa. Lisäosa muuttaa vain sitä, miltä sivu näyttää omalla koneellasi. Wilman ja itslearningin tiedot eivät muutu.

| Apuri | Missä | Mitä se tekee |
|---|---|---|
| Keskeneräiset suoritukset | Wilma, opintosuoritukset | Keskeneräinen suoritus näkyy vaaleanpunaisena. Keltainen (O) tarkoittaa, että suoritus etenee mutta ei ole valmis. |
| Arvioimattomat palautukset | itslearning, arviointimatriisi | Palautus, jota ei ole arvioitu, näkyy keltaisena. |
| Sarakkeiden valinta | Wilma, ryhmän tuntimerkinnät | Valitset itse, mitkä sarakkeet näkyvät. |

**Korostus on vihje.** Tarkista tieto aina Wilmasta tai itslearningista.

Lisäosa on kokeiluversio. Business Collegen IT päättää, saako sen asentaa työkoneelle.

## Asennus

1. Lataa uusin `opettajan-selainapurit-….zip` tämän repon [Releases-sivulta](https://github.com/mattiseise/opettajan-selainapurit/releases).
2. Pura zip kansioon, jota et siirrä tai poista. Selain käyttää lisäosaa suoraan siitä kansiosta.
3. Avaa Chromessa `chrome://extensions` tai Edgessä `edge://extensions`.
4. Kytke **Kehittäjätila** (Developer mode) päälle ja jätä se päälle. Ilman sitä selain poistaa lisäosan käytöstä.
5. Paina **Lataa pakkaamaton** (Load unpacked) ja valitse purettu kansio. Oikea kansio on se, jossa on tiedosto `manifest.json`.
6. Lataa avoinna olevat Wilman ja itslearningin sivut uudelleen.

Lisäosan kuvake löytyy selaimen palapelikuvakkeen takaa. Nastasta sen saa pysyvästi näkyviin.

## Käyttö

**Korostukset** näkyvät heti, kun avaat opintosuoritukset tai arviointimatriisin.

**Sarakkeet** valitset näin:

1. Avaa Wilmassa ryhmän tuntimerkinnät.
2. Paina oikean alakulman **Sarakkeet**-painiketta.
3. Ota valinta pois sarakkeista, joita et tarvitse. **Näytä kaikki** palauttaa koko taulukon, ja **Piilota kaikki** tyhjentää sen, jotta voit valita vain muutaman sarakkeen.
4. Jos painike on tiellä, vedä se toiseen paikkaan.

Valinnat ja painikkeen paikka säilyvät seuraavaan kertaan. Painikkeessa lukee aina, montako saraketta on piilossa.

**Apurin kytket pois** lisäosan valikosta, joka avautuu kuvakkeesta. Sivu palaa heti ennalleen. Valikko kertoo myös, montako kohtaa avoinna olevalta sivulta löytyi.

## Päivitys ja poisto

**Päivitys:** lataa uusi zip, korvaa sillä vanhan kansion sisältö ja paina laajennussivulla lisäosan kortin päivitysnuolta. Lataa sen jälkeen Wilman ja itslearningin sivut uudelleen.

**Poisto:** paina laajennussivulla lisäosan kortista **Poista** ja poista purettu kansio. Myös lisäosan asetukset poistuvat.

## Jos jokin ei toimi

| Mitä näet | Mitä teet |
|---|---|
| Valikossa lukee "Jos olet jo siellä, lataa sivu uudelleen" | Lataa Wilman tai itslearningin sivu uudelleen. |
| Valikossa lukee "Näkymää ei tunnistettu" | Wilman sivu on muuttunut tai se ei ole ryhmän tuntimerkintätaulukko. Kerro ylläpitäjälle, millä sivulla olit. |
| Korostukset näkyvät kahteen kertaan | Kytke vastaavat Tampermonkey-skriptit pois päältä. |
| Lisäosa on kadonnut käytöstä | Tarkista, että kehittäjätila on päällä ja kansio on alkuperäisessä paikassaan. |

Kun raportoit ongelmasta, älä lähetä kuvaa, jossa näkyy opiskelijoiden tietoja.

## Tietosuoja ja oikeudet

Lisäosa lukee avoinna olevaa sivua selaimessa, jotta se löytää korostettavat kohdat. Sivulla voi olla opiskelijoiden tietoja, mutta lisäosa ei tallenna eikä lähetä niitä.

| Asia | Miten lisäosa toimii |
|---|---|
| Sivustot | Vain `https://bc.inschool.fi` ja `https://space.itslearning.com` |
| Selaimen käyttöoikeus | Vain `storage`, jolla asetukset tallennetaan |
| Mitä tallennetaan | Mitkä apurit ovat päällä, piilotettujen sarakkeiden otsikot ja Sarakkeet-painikkeen paikka. Ne jäävät omaan selaimeesi. |
| Verkkoliikenne | Lisäosa ei tee verkkopyyntöjä. Siinä ei ole kävijäseurantaa eikä ulkoisia skriptejä tai fontteja. |
| Wilman ja itslearningin tiedot | Lisäosa ei täytä kenttiä, paina sivun painikkeita eikä tallenna mitään palveluihin. |

Koko koodi on kansiossa [`laajennus`](laajennus). Se on tavallista JavaScriptiä ilman ulkoisia kirjastoja, ja käyttöoikeudet näkyvät tiedostossa [`manifest.json`](laajennus/manifest.json).

## Ylläpito

Ylläpitäjä on Matti Seise. Kehittäjän ohjeet ovat tiedostossa [`AGENTS.md`](AGENTS.md).
