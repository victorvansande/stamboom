# Stamboom Caerels

De voorouders van Roger Caerels, die er zelf meer dan vijftien jaar aan werkte in Excel. Zijn bestand is nagekeken met akten en andere stambomen, en staat nu als website op https://victorvansande.github.io/stamboom/.

## Wat waar staat

| Map of bestand | Wat |
|---|---|
| `index.html`, `style.css`, `*.js`, `fonts/` | de website, zonder framework of build; uitleg en ontwerpregels in [ONTWERP.md](ONTWERP.md) |
| `personen.js` | de gegevens voor de website, gemaakt door `scripts/maaksite.py` (nooit met de hand aanpassen) |
| `documenten/` | de poster op A0, het nagekeken werkbestand (Excel) en het rapport (pdf) |
| `opa/` | de originele Excel-bestanden van Roger, ongewijzigd |
| `gegevens/` | de nagekeken gegevens waaruit al de rest gemaakt wordt |
| `scripts/` | waarmee alles gemaakt en gecontroleerd is |
| `ontwerpen/` | de voorstellen van voor de website |

## Hoe het Excel-bestand van Roger werkt

Het is een kwartierstaat: enkel voorouders, dus geen broers, zussen of neven. Roger staat in cel A204. Elke kolom naar rechts is één generatie ouder. De vader staat boven en de moeder eronder. Achter de vader staat tussen haakjes de cel van het kind.

- "oke" betekent dat hij het had nagekeken, "zie elders" dat dezelfde persoon al op een andere plaats staat.
- Tussen AR en AS is ooit een kolom verdwenen. Vanaf daar wijst elke verwijzing één kolom te ver.
- Versie 7 is het beste vertrekpunt. `gegevens/bestand.txt` somt op wat er technisch mis mee is.

## Hoe zeker is een schakel?

De letter staat bij het kind en gaat over zijn ouders.

| Letter | Betekenis |
|---|---|
| A | een akte of register noemt kind en ouders (meestal gelezen in de index, niet op de scan) |
| B | een andere stamboom geeft dezelfde ouders |
| C | waarschijnlijk of betwist: naam, tijd en plaats passen, maar het beslissende document ontbreekt |
| D | enkel in het bestand van Roger |
| E | adel en oudheid, niet één voor één nagekeken |
| - | ouders onbekend |

Niets is geschrapt omdat het onbevestigd is. Enkel wat onmogelijk is of door een bron wordt tegengesproken, ging eruit. De reden staat in `gegevens/fouten.txt`.

## Iets aanpassen of toevoegen

Alle correcties staan in `gegevens/corr.txt`, één per regel en telkens met de bron. Een latere regel gaat voor op een eerdere.

```
D code | geboorte | plaats | overlijden | plaats | bron | nota     gegevens van een persoon
N code | voornaam | achternaam                                     nieuwe naam of nieuwe persoon
X man vrouw | datum | plaats | bron | nota                         huwelijk
+ vader moeder > kind | A, B of C | bron | nota                    ouders toevoegen of vervangen
- vader moeder > kind | reden                                      ouders schrappen
= kind | letter | nota                                             enkel de zekerheid wijzigen
```

De code is de cel in het bestand van Roger. Nieuwe mensen kregen een eigen code (zoals `Y05`). De afkortingen van de bronnen staan bovenaan `scripts/build.py`.

Daarna, met de scripts en de gegevens samen in één werkmap:

1. `python3 build.py` maakt `kern.json` en meldt onmogelijke leeftijden.
2. `python3 heel.py` hangt de adel eraan (`heel.json`) en `python3 maaksite.py` maakt `personen.js`.
3. `python3 xl.py` maakt het Excel-bestand, `rapport.py` en `rapport-pdf.js` het rapport, `poster.js` de poster.
4. Verhoog `?v=` bij `personen.js` in `index.html` en push naar `main`. De site volgt na een minuut of twee.

Voor de kaart heeft `maaksite.py` ook de plaatsenlijst van [GeoNames](https://www.geonames.org/) nodig (CC BY 4.0, uit het Python-pakket `geonamescache`). De omtrek van de landen staat in `gegevens/kaart/` en komt uit het npm-pakket `world-atlas`.

## Bronnen

De meeste akten komen uit de index van de Vrijwilligers Rijksarchief Brugge. Hun resultaten staan hier niet integraal, enkel wat over deze familie gaat. `haal_rab.py` wacht tien seconden tussen twee aanvragen, zoals die site vraagt: laat dat zo.

- [Database Akten West-Vlaanderen](https://www.vrijwilligersrab.be/), Vrijwilligers Rijksarchief Brugge
- [Parochieregisters van Wingene](http://scherrens.free.fr/WINGENE/ix43n2.html), D. Scherrens
- [Wezenregisters van het Brugse Vrije](https://www.geneaknowhow.net/script/wvl/WezenregistersBrugseVrije3.pdf), G. Tavernier
- [Genealogie Patteeuw](https://patteeuw.com/) en [Stamboom Lanssens-Denoo](https://www.lanssens.be/stamboom/)
- Op Genealogie Online: [Cuenen-Duelen](https://www.genealogieonline.nl/stamboom-cuenen-duelen/), [Deboysere](https://www.genealogieonline.nl/genealogie-deboysere/), [Vergote](https://www.genealogieonline.nl/stamboom-vergote/), [Beernaert-Corneillie](https://www.genealogieonline.nl/genealogie-beernaert-corneillie/), [Vanoplynes](https://www.genealogieonline.nl/stamboom-vanoplynes/) en andere

De volledige lijst staat op het laatste blad van het Excel-bestand.

## Wat nog open staat

De kant van Maria Bosmans, de moeder van Roger, is leeg: dat is de helft van zijn afkomst. De huwelijksakte of het trouwboekje van Aimé Caerels en Maria Bosmans noemt haar ouders. De andere open vragen staan in `gegevens/vragen.txt` en op de site bij [Nog te vinden](https://victorvansande.github.io/stamboom/#/namen/zoek).
