# Ontwerp van de stamboomsite

De regels komen uit het ontwerp van victorvansande.be, aangepast aan een stamboom.

- **Elke plek heeft haar kleur.** De acht families van de betovergrootouders hebben elk een kleur (`--t1` tot `--t8`). In de boom en de eenvoudige versie neemt de hele grond de kleur van die familie aan (`body[data-tak]`, `--toon`), op de andere pagina's hoort er één kleur bij de pagina. De kleuren zijn getest op kleurenblindheid en contrast; elke lijn heeft ook een naam.
- **Vaste maten** bovenaan `style.css`: lettergroottes, hoeken (4, 6, 10, 12, 16), tussenruimtes per 4 px, vier curves, twee schaduwen. Knoppen zijn 44 px hoog, klein 36, met een raakvlak van 44.
- **Niets beweegt uit zichzelf**, behalve de opening van een seconde op de startpagina. De rest volgt op een klik.
- **Een schakelaar met twee standen wisselt waar je ook klikt.** Een keuze uit drie of meer niet.
- **Onzekerheid blijft zichtbaar**: een streepjeslijn is nog niet bevestigd, en elke persoon zegt waar zijn ouders vandaan komen.
- **Geen foto's, geen waaier** (te speels), geen em-dashes, geen tekst "van X tot Y" als kop. Gewone, korte zinnen.
- **Eenvoudige versie**: volle zinnen, grote letters, twee keuzes, geen menu. "Vertel verder" gaat vanzelf naar de volgende voorouder. Nieuwe functies horen daar niet in.
- **Afdrukken** werkt per persoon en voor de kwartierstaat; wat niet op papier hoort, staat in het blok `@media print`.

## Bouw

Geen framework en geen build: `personen.js` (de gegevens), `hulp.js`, `veld.js` (de hele boom op canvas), `boom.js` (stamtafel en tijdlijn), `paginas.js`, `verhalen.js`, `app.js` (adres, zoeken, kleuren). Verhoog `?v=` in `index.html` bij elke wijziging. Jekyll sluit alles uit dat begint met een naam in `exclude` van `_config.yml`: geef een bestand van de site dus nooit zo'n naam.

Lokaal bekijken: `python3 -m http.server 4399` in deze map.
