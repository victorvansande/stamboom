import json,re
from collections import Counter
import nog,juist
t_,e_,v_=juist.tel(json.load(open('kern.json'))['GEN']); EX=round(100*e_/t_); VY=round(100*v_/t_)
D=json.load(open('kern.json')); P,R,G=D['P'],D['R'],D['GEN']
gen=Counter(G[i][0][0] for i in G); con={g:Counter() for g in gen}
for i in G: con[G[i][0][0]][(R.get(i) or [{'conf':'-'}])[0]['conf']]+=1
plek=Counter(g for i in G for g,_ in G[i])
N=len(G); nieuw=sum(1 for i in G if P[i].get('nieuw')); T=Counter()
for c in con.values(): T+=c
KL={'A':'#4a1a29','B':'#7d3449','C':'#ad6277','D':'#cf98a6','-':'#e9e4dc'}
NA={'A':'register of akte','B':'andere stamboom','C':'waarschijnlijk','D':'enkel opa','-':'ouders onbekend'}
# grafiek: per generatie hoeveel personen, volgens de zekerheid van hun ouders
W=680; x0=96; mx=max(gen.values()); sc=(W-x0-74)/mx; h=9.2; st=11.7; s=[]
for n,g in enumerate(sorted(gen)):
    y=22+n*st; x=x0
    s.append(f'<text x="{x0-10}" y="{y+8}" text-anchor="end" class="ax">{g}</text>')
    L=[(k,con[g][k]) for k in 'ABCD-' if con[g][k]]
    for j,(k,v) in enumerate(L):
        w=v*sc; last=j==len(L)-1; ww=max(w-(0 if last else 1.6),1)
        if last: r=min(3.5,ww/2); d=f'M{x:.1f} {y}h{ww-r:.1f}a{r:.1f} {r:.1f} 0 0 1 {r:.1f} {r:.1f}v{h-2*r:.1f}a{r:.1f} {r:.1f} 0 0 1 -{r:.1f} {r:.1f}h-{ww-r:.1f}z'
        else: d=f'M{x:.1f} {y}h{ww:.1f}v{h}h-{ww:.1f}z'
        s.append(f'<path d="{d}" fill="{KL[k]}"/>'); x+=w
    m=2**(g-1); pc=100*plek[g]/m
    s.append(f'<text x="{x+7:.1f}" y="{y+8}" class="vl">{gen[g]}</text>')
H=22+len(gen)*st+6
svg=f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Aantal voorouders per generatie, volgens zekerheid van hun ouders"><text x="{x0-10}" y="10" text-anchor="end" class="ax">Generatie</text><text x="{x0}" y="10" class="ax">Aantal gevonden voorouders</text>{"".join(s)}</svg>'
leg=''.join(f'<span class="lg"><i style="background:{KL[k]}"></i>{NA[k]} <b>{T[k]}</b></span>' for k in 'ABCD-')
def tab(kop,rij,br): return '<table><colgroup>'+''.join(f'<col style="width:{b}%">' for b in br)+'</colgroup><thead><tr>'+''.join(f'<th>{k}</th>' for k in kop)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in rij)+'</tbody></table>'
nm=nog.nm; ZL={'A':'akte','B':'andere stamboom','C':'waarschijnlijk','D':'enkel opa','-':'onbekend'}
lijn=[];i='A204'
while i in P:
    q=P[i]; r=(R.get(i) or [{'conf':'-','f':'','m':''}])[0]; vr=[o for k in nog.kind.get(i,[]) for o in nog.par[k] if o!=i]
    a,b=q['g'] or (q['ob'] if q['jb'] else ''),q['o'] or (q['od'] if q['jd'] else ''); pl=q['gp'] or q['op']
    lijn.append((str(len(lijn)+1),nm(i),(f'{a} - {b}' if a and b else a or b)+(f', {pl}' if pl and len(pl)<18 and (a or b) else ''),nm(vr[0]) if vr else '',ZL[r['conf']])); i=r['f']
lijn=lijn[::-1]
fout=[('Joseph Berton','Petrus Berton en Judoca Elegeer','Jan Berton en Joanna Restoor','De doop van 1709 die opa gebruikte, is die van een neef met dezelfde naam. Zijn eigen doopakte (31-10-1712) en een wezenakte noemen zijn echte ouders.'),
('Joanna Theresia van Acker (1735)','Adrianus van Acker en Petronella De Gruytere','Josephus Henricus van Acker en Francisca Rosalia van Maele','Adrianus en Petronella waren in 1735 al overleden. Er ontbrak een generatie.'),
('Joannes Jacobus Verheecke','Joannes Vereecke uit Adegem','Joannes Verheecke en Egidia Goossens','De man uit Adegem is een naamgenoot met een ander gezin.'),
('Alexander Verhelst (1733)','Alexandre Verhelst','Matheus Verhelst en Maria Verhelst','De doopakte van 05-01-1733 noemt beide ouders. Opa had de juiste dag.'),
('Pantaleon Vande Walle (1708)','Joannes Vande Walle (1710)','onbekend','De vader zou twee jaar jonger zijn dan zijn zoon.'),
('Joannes Van Daele','Joannes Van Daele en Maria Vande Walle','Joannes Van Daele en Joanna Scoonheers','Maria was toen 72. Ook hier ontbrak een generatie.')]
import adeltel; TL=adeltel.TEL; NA=len(adeltel.AD)
vr=[l.rstrip('\n').split('|') for l in open('vragen.txt') if l.strip()]
pt=lambda n:f'{int(n):,}'.replace(',','.') if str(n).isdigit() else '1 persoon'
css='''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:400 10.2pt/1.5 "Familjen Grotesk",sans-serif;color:#2b2622;-webkit-print-color-adjust:exact}
.b{width:210mm;height:297mm;padding:19mm 20mm 16mm;position:relative;page-break-after:always;overflow:hidden;background:#fff}.b:last-child{page-break-after:auto}
h1,h2{font-family:"Big Shoulders Display",sans-serif;font-weight:800;line-height:1;margin:0;letter-spacing:.2px}h1{font-size:40pt;color:#4a1a29;max-width:150mm}h2{font-size:20pt;color:#4a1a29;margin:0 0 3.5mm}h2:not(:first-child){margin-top:8.5mm}
h3{font-size:10.6pt;font-weight:600;margin:4.5mm 0 1mm}p{margin:0 0 2.6mm;max-width:158mm}.in{font-size:12.4pt;line-height:1.48;margin-top:6mm}
.k{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;margin:8mm 0 1mm}.k b{display:block;font:800 25pt/1 "Big Shoulders Display";color:#4a1a29;margin-bottom:1.2mm}.k span{font-size:9.2pt;line-height:1.35;display:block}
table{border-collapse:collapse;width:100%;font-size:8.9pt;line-height:1.38;table-layout:fixed}th{text-align:left;font-weight:600;padding:0 3mm 1.6mm 0;border-bottom:.5pt solid #4a1a29;vertical-align:bottom}td{padding:1.7mm 3mm 1.7mm 0;vertical-align:top;border-bottom:.35pt solid #dcd5cb}tr:last-child td{border-bottom:0}td:first-child{font-weight:500}
.vt{position:absolute;left:20mm;right:20mm;bottom:9mm;font-size:8pt;color:#6d645c;display:flex;justify-content:space-between}
svg{width:100%;display:block}.ax{font:500 9.5px "Familjen Grotesk";fill:#6d645c}.vl{font:600 9.5px "Familjen Grotesk";fill:#2b2622}.lg{display:inline-flex;align-items:center;gap:1.6mm;margin-right:5mm;font-size:9pt}.lg i{width:3.2mm;height:3.2mm;border-radius:.8mm}.lgs{margin:2mm 0 3mm}
.cel{display:grid;grid-template-columns:repeat(4,1fr);font-size:8.6pt;border:.4pt solid #cbc3b8;margin:3mm 0 4mm}.cel div{border:.3pt solid #dcd5cb;padding:1.3mm 2mm;min-height:7.2mm;line-height:1.3}.cel .h{background:#f4efea;font-weight:600;color:#6d645c;min-height:0}.cel .v{background:#f3e3e7}
ul{margin:0 0 3mm;padding-left:4.6mm}li{margin-bottom:1.4mm;max-width:155mm}.bl{font-size:8.7pt;line-height:1.42}.bl p{padding-left:6mm;text-indent:-6mm;margin-bottom:1.5mm;max-width:none;overflow-wrap:anywhere}.syn{background:#f4efea;border-radius:3mm;padding:5.5mm 6mm 3.4mm;margin-top:7mm}.syn h2{margin-bottom:2.4mm}a{color:inherit;text-decoration-color:#ad6277;text-underline-offset:1.5px}'''
def blad(n,t): return f'<section class="b">{t}<div class="vt"><span>De stamboom van opa Roger, nagekeken</span><span>{n}</span></div></section>'
B=[]
UIT=len([i for i in P if i not in G and i not in('O118','O119','P119','P120','Q120','Q121','P122','L241','L242') and P[i]['cel']]); FT=len([1 for _ in open('fouten.txt')])
bv=lambda n:len(nog.boven(n)); ZT=json.load(open('zijtakken.json')); BZ=sum(1 for u in ZT for x in u['kinderen'] if not x['lijn'])
B.append(f'''<h1>De stamboom van opa Roger, nagekeken</h1>
<p class="in">Opa Roger werkte zeker vijftien jaar aan dit bestand. Het familiedeel, van nu tot rond 1500, blijkt degelijk werk: ruim zeven op de tien jaartallen die ik kon vergelijken, kloppen tot op het jaar. De verwijzingen in de Excel raakten beschadigd, en in het grote deel over adel en oudheid zit alles door elkaar: goed gedocumenteerde graven, onzekere zijtakken en legenden.</p>
<div class="k"><div><b>{N-1}</b><span>voorouders in de nagekeken boom</span></div><div><b>{nieuw}</b><span>daarvan nieuw of op die plaats nieuw gevonden</span></div><div><b>{EX} %</b><span>van {t_} vergeleken jaartallen klopte exact, {VY} % op vijf jaar na</span></div><div><b>{FT}</b><span>keer zijn de ouders vervangen of geschrapt</span></div></div>
<h2>Hoe je zijn Excel leest</h2>
<p>Het bestand is een kwartierstaat: enkel voorouders, dus geen broers, zussen of neven. Opa Roger staat links, in cel A204. Elke kolom naar rechts is één generatie ouder. De vader staat boven, de moeder eronder, en achter de vader staat tussen haakjes de cel van het kind.</p>
<div class="cel"><div class="h">D</div><div class="h">E</div><div class="h">F</div><div class="h">G</div><div class="v">Isidorus Caerels</div><div>Augustinus Caerels (D204)</div><div>Joannes Caerels (E203)</div><div>Benedictus Gaspar Caerels (F190)</div><div></div><div>Joanna Vereecke</div><div>Victoria Cogghe</div><div>Isabella Clara Van Daele</div></div>
<ul><li><b>"oke"</b> betekent dat opa het had nagekeken.</li><li><b>"zie elders"</b> betekent dat dezelfde persoon al op een andere plaats staat, met zijn verdere voorouders.</li><li><b>Streepjes</b> zijn verbindingslijnen, een reeks <b>x</b> scheidt twee blokken.</li></ul>
<p>In totaal gaat het om 62.093 cellen met een persoon, verdeeld over ruim tachtig kolommen. Slechts 492 daarvan gaan over de eigenlijke familie na 1500. Door herhaling zijn het zo'n 19.000 verschillende mensen: Lodewijk de Vrome staat er bijvoorbeeld 139 keer in.</p>''')
B.append(f'''<h2>De rechte lijn Caerels</h2>
<p>Van opa Roger terug naar de oudste Caerels die hij vond. De laatste kolom zegt waar de ouders van die persoon vandaan komen.</p>
{tab(['Gen.','Naam','Leven','Gehuwd met','Ouders'],lijn[::-1],[6,24,32,24,14])}
<p style="margin-top:4mm">Van Adolphus tot Joannes staat elke stap nu in een akte. Ook de ouders van de acht betovergrootouders aan de kant van zijn vader zijn zo bevestigd. De jongste stap, van Roger naar Aimé en Adolphus, staat in geen enkele openbare index, maar die kende opa uit eigen ervaring.</p>
<h2>Hoe zeker is wat er staat</h2>
<p>Elke balk telt de voorouders die in die generatie gevonden zijn. De kleur zegt hoe zeker hun ouders zijn, van donker (een akte) naar licht (enkel opa).</p>
<div class="lgs">{leg}</div>{svg}
<p style="margin-top:3mm">Bij "register of akte" las ik doorgaans de index op de akten en niet de ingescande bladzijde zelf. "Andere stamboom" is steun en geen bewijs, want genealogen nemen veel van elkaar over.</p>''')
SW=[r for r in nog.schakels if r[2]>3][:6]
def per(t): return sum(1 for r in nog.schakels if r[7]==t and r[0]=='enkel opa'),sum(1 for r in nog.schakels if r[7]==t and r[0]!='enkel opa'),sum(1 for r in nog.gaten if r[7]==t)
PR=[(n,*per(t),z) for n,t,z in(('Dicht bij huis','ja, met een akte','Ja. Een trouwboekje of een uittreksel bij de gemeente volstaat.'),('1610 tot 1800','meestal wel','Meestal wel, in de parochieregisters.'),('1500 tot 1610','zelden','Zelden. Doopregisters waren er nog nauwelijks, dus het hangt af van renteboeken en wezenakten.'),('Vóór 1500','bijna nooit','Bijna nooit, behalve bij families met leengoed.'))]
B.append(f'''<h2>Wat ik niet kon controleren</h2>
<p>Niets van opa is geschrapt omdat ik het niet kon bevestigen. Enkel wat onmogelijk is of door een bron wordt tegengesproken, ging eruit, en dat staat met de reden op een apart blad. Al de rest bleef staan, met een van deze drie labels:</p>
<ul><li><b>Enkel opa</b> ({T['D']} ouderparen): alleen hij noteerde het. Ik vond geen bevestiging, maar ook geen tegenspraak.</li><li><b>Waarschijnlijk</b> ({T['C']}): tijd, plaats en namen passen, maar het beslissende document ontbreekt of de bronnen spreken elkaar tegen.</li><li><b>Ouders onbekend</b> ({T['-']}): hier stopt de tak. Zo'n plaats blijft leeg, want ik vul niets in op basis van een vermoeden.</li></ul>
{tab(['Periode','Enkel opa','Waar&shy;schijnlijk','Onbekend','Nog te bewijzen?'],PR,[19,11,13,12,45])}
<p style="margin-top:4mm">Opa's notities verdienen vertrouwen. Voor een twintigtal schakels die enkel hij had, vond ik later alsnog de akte. Ze klopten bijna allemaal, soms tot op de dag. Aan deze onbevestigde schakels hangen nu nog de meeste voorouders:</p>
{tab(['Persoon','Ouders volgens opa','Voorouders die eraan hangen'],[[r[3]+(f' ({r[4]})' if r[4] else ''),r[5],r[6]] for r in SW],[38,42,20])}
<h2>Wat opa nog niet had</h2>
<p>In de akten staan ook mensen die niet in zijn bestand zaten. Zo ken ik nu {BZ} broers en zussen van rechtstreekse voorouders. Isidorus Caerels en zijn broer Joannes trouwden met twee zussen, Coleta en Anna Vande Walle. Ook enkele takken lopen verder dan bij opa, zoals bij Debaene, Vande Walle, Van Maele, Van Neste, Aernout en De Leersnyder.</p>''')
B.append(f'''<h2>Wat er fout zat en nu aangepast is</h2>
<p>Bij de jaartallen zie je vaak hetzelfde patroon. Opa noteerde een huwelijksjaar als geboorte- of sterfjaar (Joannes Cogghe: 1695 in plaats van 1659), nam de jaren over van een naamgenoot, of maakte een tikfout (7774 voor 1774, 827 voor 1827). Bij de verwantschappen ging het om grotere vergissingen. Dit zijn de belangrijkste:</p>
{tab(['Kind','Ouders bij opa','Ouders nu','Waarom'],fout,[21,25,25,29])}
<p style="margin-top:4mm">Door zulke fouten vielen {UIT} mensen uit de boom: vaak waren het voorouders van een naamgenoot. Alle wijzigingen staan met hun reden en bron in het werkbestand.</p>
<h2>Wat er technisch misging</h2>
<ul><li><b>Er verdween een kolom</b> tussen AR en AS, vóór november 2026. Vanaf daar wijst elke verwijzing één kolom te ver, en 1.210 verwijzingen vinden hun doel niet meer.</li>
<li><b>Rijen schoven op.</b> Voor Excel is "(E204)" gewone tekst, die niet mee verandert als er rijen bijkomen. Hele blokken wijzen zo tot 1.109 rijen verkeerd.</li>
<li><b>Verborgen en lege ballast</b>: drie verborgen kolommen, 49 foutieve formules en een kolom met ruim een miljoen keer ONWAAR.</li></ul>
<p>Van de vier bestanden is "version 7" het beste vertrekpunt. In de andere vond ik vijf cellen die daar per ongeluk overschreven waren. De verdwenen kolom ontbreekt in alle vier. Enkel een nog oudere back-up of de versiegeschiedenis van OneDrive kan ze teruggeven.</p>''')
B.append(f'''<h2>Adel, Karolingers en oudheid</h2>
<p>Meer dan 95 % van het bestand hangt aan één persoon: Joanna van Haveskercke, geboren rond 1663 in Wingene. Klopt haar afkomst niet, dan zijn alle ridders, graven en keizers erboven geen voorouders.</p>
<p>Dat deel is naast Wikidata gelegd, en op enkele cruciale plaatsen naast de oorkonden in Medieval Lands, onderzoek van de UGent en oude drukken. Veel namen stonden er meermaals in, en andere hingen aan een ouder die niet klopt. Zo bleven er van {pt(TL['regels'])} regels {pt(NA-TL['nieuw'])} mensen over, en kwamen er {TL['nieuw']} bij. {TL['verbeterd']} ouders zijn vervangen. Bij {TL['man']} kinderen stond er een man op de plaats van de moeder: die zijn eruit, net als enkele moeders die door oorkonden of onderzoek worden tegengesproken.</p>
{tab(['Periode','Mensen','Ouders bekend','Ook elders gevonden','Toelichting'],[[a[0],pt(a[1]),a[2],a[3],a[4]] for a in adeltel.rij],[15,10,11,13,51])}
<p style="margin-top:4mm">De beste vondst is een tak die bij opa nog ontbrak. Louis van Haveskercke was de kleinzoon van Leonora van Borselen, en via haar komt de boom bij Aleida van Henegouwen. Een oorkonde van 9 maart 1317 noemt haar de zuster van graaf Willem III van Holland (Cawley, 2026). Van daar tot Karel de Grote staat elke ouder ook op Wikidata.</p>
<p>Er is een tweede weg, via de families Van Stavele, Van Heule en Van Maldegem. In een oorkonde van juli 1207 noemt Willem van Henegouwen, een halfbroer van graaf Boudewijn V, zijn dochter Marie de vrouw van Filips van Maldegem (Cawley, 2026). Eén schakel op die weg is enkel waarschijnlijk: dat Catharina van Maldegem de moeder was van Rogier van Heule (Tanghe, 1862).</p>
<p>Twee stukken zijn vermoedelijk familieverhalen. Opa laat de families Van Stavele en de la Kethulle afstammen van de hertogen van Bretagne. Voor de Van Staveles spreekt het onderzoek van Van Acker dat tegen, en voor de la Kethulles is het volgens Douxchamps niet te controleren: beide boeken kon ik enkel via een recensie raadplegen. Ook boven Wouter I van Halewijn is niets te bewijzen, want zijn afkomst is onbekend (Wille, 2019).</p>
<p>Bijzonder is dat minder dan het klinkt: Europeanen delen onderling zo'n duizend jaar terug haast al hun voorouders (Ralph & Coop, 2013). Een afstamming van Karel de Grote is dus bijna zeker, enkel het precieze pad ernaartoe is dat niet.</p>''')
B.append(f'''<h2>Een voorouder om te onthouden</h2>
<p><b>Romeyn Van Ryckeghem</b> (± 1525 tot 1584) uit Tielt was protestant in volle godsdienstoorlog. Volgens notities bij Jo Patteeuw kreeg hij in 1549 een schenking van Willem van Oranje, en was zijn schoonvader Willem De Meyere in 1578 stadhouder van Tielt. Ik vond dit op één plaats, dus het verdient een controle.</p>
<h2>Welke akten de open vragen beslissen</h2>
<p>De eerste ligt wellicht in een schuif bij de familie. De meeste andere staan gratis ingescand op de site van het Rijksarchief, na een registratie. Wie er zelf in zoekt, begint best bovenaan.</p>
{tab(['Akte','Waar','Wat ze beslist'],[v[1:4] for v in vr],[32,25,43])}''')
B.append(f'''<h2>Waar ik zocht</h2>
<p>De meeste akten vond ik in de databank van de Vrijwilligers Rijksarchief Brugge, een index op doop-, huwelijks- en overlijdensakten. Daarnaast vergeleek ik met de index op de registers van Wingene, de wezenregisters van het Brugse Vrije en zo'n twintig uitgewerkte stambomen. De adel vergeleek ik met Wikidata, dat veel overneemt van de databank Genealogics, en met Medieval Lands. De kant van Maria Bosmans komt uit Open Archives, met akten uit Mol, Geel, Bladel, Reusel en Oirschot en enkele bidprentjes. Voor de Vlaamse adel kwamen daar een masterproef van de UGent, de genealogie Remmé en enkele oude drukken bij. De volledige lijst met adressen staat in het werkbestand. Geneanet en Geni lieten zich maar gedeeltelijk raadplegen, en de ingescande akten van het Rijksarchief kon ik niet zelf openen. Wie in de boom nog leeft, heb ik nergens opgezocht.</p>
<div class="bl"><p>Baldwin, S. (n.d.). <i>Baldwin I</i>. The Henry Project. https://fasg.org/projects/henryproject/data/baldw001.htm</p><p>Cawley, C. (2026, March 14). Hainaut. In <i>Medieval Lands: A prosopography of medieval European noble and royal families</i> (Version 5.0). Foundation for Medieval Genealogy. https://fmg.ac/Projects/MedLands/HAINAUT.htm</p><p>Open Archives. (n.d.). <i>Open Archives</i> [Index to civil, parish and court records]. Retrieved December 28, 2026, from https://www.openarchieven.nl/</p><p>Lanssens, P. (n.d.). <i>Stamboom Lanssens-Denoo</i>. https://www.lanssens.be/stamboom/</p><p>Patteeuw, J. (n.d.). <i>Genealogie Patteeuw-Riemaecker</i>. https://patteeuw.com/</p><p>Ralph, P., & Coop, G. (2013). The geography of recent genetic ancestry across Europe. <i>PLOS Biology</i>, <i>11</i>(5), e1001555. https://doi.org/10.1371/journal.pbio.1001555</p><p>Scherrens, D. (2024). <i>Wingene</i> [Index to parish registers]. http://scherrens.free.fr/WINGENE/ix43n2.html</p><p>Tavernier, G. (n.d.). <i>Regesten weesregisters Brugse Vrije, Noordkwartier 1700-1796</i>. Geneaknowhow. https://www.geneaknowhow.net/script/wvl/WezenregistersBrugseVrije3.pdf</p><p>Tanghe, G. F. (1862). <i>Parochieboek van Iseghem</i>. DBNL. https://www.dbnl.org/tekst/tang009paro01_01/</p><p>Vrijwilligers Rijksarchief Brugge. (n.d.). <i>Database akten West-Vlaanderen</i> [Index to civil and parish registers]. https://www.vrijwilligersrab.be/</p><p>Wikidata. (n.d.). <i>Wikidata, the free knowledge base</i>. Retrieved December 28, 2026, from https://www.wikidata.org/</p><p>Wille, T. (2019). <i>Adel en adeldom in de late middeleeuwen: Een studie van de hoogadellijke familie Van Halewijn (ca. 1300 - ca. 1600)</i> [Master's thesis, Ghent University]. https://libstore.ugent.be/fulltxt/RUG01/002/782/322/RUG01-002782322_2019_0001_AC.pdf</p></div>
<div class="syn"><h2>Besluit</h2><p>Het familiedeel is klaar om verder mee te werken: elke voorouder heeft nu een nummer, bij elke naam staat waar de gegevens vandaan komen, alles staat ook op <a href="https://victorvansande.github.io/stamboom/">de website</a>, en er zit geen enkele onmogelijke leeftijd meer in. Volledig bewezen is het niet, want {T['D']} ouderparen steunen nog enkel op opa's eigen notities.</p><p>De grootste winst ligt dichtbij huis. Van <b>Maria Bosmans</b>, de moeder van opa Roger, stond geen enkele voorouder in het bestand. Nu zijn het er 53, tot rond 1660 in Bladel en Reusel. Dat Baptist Bosmans en Clementine Ooms haar ouders zijn, weet enkel de familie. Haar huwelijksakte met Aimé Caerels zou dat bewijzen, dus een trouwboekje in de familie is hier meer waard dan om het even welke databank.</p></div>''')
open('rapport.html','w').write('<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>De stamboom van opa Roger, nagekeken</title><style>'+''.join(re.findall('@font-face{[^}]*}',open('style.css').read()))+css+'</style></head><body>'+''.join(blad(i+1,b) for i,b in enumerate(B))+'</body></html>')
