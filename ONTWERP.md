# Ontwerp van de stamboomsite

De regels komen uit het ontwerp van victorvansande.be, aangepast aan een stamboom. Wie iets aan het uitzicht wijzigt, leest dit eerst.

## Kleur

De acht families van de betovergrootouders hebben elk een kleur (`--t0` tot `--t7` in `style.css`). `--t8` is de adel en `--tx` de kant van Rogers moeder. In de boom en de eenvoudige versie neemt de hele grond de kleur aan van de familie waar je zit (`body[data-tak]` zet `--toon`). De andere pagina's hebben elk hun eigen kleur.

De kleuren zijn getest op kleurenblindheid en contrast. Een kleur staat nooit alleen: elke lijn heeft ook een naam.

## Maten

Lettergroottes, hoeken (4, 6, 10, 12 en 16 px), vier curves en twee schaduwen staan bovenaan `style.css`. Tussenruimtes gaan per 4 px. `node scripts/controle/ontwerp.js` meldt wat daarvan afwijkt.

Knoppen zijn 44 px hoog, de kleine 36, met een onzichtbaar raakvlak eromheen. Ook een link die als knop dient (`.tekst`) heeft zo'n raakvlak.

## Beweging en bediening

Niets beweegt uit zichzelf, behalve de opening van een seconde op de startpagina. De rest volgt op een klik.

Een schakelaar met twee standen wisselt waar je ook klikt. Een keuze uit drie of meer niet.

De knop Terug en herladen brengen je naar waar je was: dezelfde plaats op de pagina, dezelfde filter en dezelfde open rijen. In "Alles" blijven de keuzes staan. Een nieuwe lijst of filter doet daaraan mee (zie bovenaan `app.js`).

Na een klik staat de focus in de nieuwe inhoud. Op de kaart zijn de cirkels er enkel voor de muis: de lijst ernaast doet hetzelfde voor het toetsenbord en de schermlezer.

## Onzekerheid

Die blijft altijd zichtbaar. Een streepjeslijn is nog niet bevestigd, en bij elke persoon staat waar zijn ouders vandaan komen. De adel volgt dezelfde labels als de familie.

## Eenvoudige versie

Volle zinnen, grote letters, twee keuzes en geen menu. "Vertel verder" gaat vanzelf naar de volgende voorouder. Nieuwe functies horen daar niet in.

## Afgewezen

Foto's, een waaier (te speels), em-dashes en koppen in de vorm "van X tot Y". De zinnen zijn gewoon en kort.

## Bouw

Geen framework en geen build. De browser laadt deze bestanden, in deze volgorde:

| Bestand | Wat |
|---|---|
| `personen.js` | de gegevens, gemaakt door `scripts/maaksite.py` |
| `hulp.js` | de velden van `personen.js` en hulpjes voor elke weergave |
| `veld.js` | de hele boom op een canvas, voor de startpagina en "Alles" |
| `boom.js` | stamtafel en tijdlijn, en alles over één persoon |
| `paginas.js`, `verhalen.js` | de andere pagina's en de eenvoudige versie |
| `app.js` | adressen, zoeken, licht en donker, afdrukken, meenemen |

Verhoog `?v=` in `index.html` bij elke wijziging. Jekyll sluit alles uit dat begint met een naam in `exclude` van `_config.yml`: geef een bestand van de site dus nooit zo'n naam.

## Bekijken en nakijken

`python3 -m http.server 4399` in deze map toont de site op http://localhost:4399/. Met de server aan:

| Script in `scripts/controle/` | Wat het nakijkt |
|---|---|
| `klik.js` | elke functie, zoals een bezoeker ze gebruikt, op pc en iPhone |
| `beelden.js` | schermbeelden van elke weergave, met een melding bij overloop of een fout |
| `axe.js` | toegankelijkheid op vier schermen, in licht en donker |
| `gegevens.js` | of de boom op zichzelf klopt: jaartallen, kringen, verwijzingen (zonder server) |
| `ontwerp.js` | de vaste maten (zonder server) |

Ze gebruiken Playwright met Chromium. Een iPhone draait op WebKit, dus opmaak voor de gsm hoort ook op een echt toestel bekeken te worden.
