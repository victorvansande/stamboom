# Ontwerp van de stamboomsite

Wie iets aan het uitzicht wijzigt, leest dit eerst. De maten en de manier van werken komen van victorvansande.be, maar dit is de site van Roger en niet die van Victor (Victors vraag, 30 dec 2026). Ze heeft daarom haar eigen letters, haar eigen teken en haar eigen knoppen. Van zijn cv komen hier niet terug: Big Shoulders en Familjen Grotesk, het verloop van karmijn naar goud, de eclips bij licht en donker, de korrel in de knoppen en het streepje onder het menu.

## Kleur

De acht families van de betovergrootouders aan de kant van Rogers vader hebben elk een kleur (`--t0` tot `--t7` in `style.css`). `--t8` is de adel en `--t9` Bosmans, de familie van zijn moeder: die is veel minder ver uitgezocht en krijgt daarom één kleur voor alles. In de boom heeft haar kant per lijn wat meer plaats, anders loopt ze als één streep langs de onderrand. In de boom en de eenvoudige versie neemt de hele grond de kleur aan van de familie waar je zit (`body[data-tak]` zet `--toon`). De andere pagina's hebben elk hun eigen kleur.

De kleuren zijn getest op kleurenblindheid en contrast. Een kleur staat nooit alleen: elke lijn heeft ook een naam.

## Letters

Titels staan in Fjalla One, de rest in Sofia Sans (beide SIL OFL, bestanden van Fontsource in `fonts/`). Victor vroeg een letter in hetzelfde genre als zijn cv, stijlvol en niet te bombastisch, maar duidelijk anders. Fjalla One is even smal, met lichtere stokken en rondere hoeken. Ook vergeleken: Barlow Condensed (breder, dus namen breken vaker), Sofia Sans Extra Condensed (leek nog te veel op het cv), League Gothic, Antonio, Asap en Fira. Wie van letter wisselt, past `style.css`, `veld.js`, `scripts/rapport.py` en de preload in `index.html` aan.

## Teken, voorvertoning en foutpagina

Het icoon is de eerste vertakking van de boom: Roger in ivoor, zijn vader in het roze van Caerels en zijn moeder in het groen van Bosmans. Samen vormen ze een C. Alles ligt op een raster van 4, zodat het ook op 16 px scherp blijft. `scripts/beeldmerk.js` maakt uit `icoon.svg` alle maten, en van de startpagina `deelbeeld.jpg` (1200 x 630), het beeld dat WhatsApp en Outlook bij de link tonen. Verhoog daarna `?v=` bij de iconen (ook in `404.html` en `manifest.webmanifest`) en bij `og:image`.

Op een fout adres staat "Deze tak stopt hier", met een tak die doorloopt en een die stopt. GitHub toont `404.html` op elk adres dat niet bestaat; `misPagina()` toont hetzelfde binnen de site, ook voor het nummer van iemand die er niet meer in staat.

## Maten

Lettergroottes, hoeken (4, 6, 10, 12 en 16 px), vier curves en twee schaduwen staan bovenaan `style.css`. Tussenruimtes gaan per 4 px. `node scripts/controle/ontwerp.js` meldt wat daarvan afwijkt.

Knoppen zijn 44 px hoog, de kleine 36, met een onzichtbaar raakvlak eromheen. Ook een link die als knop dient (`.tekst`) heeft zo'n raakvlak.

## Beweging en bediening

Op de startpagina is de boom overal aan te wijzen (Victors vraag). De knoppen staan daarom in een eigen strook eronder, nooit erover, en de titel laat de muis door. Komt er iets bij, zet het dan ook buiten de boom.

"Home" staat als eerste in het menu (Victors vraag). In de eenvoudige versie is het de enige knop die van het menu overblijft.

"Lang geleden, op 31 december": de kop zegt dat het een terugblik is, met een klok die terugloopt, want "Vandaag, 30 december" las als een agenda (Victors vraag). Is er van een dag niets bekend, dan gaat het blok meteen naar de eerste dag waar wel iets van bekend is. Er staat dus nooit een leeg vak.

Bij de negen families staat boven de laatste kolom wat ze is: de oudste gekende voorouder (Victors vraag). Een kolom zonder opschrift mag niet.

Niets beweegt uit zichzelf, behalve de opening van de startpagina. Daar groeit de boom vanaf Roger tot de oudste voorouders, en halverwege verschijnt "Caerels". Dat duurt twee seconden, speelt enkel de eerste keer per bezoek en valt weg voor wie minder beweging vraagt. Langer mag niet (Victors vraag: kort en krachtig). De rest volgt op een klik.

## Namen op de boom

De negen families staan in de titelletter en in de kleur van hun tak, op een recht stuk van die tak dat er plaats voor laat. Een persoon staat in de gewone letter en in de inktkleur. Waar een naam toch over een lijn valt, vervaagt de lijn zacht rond de letters. Een harde omlijning vond Victor lelijk. In de code: eerst alle vervaging, dan pas alle letters, want anders gomt de ene naam de andere weg.

Bij een leven staat ° voor de geboorte en † voor het overlijden, met de geboorteplaats meteen na het geboortejaar: "° 1834 Ruddervoorde  † 1920". Is de datum die van de doop, dan staat er ~ in plaats van ° en "gedoopt" in plaats van "geboren" (Victors vraag). Dat gebeurt enkel als een doopregister of een index erop die dag als doopdag noemt: `gegevens/dopen.txt`. Naast een naam staat een klein teken voor man of vrouw (`mv()` in `hulp.js`), in de kleur van de tak. Victor vroeg dat enkel waar het logisch is. Het staat dus niet in kolommen tot 215 px, op de tijdlijn en in de hele boom, want daar staan de namen al dicht op elkaar. Is er naast een lange naam geen plaats, dan valt het teken weg en niet het einde van de naam.

## Wie dit maakte

De stamboom is het werk van Roger. Dat Victor Van Sande, zijn kleinkind, de website maakte, staat op drie plekken en nergens anders: in de voettekst van de startpagina, in de uitleg onder Verhalen en in de mail die iemand doorstuurt. Telkens één gewone zin, zonder link of logo.

Het grote kader (30 dec 2026, Victors vraag) toont acht generaties met naam en al de rest als takken, want alle namen leesbaar vraagt een blad van ruim drie meter hoog. De QR-code staat er zonder het adres, dat hij te veel op werk in uitvoering vond lijken. Ze wijst dus voorgoed naar `victorvansande.github.io/stamboom/`: hernoem de repo niet. Onderaan staat klein "Stamboom door Roger Caerels. Visualisatie door Victor Van Sande." Onder de boom loopt één dunne lijn met jaartallen (zelfde dag, zijn vraag). Een kolom is een generatie, dus de lijn toont het middelste geboortejaar van die generatie: ze is niet gelijkmatig verdeeld, de helft van de mensen valt binnen 17 jaar en negen op de tien binnen 54 jaar. Daarom staat er "geboren rond" bij.

Een schakelaar met twee standen wisselt waar je ook klikt. Een keuze uit drie of meer niet.

Terug gaat altijd één stap terug, nooit naar het begin (Victors vraag). De knop staat op elke pagina links in de kop, op dezelfde plek, en doet hetzelfde als die van de browser. Ook wat je binnen een pagina doet, is een stap: iemand aanwijzen, inzoomen op een tak, een plaats kiezen op de kaart, een blad oudere generaties. Een reeks keer zoomen telt als één stap. Een pagina die zulke stappen heeft, roept `stap()` op voor ze verandert en zet `hier` (zie bovenaan `app.js`).

Terug en herladen brengen je naar waar je was: dezelfde plaats op de pagina, dezelfde filter en dezelfde open rijen. In "Alles" blijven de keuzes staan. Een nieuwe lijst of filter doet daaraan mee.

Daarnaast is er één tak terug: in de boom staat links boven de persoon een knop naar zijn kind, en in "Alles" wordt "Zoom in op deze tak" de knop naar de tak van het kind.

Na een klik staat de focus in de nieuwe inhoud. Op de kaart zijn de cirkels er enkel voor de muis: de lijst ernaast doet hetzelfde voor het toetsenbord en de schermlezer.

## Onzekerheid

Die blijft altijd zichtbaar. Een streepjeslijn is nog niet bevestigd, en bij elke persoon staat waar zijn ouders vandaan komen. De adel volgt dezelfde labels als de familie en staat altijd in de boom: er is geen knop om hem aan of uit te zetten.

## Zoeken bij Namen

De adel had zelden een familienaam en staat bij Familienamen en Voornamen dus in één rij, "Adel en oudheid". Het zoekveld kijkt eerst naar de naam van de rij en daarna naar de volledige naam van iedereen, ook van de adel. Zijn er hoogstens veertig mensen gevonden, dan staan de rijen meteen open.

## Wat er over Rogers bestand bij staat

Een gewone fout wordt rechtgezet en niet vermeld (Victors regel): een tikfout, een andere spelling, of een jaartal dat intussen in een akte of een andere stamboom gevonden is. Wat iets vertelt, blijft staan: een echt andere naam ("Bij Roger ook: ..."), bronnen die elkaar tegenspreken, of iets dat enkel Roger heeft. De regels staan in `scripts/vermelding.py`, ook de tikfouten in namen. Het werkbestand in `documenten/` houdt alles bij zoals Roger het schreef.

## Eenvoudige versie

Grote letters, volle zinnen en van het menu enkel Home, voor wie de familie goed kent en de computer minder. Per persoon staat er wie het is, met de ouders en grootouders, de kinderen, de broers en zussen, wat hij of zij meemaakte, hoe zeker het is en hoe Roger het zelf noteerde. Elke naam in de lijn is een link. Er wordt niets voorgelezen.

Bovenaan elk blad staat de hele boom in het klein (Victors vraag: zonder dat weet je niet hoe diep je zit). De weg vanaf Roger is de dikke lijn, wat nog achter iemand ligt staat in volle kleur en de rest is bleek. Eronder staan de jaren, erboven hoeveel generaties ver je bent. Ga je naar iemand anders, dan glijdt het bolletje mee. Een klik opent de hele boom.

## Doormailen

De enige knop om te delen is "Mail de stamboom door", op de startpagina en op het blad van Roger in de eenvoudige versie. Roger gebruikt Outlook: het venster opent een mail waar de link al in staat, en legt in vier stappen uit hoe je de link zelf kopieert en plakt als dat niet lukt. Het venster blijft open terwijl de mail opengaat, zodat die uitleg er nog staat.

## Stamtafel

De persoon staat links in het paneel, zijn voorouders ernaast: één kolom per generatie. Er staan er hoogstens zeven naast elkaar, op een smaller scherm minder. Een kolom mag heel lang zijn, een rij niet (Victors vraag).

- "Oudere generaties" schuift een blad op, tot de oudste voorouder. De laatste kolom wordt de eerste, zodat je ziet waar je was. Kan ook met de schuiver, door opzij te vegen, of op een touchpad.
- wie midden op het scherm staat, blijft na het schuiven op dezelfde hoogte. Zo raak je de tak die je las niet kwijt.
- links staan enkel de takken die verder teruggaan. Wie langs twee kanten voorouder is, staat maar één keer met zijn ouders en elders met "ook elders": anders stonden dezelfde mensen er duizenden keren.
- de knoppen en de koppen van de kolommen lopen mee naar beneden, op gsm enkel de knoppen.
- het adres volgt (`#/boom/1/7` begint bij de zevende generatie), dus Terug, herladen en een bewaarde link werken.

Wie geen bekende ouders heeft, krijgt geen lege pagina. Dan komt de tak in beeld waar die persoon bij hoort, van iemand een paar generaties dichter bij Roger, met de persoon op een vlak en rechts twee gestippelde plaatsen: vader niet gevonden, moeder niet gevonden. Zo zie je dat het een einde is en geen fout.

## Links of rechts

Roger staat gewoon links en de oudste voorouders rechts. Met "Draai om" is het andersom, zodat je van oud naar jong leest en elk kind rechts van zijn ouders staat (Victors vraag). De knop staat bij de stamtafel en bij "Alles", de keuze geldt overal en blijft bewaard. Op een gsm staan de ouders dan boven het kind. De tijdlijn en "Jaren" hebben de knop niet: daar loopt de tijd altijd van links naar rechts. Ook op papier blijft Roger links, onder zijn naam.

## De hele boom

Op "Alles" zijn ruim 2.300 namen te klein om te lezen. In het paneel staat daarom wat er gebeurt met wie je aanwijst, en die keuze blijft bewaard:

- **Groter** (de standaard) werkt zoals de apps op een Apple Watch: rond de muis rekt de boom op tot de namen leesbaar zijn. Enkel de buurt maakt plaats, de rest blijft staan. Er is niets om te leren, dus dit is ook de duidelijkste keuze voor wie de computer minder kent.
- **Hele tak** klapt de tak open van wie je aanwijst, als een boompje op een blad boven de rest. Bij "Jaren" krijgt daar iedereen een eigen regel.
- **Niets**: de boom blijft zoals hij is.

Op een aanraakscherm schuif je met één vinger over de boom (Victors vraag: op gsm moet je er even makkelijk door). Past de hele boom in beeld, dan wijst je vinger meteen aan, over de plek erboven. Laat je los, dan blijven die namen vergroot staan, met onderaan een smalle strook met de naam; pas een tik op die strook of op een naam opent het kaartje (Victors vraag: het kaartje kwam te snel terwijl hij gewoon rondkeek). Een tik naast een naam opent dus niemand, en een tik die de glijdende boom tegenhoudt ook niet. Tekst op dit blad is met een vinger niet te selecteren, want op een iPhone is lang duwen ook selecteren. Ingezoomd schuift één vinger de boom, die zacht uitglijdt, en wijs je aan door je vinger eerst even stil te houden. Inzoomen met twee vingers trekt naar de dichtste persoon, zodat je niet in een leeg stuk belandt. Een tik op de hele boom zoomt eerst in op die plek, want de namen zijn dan nog te klein om er één te kiezen; pas daarna opent een tik een naam. Onderaan staan de drie gebaren met een icoon, tot je ze gebruikt hebt of op "Begrepen" tikt (Victors vraag: anders ontdek je ze enkel per ongeluk). Afspraken voor deze beweging:

- zo weinig mogelijk beweging. De eerste versie liet bij elke stap van de muis alle 2.295 mensen opschuiven, en daar werd Victor misselijk van. Wie je aanwijst blijft nu op zijn plaats, en verder dan een halve breedte daarvan beweegt er niets.
- niet te weinig ook: de tweede versie bewoog zo weinig dat ze van naam naar naam versprong. De buurt schuift nu mee met de muis, en ook aan de randen is er plaats om te vergroten.
- alles vertrekt en stopt zacht, op één veer zonder terugslag. Een kop wisselt onderweg niet van kant.
- er is één naam per persoon. De kleine naam groeit op zijn plaats uit tot de grote en krimpt weer als je verder gaat; twee namen over elkaar gaf een flits.
- er gaat pas een andere buurt open als de muis tot rust komt, hoogstens één per 0,3 seconde.
- staat de naam van wie je aanwijst er al leesbaar, dan blijft alles stil. Anders glijdt een naam weg net als je erop mikt.
- een klik toont het kaartje en laat het overzicht staan. Inzoomen gebeurt met de knop in dat kaartje. Het kaartje komt links of rechts, zodat het nooit op die persoon ligt.
- een naam staat nooit over een andere naam of een stip, en stippen worden kleiner waar ze anders samenklonteren.
- wie je aanwijst, staat altijd ook voluit onderaan, op dezelfde plek.

Bij "Jaren" staat bovenaan een balk met twee jaartallen, het eerste en het laatste jaar dat je ziet. Afspraken daarvoor:

- het begint met alle jaren. Wie minder wil zien, versleept een jaartal, of kiest een periode in één klik: tot 1400, 1400 tot 1800, 1800 tot nu.
- een jaartal is een zwarte knop met pijltjes, zodat je ziet dat hij schuift. Het werkt ook met de pijltjes van het toetsenbord. Wat erachter ligt, toont hoeveel mensen er toen leefden.
- de boom schuift mee terwijl je sleept, en rechts staat hoeveel voorouders er in beeld zijn. Bij weinig mensen verschijnen de namen vanzelf.
- het wiel, de zoomknoppen en slepen in de boom veranderen dezelfde twee jaartallen. Er is dus maar één manier waarop iets in beeld komt.
- valt het begin van de families buiten beeld, dan staan hun namen aan de rechterrand, op de hoogte van hun lijnen. Ze vagen weg zolang je iemand aanwijst.
- "Wie leefde er in" staat er niet: daar dient de balk al voor.

Het paneel links klapt in met "Verberg", zodat enkel de boom overblijft. Dan staat er een zwarte knop "Toon opties" linksonder, op de hoogte van de zoomknoppen, waar de boom nooit komt. De keuze blijft bewaard.

Tot 760 px is het paneel een lade onderaan, over de volle breedte. Ze opent met "Toon opties" en sluit met "Verberg" of een tik op de strook van de boom erboven.

"Zoom in op deze tak" vult het scherm met één persoon en al zijn voorouders, de rest vervaagt. Verder zijn er het wiel, knijpen, slepen en het kaartje rechtsonder.

De breedte en de hoogte zoomen apart, want de boom is veel hoger dan breed. De kolommen worden smaller na twintig generaties: daar staat enkel nog de adel.

## Kaart

Ze opent op de streek tussen Brugge en Tielt. Een kaartje van heel België toont waar dat ligt, met Herentals erop, en een wijzer op de rand geeft de richting en de afstand naar Herentals. Van dichtbij komen de gemeentegrenzen erbij. Een naam verschijnt enkel als er plaats voor is.

De knop onderaan heeft drie standen: de streek, heel België en heel Europa. Europa is er voor de adel, die goud kleurt; van dichtbij staan zijn lijnen zwak, anders verdwijnt de streek eronder. Tot 1500 gaat de schuiver per eeuw, daarna per 25 jaar, en de kaart vliegt vanzelf naar waar de mensen van dat tijdvak zitten.

Elke cirkel is een geboorteplaats, of de plaats van overlijden als de geboorteplaats niet bekend is. Onder "Wat er nog ontbreekt" staat hoeveel mensen een plaats hebben, en hoe weinig er aan de kant van Maria Bosmans gevonden is. Dat blijft staan. De kaart opent op West-Vlaanderen, want daar woonden de meesten. De woorden "Rogers vader" en "zijn moeder" in de uitleg vliegen naar elk hun streek, anders lijkt het alsof iedereen uit West-Vlaanderen kwam.

## Half venster

Boven 620 px blijft het menu bovenaan, ook in een half venster op een pc. Tot 620 px is het een gsm en staan Home en de vijf weergaven onderaan. De andere grenzen zijn 1180, 900 en 760 px.

Wat over de pagina ligt (het paneel, het kaartje van een persoon, zoeken, mailen) is nooit hoger dan wat er vrij is tussen de balken. Past het niet, dan schuift de inhoud en blijft de knop om te sluiten in beeld. Reken daarvoor in `dvh` of in procenten van het vak, niet in `vh`: op een iPhone telt `vh` de balken van de browser mee. `klik.js gsm` kijkt dit na, ook met de gsm dwars, en of de menubalk past met de knop Terug erbij.

## Afgewezen

Foto's, een waaier (te speels), een vergrootglas in "Alles" (verwarrend, "Groter" doet hetzelfde beter), een witte of zwarte omlijning rond namen, "Wie ben jij?" (enkel Roger gebruikt de site), voorlezen in de eenvoudige versie, en alles wat Roger niet gebruikt om te kijken: een deelknop per persoon, "Vraag het rond", een toevallige voorouder, een filter op bevestigde namen, een knop om af te drukken (Ctrl+P werkt wel), trillen op gsm. Ook afgewezen: een gekleurde waas achter de boom op de startpagina (de grond is er effen), em-dashes en koppen in de vorm "van X tot Y". De zinnen zijn gewoon en kort.

## Bouw

Geen framework en geen build. De browser laadt deze bestanden, in deze volgorde:

| Bestand | Wat |
|---|---|
| `personen.js` | de gegevens, gemaakt door `scripts/maaksite.py` |
| `hulp.js` | de velden van `personen.js` en hulpjes voor elke weergave |
| `veld.js` | de hele boom op een canvas, voor de startpagina en "Alles" |
| `boom.js` | stamtafel en tijdlijn, en alles over één persoon |
| `paginas.js` | de start, Alles, Namen en de eenvoudige versie |
| `kaart.js`, `verhalen.js` | de kaart en de verhalen; `gemeenten.svg` en `europa.svg` laden pas als de kaart ze nodig heeft |
| `app.js` | adressen, zoeken, terug, licht en donker, doormailen, afdrukken |

`404.html` staat daar los van: enkel html en `style.css`.

Verhoog `?v=` in `index.html` bij elke wijziging. Jekyll sluit alles uit dat begint met een naam in `exclude` van `_config.yml`: geef een bestand van de site dus nooit zo'n naam.

## Bekijken en nakijken

`python3 -m http.server 4399` in deze map toont de site op http://localhost:4399/. Met de server aan:

| Script in `scripts/controle/` | Wat het nakijkt |
|---|---|
| `klik.js` | elke functie, zoals een bezoeker ze gebruikt, op pc en iPhone; met een groep erachter (`klik.js terug,rest`) enkel die |
| `beelden.js` | schermbeelden van elke weergave, met een melding bij overloop of een fout |
| `axe.js` | toegankelijkheid op vier schermen, in licht en donker |
| `gegevens.js` | of de boom op zichzelf klopt: jaartallen, kringen, verwijzingen, en het GEDCOM-bestand (zonder server) |
| `ontwerp.js` | de vaste maten (zonder server) |

Ze gebruiken Playwright met Chromium. Een iPhone draait op WebKit, dus opmaak voor de gsm hoort ook op een echt toestel bekeken te worden.
