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

Die blijft altijd zichtbaar. Een streepjeslijn is nog niet bevestigd, en bij elke persoon staat waar zijn ouders vandaan komen. De adel volgt dezelfde labels als de familie en staat altijd in de boom: er is geen knop om hem aan of uit te zetten.

## Eenvoudige versie

Grote letters, volle zinnen en geen menu, voor wie de familie goed kent en de computer minder. Per persoon staat er wie het is, met de ouders en grootouders, de kinderen, de broers en zussen, wat hij of zij meemaakte, hoe zeker het is en hoe Roger het zelf noteerde. Elke naam in de lijn is een link. Er wordt niets voorgelezen.

## De hele boom

Op "Alles" zijn 2.294 namen te klein om te lezen. In het paneel staat daarom wat er gebeurt met wie je aanwijst, en die keuze blijft bewaard:

- **Groter** (de standaard) werkt zoals de apps op een Apple Watch: rond de muis rekt de boom op tot de namen leesbaar zijn, en de rest schuift op en blijft in beeld. Er is niets om te leren, dus dit is ook de duidelijkste keuze voor wie de computer minder kent.
- **Hele tak** klapt de tak open van wie je aanwijst, als een boompje op een blad boven de rest. Bij "Jaren" krijgt daar iedereen een eigen regel.
- **Vergrootglas**: een rond glas volgt de muis en blijft bij de dichtste persoon.
- **Niets**: de boom blijft zoals hij is.

Op een aanraakscherm hou je een vinger even op de boom, en gaat het over de plek erboven. Afspraken voor deze beweging:

- niets verspringt: elke persoon glijdt naar zijn plaats, en namen vloeien in en uit. Een naam die er staat, blijft staan zolang er plaats is.
- wie snel over de boom beweegt, ziet hem bijna gewoon. Hij gaat open als de muis vertraagt.
- zolang de muis binnen het vergrote stuk blijft, ligt de boom stil. Anders glijdt een naam weg net als je erop mikt. Pas daarbuiten glijdt hij in één keer verder.
- een klik toont het kaartje en laat het overzicht staan. Inzoomen gebeurt met de knop in dat kaartje.
- een naam staat nooit over een andere naam of een stip, en stippen worden kleiner waar ze anders samenklonteren.
- wie je aanwijst, staat altijd ook voluit onderaan, op dezelfde plek.

"Zoom in op deze tak" vult het scherm met één persoon en al zijn voorouders, de rest vervaagt. Verder zijn er het wiel, knijpen, slepen en het kaartje rechtsonder.

De breedte en de hoogte zoomen apart, want de boom is veel hoger dan breed. De kolommen worden smaller na twintig generaties: daar staat enkel nog de adel.

## Kaart

Ze opent op de streek tussen Brugge en Tielt. Een kaartje van heel België toont waar dat ligt, met Herentals erop, en een wijzer op de rand geeft de richting en de afstand naar Herentals. Van dichtbij komen de gemeentegrenzen erbij. Een naam verschijnt enkel als er plaats voor is.

## Half venster

Boven 620 px blijft het menu bovenaan, ook in een half venster op een pc. Tot 620 px is het een gsm en staan de vijf weergaven onderaan. De andere grenzen zijn 1180, 900 en 760 px.

## Afgewezen

Foto's, een waaier (te speels), "Wie ben jij?" (enkel Roger gebruikt de site), voorlezen in de eenvoudige versie, een gekleurde waas achter de boom op de startpagina (de grond is er effen), em-dashes en koppen in de vorm "van X tot Y". De zinnen zijn gewoon en kort.

## Bouw

Geen framework en geen build. De browser laadt deze bestanden, in deze volgorde:

| Bestand | Wat |
|---|---|
| `personen.js` | de gegevens, gemaakt door `scripts/maaksite.py` |
| `hulp.js` | de velden van `personen.js` en hulpjes voor elke weergave |
| `veld.js` | de hele boom op een canvas, voor de startpagina en "Alles" |
| `boom.js` | stamtafel en tijdlijn, en alles over één persoon |
| `paginas.js` | de start, Alles, Namen en de eenvoudige versie |
| `kaart.js`, `verhalen.js` | de kaart en de verhalen; `gemeenten.svg` laadt pas bij het inzoomen op de kaart |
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
