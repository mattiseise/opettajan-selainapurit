# Opettajan selainapurit

Chrome- ja Edge-lisäosa, joka tuo tärkeät kohdat esiin Wilmassa ja itslearningissa.

| Apuri | Missä | Mitä se tekee |
|---|---|---|
| Keskeneräiset suoritukset | Wilma | Keskeneräinen suoritus näkyy vaaleanpunaisena. Keltainen (O) tarkoittaa, että suoritus etenee mutta ei ole valmis. |
| Arvioimattomat palautukset | itslearning, arviointimatriisi | Palautus, jota ei ole arvioitu, näkyy keltaisena. |
| Sarakkeiden valinta | Wilma, tuntimerkinnät | **Sarakkeet**-painikkeesta valitaan, mitkä sarakkeet näkyvät. Painikkeen voi siirtää vetämällä. |

Korostus on vihje. Tarkista tieto aina Wilmasta tai itslearningista.

## Asennus kansiosta

1. Avaa Chromessa `chrome://extensions` tai Edgessä `edge://extensions`.
2. Kytke **Kehittäjätila** päälle.
3. Valitse **Lataa pakkaamaton** ja sitten tämän repon kansio `laajennus`.
4. Kytke vastaavat Tampermonkey-skriptit pois päältä, jotta korostukset eivät tule kahteen kertaan.
5. Lataa avoinna olevat Wilman ja itslearningin sivut uudelleen.

Uusi versio tulee käyttöön, kun avaat lisäosan valikon. Lataa sen jälkeen Wilman ja itslearningin sivut uudelleen. Pidä kehittäjätila päällä: ilman sitä Chrome poistaa kansiosta asennetun lisäosan käytöstä. Automaattinen päivitys on vain kansiosta asennetussa versiossa, ei kauppaan menevässä paketissa.

## Tietosuoja

Lisäosa lukee avoinna olevaa sivua selaimessa, jotta se löytää korostettavat kohdat. Se ei lähetä mitään eikä tallenna opiskelijoiden tietoja. Selaimeen tallentuu, mitkä apurit ovat päällä ja mitkä sarakkeet on piilotettu ja missä Sarakkeet-painike on.
