# Stamboom Caerels

De voorouders van Roger Caerels, die er zelf meer dan vijftien jaar aan werkte in Excel. Zijn bestand is nagekeken met akten, andere stambomen en, voor de adel, Wikidata, en staat nu als website op https://victorvansande.github.io/stamboom/.

## Wat waar staat

| Map of bestand | Wat |
|---|---|
| `index.html`, `style.css`, `*.js`, `fonts/` | de website, zonder framework of build; uitleg en ontwerpregels in [ONTWERP.md](ONTWERP.md) |
| `404.html`, `icoon*`, `deelbeeld.jpg`, `manifest.webmanifest` | de foutpagina, het icoon en het beeld bij een gedeelde link (gemaakt met `scripts/beeldmerk.js`) |
| `personen.js` | de gegevens voor de website, gemaakt door `scripts/maaksite.py` (nooit met de hand aanpassen) |
| `documenten/` | de poster op A0, het nagekeken werkbestand (Excel), het rapport (pdf) en een GEDCOM-bestand voor stamboomprogramma's |
| `opa/` | de originele Excel-bestanden van Roger, ongewijzigd |
| `gegevens/` | de nagekeken gegevens waaruit al de rest gemaakt wordt |
| `scripts/` | waarmee alles gemaakt is, met in `scripts/zoekwerk/` wat enkel diende om te zoeken en te vergelijken, en in `scripts/controle/` de tests |
| `ontwerpen/` | de voorstellen van voor de website, en in `ontwerpen/kader/` de drukbestanden voor het grote kader (A0, licht en donker, gemaakt met `scripts/kader/`) |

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
| B | een andere stamboom of Wikidata geeft dezelfde ouders |
| C | waarschijnlijk of betwist: naam, tijd en plaats passen, maar het beslissende document ontbreekt |
| D | enkel in het bestand van Roger |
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

In `gegevens/dopen.txt` staat bij wie een datum de doop is en niet de geboorte, telkens met de bron. Op de site staat er dan ~ in plaats van °.

De code is de cel in het bestand van Roger. Nieuwe mensen kregen een eigen code (zoals `Y05`). De afkortingen van de bronnen staan bovenaan `scripts/build.py`.

Voor de adel is er `gegevens/kern/adelwd.txt`. Daar staat per regel een ouder die geschrapt of bevestigd is:

```
cel | f of m | x, B, C of D | bron | nota        cel van het kind; x schrapt de vader (f) of de moeder (m)
```

Daarna maakt één commando alles opnieuw, in een halve minuut:

1. `python3 scripts/maak.py site` leest het Excel-bestand van Roger, past de correcties toe en schrijft `personen.js` en het GEDCOM-bestand (`scripts/gedcom.js`, met Node). Met `alles` in plaats van `site` komen ook het werkbestand, het rapport en de poster erbij. De formules in het werkbestand rekent Excel uit bij het openen. Nodig: Python met `lxml` en `openpyxl`, en voor de pdf's Node met Playwright.
2. `node scripts/controle/gegevens.js` kijkt na of de boom op zichzelf klopt. De andere controles staan in [ONTWERP.md](ONTWERP.md).
3. Verhoog `?v=` bij `personen.js` in `index.html` en push naar `main`. De site volgt na een minuut of twee.

| Script | Wat het doet |
|---|---|
| `inlezen.py`, `model.py`, `tree.py`, `data.py`, `boom.py` | leest de cellen en herstelt de verwijzingen ertussen |
| `build.py` | de familie: past `corr.txt` toe, geeft elke schakel een letter en meldt onmogelijke leeftijden |
| `adel.py`, `adel3.py`, `adelnet.py` | de adel zoals Roger hem noteerde |
| `adelwd.py` | legt die naast Wikidata, voegt dubbels samen en verbetert ouders. Wat uit andere bronnen komt, staat in `gegevens/kern/adelwd.txt` (`adelwd.json`, met een lijst van elke verandering) |
| `heel.py`, `maaksite.py` | maakt er één boom van en schrijft de gegevens voor de site |
| `xl.py`, `nog.py`, `juist.py`, `adeltel.py`, `rapport.py`, `rapport-pdf.js`, `poster.js` | het werkbestand, het rapport en de poster |

De scripts in `zoekwerk/` lezen pagina's die eerst opgehaald moeten worden. Die staan hier niet, want ze zijn van de sites zelf. Van Wikidata (CC0) staat het deel dat nodig is in `gegevens/wd/`.

Voor de kaart staan de gemeenten uit [GeoNames](https://www.geonames.org/) (CC BY 4.0) in `gegevens/kaart/`, samen met de grenzen: gemeenten en provincies uit [belgium-topojson](https://github.com/bmesuere/belgium-topojson) van B. Mesuere (CC0), en de buurlanden, de Schelde en de Maas uit [Natural Earth](https://www.naturalearthdata.com/) (publiek domein). `python3 scripts/kaart.py` maakt daaruit `gegevens/kaart/land.json`, `gemeenten.svg` en `europa.svg`; daarna zet `scripts/maaksite.py` de landen in `personen.js`. Waar de adel geboren en gestorven is, komt van Wikidata: `scripts/zoekwerk/wd/plek.py` haalt het op en schrijft `gegevens/wd/plek.json`. Een streek of een graafschap telt niet als plaats.

## Bronnen

De meeste akten komen uit de index van de Vrijwilligers Rijksarchief Brugge. Hun resultaten staan hier niet integraal, enkel wat over deze familie gaat. `scripts/zoekwerk/haal_rab.py` wacht tien seconden tussen twee aanvragen, zoals die site vraagt: laat dat zo.

- [Database Akten West-Vlaanderen](https://www.vrijwilligersrab.be/), Vrijwilligers Rijksarchief Brugge
- [Open Archives](https://www.openarchieven.nl/), voor de kant van Rogers moeder: akten van het Rijksarchief Antwerpen (Mol, Geel), het Brabants Historisch Informatie Centrum (Bladel, Reusel, Oirschot) en het RHC Eindhoven (schepenbank en begraafboeken), en bidprentjes
- [Parochieregisters van Wingene](http://scherrens.free.fr/WINGENE/ix43n2.html), D. Scherrens
- [Wezenregisters van het Brugse Vrije](https://www.geneaknowhow.net/script/wvl/WezenregistersBrugseVrije3.pdf), G. Tavernier
- [Weeskamer van de kasselrij Kortrijk](https://agatha.arch.be/data/ead/BE-A0516_109055_107759/annexes/Bijlagen_index_Kasselrij.pdf), index op de nalatenschappen, Rijksarchief Kortrijk
- [Wikidata](https://www.wikidata.org/) en [Medieval Lands](https://fmg.ac/Projects/MedLands/), C. Cawley, voor de adel
- Voor de Vlaamse adel ook [Genealogie Richard Remmé](https://www.genealogieonline.nl/genealogie-richard-remme/), de [masterproef van Wille over de familie Van Halewijn](https://libstore.ugent.be/fulltxt/RUG01/002/782/322/RUG01-002782322_2019_0001_AC.pdf) (UGent, 2019) en het [Parochieboek van Iseghem](https://www.dbnl.org/tekst/tang009paro01_01/) van Tanghe (1862)
- [Genealogie Patteeuw](https://patteeuw.com/) en [Stamboom Lanssens-Denoo](https://www.lanssens.be/stamboom/)
- Op Genealogie Online: [Cuenen-Duelen](https://www.genealogieonline.nl/stamboom-cuenen-duelen/), [Deboysere](https://www.genealogieonline.nl/genealogie-deboysere/), [Vergote](https://www.genealogieonline.nl/stamboom-vergote/), [Beernaert-Corneillie](https://www.genealogieonline.nl/genealogie-beernaert-corneillie/), [Vanoplynes](https://www.genealogieonline.nl/stamboom-vanoplynes/) en andere

De volledige lijst staat op het laatste blad van het Excel-bestand.

## Wat nog open staat

De kant van Maria Bosmans, de moeder van Roger, gaat terug tot rond 1660, met 53 voorouders. Elke schakel staat met haar akte in `gegevens/akten-bosmans.txt`, en daar staat ook waar het zoeken stopte. Dat Maria de dochter is van Baptist Bosmans en Clementine Ooms, weet enkel de familie: de huwelijksakte of het trouwboekje van Aimé Caerels en Maria Bosmans zou het bewijzen. De andere open vragen staan in `gegevens/vragen.txt` en op de site bij [Nog te vinden](https://victorvansande.github.io/stamboom/#/namen/zoek).
