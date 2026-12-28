// Start, de hele boom, de kaart, de verhalen, de namen en de eenvoudige versie.
let V1=null; // het veld (canvas) van de open pagina
const pijl='<svg class="pijl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

/* ---------- Start ---------- */
function vandaag(dag=new Date){
  const d=String(dag.getDate()).padStart(2,'0')+'-'+String(dag.getMonth()+1).padStart(2,'0'),r=[];
  for(const i of FAM){const p=N[i];if(vast(p[GB])&&p[GB].startsWith(d))r.push([+jaar(p[GB]),i,'werd geboren'+(p[GP]?' in '+p[GP]:'')]);if(vast(p[OV])&&p[OV].startsWith(d))r.push([+jaar(p[OV]),i,'overleed'+(p[OP]?' in '+p[OP]:'')])}
  for(const [k,h] of Object.entries(HUW))if(vast(h[0]||'')&&h[0].startsWith(d)){const [a,b]=k.split('+').map(Number);r.push([+jaar(h[0]),a,`trouwde met ${naam(b)}`+(h[1]?' in '+h[1]:'')])}
  return r.sort((a,b)=>b[0]-a[0])}
let dagOf=0;
function toonDag(){const n=new Date;n.setDate(n.getDate()+dagOf);const r=vandaag(n),j=n.getFullYear();
  $('.dag h2').textContent=(dagOf==0?'Vandaag, ':dagOf==1?'Morgen, ':dagOf==-1?'Gisteren, ':'Op ')+n.getDate()+' '+MND[n.getMonth()];
  $('.dag ul').innerHTML=r.map(([y,i,t])=>`<li style="--tak:${kleur(i)}"><b>${y}</b><p><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> ${esc(t)}. <span>${j-y} jaar geleden, ${esc(relatie(i).toLowerCase().replace('roger','Roger'))}</span></p></li>`).join('')||'<li class="leeg">Op deze dag is er in de familie niets bekend.</li>'}
function startPagina(){
  const oud=i=>{const s=[...voorouders(i)],o=s.reduce((a,b)=>N[b][J]<N[a][J]?b:a,i);return [s.length,o]},X=j=>j<1330?Math.max(0,(j-200)/1130*32):32+(j-1330)/570*68;
  main.className='p-start';main.innerHTML=`<section class="opening nacht"><canvas role="img" aria-label="De stamboom als takken: Roger links, de oudste voorouders rechts"></canvas>
  <div class="op-titel"><h1>Caerels</h1><p>De voorouders van Roger Caerels, ${dui(N.length-1)} mensen in ${GENS} generaties.</p></div>
  <div class="op-knop"><a class="knop" href="#/boom/1">Begin bij Roger ${pijl}</a><a class="knop" href="#/simpel/1">Eenvoudige versie</a></div></section>
  <section class="blok"><div class="dag vlak"><div class="dagkop"><h2></h2><span><button class="ico" data-dag="-1" aria-label="Vorige dag"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ico" data-dag="1" aria-label="Volgende dag"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></span></div><ul aria-live="polite"></ul></div></section>
  <section class="blok fams"><h2>De acht families</h2><p class="in">Vijf generaties terug komen acht families samen. Zo ver zijn ze nu uitgezocht. Bij Vande Woestyne loopt de boom via Joanna Van Haveskercke verder in de adel en de oudheid.</p>
  <div class="fam vlak"><div class="fam-as" aria-hidden="true">${[500,1000,1400,1500,1600,1700,1800].map(j=>`<i style="left:${X(j)}%">${j}</i>`).join('')}</div>${TAKKEN.map(i=>{const [n,o]=oud(i),a=[i,...voorouders(i)];return `<a href="#/boom/${N[i][ID]}" style="--tak:${kleur(i)}"><b>${esc(N[i][NM])}</b><span class="fam-n">${dui(n)} voorouders</span><svg class="fam-lijn" viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true"><path d="${a.map(q=>`M${(X(N[q][J])*10).toFixed(0)} 4v20`).join('')}M${(X(N[o][J])*10).toFixed(0)} 14H${(X(N[i][J])*10).toFixed(0)}"/></svg><span class="fam-o">${esc(naam(o))}, ${N[o][GB]?esc(jaren(o)):'± '+N[o][J]}</span></a>`}).join('')}</div></section>
  <section class="blok luiken"><a class="luik" href="#/heel"><span class="beeld">${silhouet()}</span><b>Alles ${pijl}</b><span>De hele boom in één beeld</span></a><a class="luik" href="#/kaart"><span class="beeld zee"><svg ${land('190 90 860 620')}<g class="plaatsen">${stippen()}</g></svg></span><b>Kaart ${pijl}</b><span>Waar ze woonden, van 1500 tot 1900</span></a><a class="luik" href="#/verhalen" style="--tak:var(--t0)"><span class="beeld cijfer">${leeftijd(IX.get('16'))[0]}<small>jaar werd Augustinus Caerels</small></span><b>Verhalen ${pijl}</b><span>${VERHALEN.length} mensen over wie meer bekend is</span></a><a class="luik" href="#/namen/zoek" style="--tak:var(--t1)"><span class="beeld cijfer">${FAM.filter(i=>!ouders(i).length).length}<small>mensen zonder gekende ouders</small></span><b>Nog te vinden ${pijl}</b><span>Misschien weet jij wie ze waren</span></a></section>`;
  V1=veld($('canvas'),{start:true,kies:i=>{tip();ga('#/boom/'+N[i][ID])}});toonDag()}

const stippen=()=>{const t=new Map;for(const i of FAM){const q=PL[N[i][GP]];if(q)t.set(q[0],[q[1],q[2],(t.get(q[0])?.[2]||0)+1])}return [...t.values()].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="${(6+Math.sqrt(n)*4.6).toFixed(1)}"/>`).join('')};

/* ---------- Alles ---------- */
let heelStand={};
// hoe de hele boom reageert op wat je aanwijst: sleutel, naam, uitleg, icoon
const LOEP=[['groot','Groter','Wie je aanwijst wordt groter. De buurt maakt plaats, de rest blijft staan.','<circle class="vul" cx="12" cy="12" r="5"/><circle cx="3.500" cy="12" r="1.500"/><circle cx="20.500" cy="12" r="1.500"/><circle cx="7.500" cy="4.500" r="1.500"/><circle cx="16.500" cy="4.500" r="1.500"/><circle cx="7.500" cy="19.500" r="1.500"/><circle cx="16.500" cy="19.500" r="1.500"/>'],
 ['tak','Hele tak','De tak van wie je aanwijst klapt open, met alle namen.','<path d="M2 12h5M7 12V6h5M7 12v6h5M12 6V3h9M12 6v3h9M12 18v-3h9M12 18v3h9"/>'],
 ['glas','Vergrootglas','Een rond glas volgt de muis.','<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>'],
 ['','Niets','De boom blijft zoals hij is.','<path d="M5 12h14"/>']];
const jaarTekst=j=>j?j+': ongeveer '+N.filter((p,q)=>p[J]<=j&&eind(q)>=j).length:'alle jaren';
function heelPagina(id){
  const smal=innerWidth<=760,{tijd}=heelStand,was=id==null?{...heelStand}:{tijd},druk=t=>`aria-pressed="${!!t}"`;main.className='p-heel';
  main.innerHTML=`<h1 class="vh">De hele stamboom</h1><div class="doek"><canvas role="img" aria-label="De hele stamboom. Zoeken vindt elke naam, en de lijst bij Namen toont ze als tekst."></canvas></div>
  <details class="paneel filters"${smal?'':' open'}><summary>Tonen</summary>
   <div class="wissel" role="group" aria-label="Ordenen"><button data-h="gen" ${druk(!was.tijd)}>Generaties</button><button data-h="tijd" ${druk(was.tijd)}>Jaren</button></div>
   <div class="aanwijs"><p id="aw">Als je iemand aanwijst</p><div class="keuze" role="group" aria-labelledby="aw">${LOEP.map(([k,t,,i])=>`<button data-loep="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${t}</button>`).join('')}</div><p class="kln" role="status"></p></div>
   <ul class="tak-lijst">${TAKKEN.map((i,t)=>`<li><button data-tak="${t}" ${druk(was.tak===t)} style="--tak:var(--t${t})"><i></i>${esc(N[i][NM])}</button></li>`).join('')}<li><button data-tak="${ADEL}" ${druk(was.tak===ADEL)} style="--tak:var(--t${ADEL})"><i></i>Adel en oudheid</button></li></ul>
   <label class="aanuit"><input type="checkbox" data-zeker${was.zeker?' checked':''}><span>Enkel wat bevestigd is</span></label>
   <label class="jaarkies"><span>Wie leefde er in <output></output></span><input type="range" min="250" max="1930" step="5" value="${was.jaar||1930}" aria-label="Jaar"></label></details>
  <div class="kaartje glas" aria-live="polite" hidden></div>
  <canvas class="mini glas" hidden aria-hidden="true"></canvas>
  <div class="zoomers glas"><button class="ico" data-z="-" aria-label="Uitzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button class="knop klein" data-z="0">Alles</button><button class="ico" data-z="+" aria-label="Inzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div>`;
  const kr=$('.kaartje'),kies=(i,vl)=>{V1.kies(i,vl);kr.hidden=i<0;if(i>=0){const l=leeftijd(i);kr.style.setProperty('--tak',kleur(i));kr.innerHTML=`<button class="ico" data-dicht aria-label="Sluiten"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="band">${esc(relatie(i))}</p><h2>${esc(naam(i))}</h2><p>${[N[i][GB]&&'geboren '+esc(datum(N[i][GB]))+(N[i][GP]?' in '+esc(N[i][GP]):''),N[i][OV]&&'overleden '+esc(datum(N[i][OV])),l&&(l[1]?'':'ongeveer ')+l[0]+' jaar'].filter(Boolean).join(', ')||'Geen data bekend'}</p><p class="kln">${zekerheid(i)[1]}</p><p class="kaart-doe"><button class="knop" data-inzoom="${i}">Zoom in op deze tak</button><a class="knop" href="#/boom/${N[i][ID]}">Open in de boom ${pijl}</a></p>`}};
  V1=veld($('canvas'),{kies,onder:()=>innerWidth<=760?150:70,rechts:()=>innerWidth<=760?null:$('.zoomers').getBoundingClientRect().left-$('.doek').getBoundingClientRect().left});V1.mini($('.mini'));V1.zet(was);heelStand=V1.s;
  const i=id!=null?IX.get(id):null;if(i!=null){const v=V1;setTimeout(()=>V1==v&&kies(i,true),250)}
  $('.filters .wissel').onclick=()=>{const t=!V1.s.tijd;$$('[data-h]').forEach(q=>q.setAttribute('aria-pressed',(q.dataset.h=='tijd')==t));glijd(main);V1.zet({tijd:t})};
  $('.filters').ontoggle=()=>glijd(main);
  const jr=$('.jaarkies input'),toonJaar=()=>{const t=jaarTekst(V1.s.jaar);vulLijn(jr);$('.jaarkies output').textContent=t;jr.setAttribute('aria-valuetext',t)};toonJaar();
  const toonLoep=()=>{const k=V1.s.loep;$$('[data-loep]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.loep==k));$('.aanwijs .kln').textContent=(matchMedia('(hover:none)').matches&&k?'Hou je vinger even op de boom. ':'')+LOEP.find(q=>q[0]==k)[2]};toonLoep();
  $('[data-zeker]').onchange=e=>V1.zet({zeker:e.target.checked});
  jr.oninput=()=>{V1.zet({jaar:+jr.value>=1930?0:+jr.value});toonJaar()};
  main.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('loep' in b.dataset){V1.zet({loep:b.dataset.loep});bewaar('loep',b.dataset.loep);toonLoep()}
    else if(b.dataset.tak){const t=+b.dataset.tak,aan=V1.s.tak!=t;V1.zet({tak:aan?t:-1});$$('[data-tak]').forEach(q=>q.setAttribute('aria-pressed',aan&&q==b))}
    else if('dicht' in b.dataset)kies(-1);else if(b.dataset.inzoom)V1.tak(+b.dataset.inzoom);else if(b.dataset.z)b.dataset.z=='0'?V1.alles():V1.zoom(b.dataset.z=='+'?1.7:1/1.7)}}

/* ---------- Namen, generaties en wat nog ontbreekt ---------- */
const TABS=[['','Familienamen','Familie'],['voornamen','Voornamen'],['generaties','Generaties'],['zoek','Nog te vinden','Te vinden']];
const WERKLIJST={geen:['Ouders onbekend',i=>!ouders(i).length,n=>`Bij ${n} mensen stopt de tak, omdat hun ouders nog niet gevonden zijn. Wie iets weet, of een oud trouwboekje of bidprentje heeft liggen, kan hier een tak langer maken.`],
 roger:['Enkel bij Roger',i=>zeker(i)=='D',n=>`Van ${n} mensen staan de ouders enkel in het bestand van Roger. Dat maakt ze niet fout, maar een akte of een tweede stamboom zou ze bevestigen.`],
 mogelijk:['Waarschijnlijk',i=>zeker(i)=='C',n=>`Bij ${n} mensen zijn de ouders waarschijnlijk, maar niet bewezen. Bij elk van hen staat in de boom wat er ontbreekt.`],
 data:['Zonder jaartallen',i=>i>2&&!N[i][GB]&&!N[i][OV],n=>`Van ${n} mensen is geen enkel jaartal bekend. Hun plaats op de tijdlijn is een schatting.`]};
const trapNaam=g=>{const n=g-1;return !n?'Roger zelf':['','Ouders','Grootouders','Overgrootouders','Betovergrootouders'][n]||`${n} generaties terug`};
// na Terug: dezelfde rijen weer open
const openen=l=>l&&$$('.lijst details').forEach(d=>{d.open=l.includes($('b',d).textContent)});
function namenPagina(deelp=''){
  if(!TABS.some(t=>t[0]==deelp))deelp='';
  main.className='p-namen';main.innerHTML=`<div class="smal"><h1>${TABS.find(t=>t[0]==deelp)[1]}</h1><nav class="wissel" aria-label="Lijsten">${TABS.map(([k,t,kort])=>`<a href="#/namen${k&&'/'+k}"${k==deelp?' aria-current="page"':''}${kort?`><span class="breed-t">${t}</span><span class="kort-t">${kort}</span>`:'>'+t}</a>`).join('')}</nav><p class="in"></p><div class="werk"></div><ul class="lijst vlak"></ul></div>`;
  const l=$('.lijst'),w=$('.werk'),inl=t=>{$('.in').textContent=t};
  const rij=(i,m)=>`<li style="--tak:${kleur(i)}">${m||''}<a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> <span>${esc(jaren(i,1))}</span></li>`;
  if(deelp=='generaties'){
    const G_=[];for(const i of FAM)(G_[N[i][G]]??=[]).push(i);
    inl('Elke generatie telt dubbel zoveel plaatsen als de vorige: 2 ouders, 4 grootouders, 8 overgrootouders. De balk toont hoeveel ervan bekend zijn. Het nummer is dat van de kwartierstaat: een vader heeft het dubbele nummer van zijn kind, een moeder één meer.');
    w.innerHTML='<button class="knop" data-druk>Druk de hele kwartierstaat af</button>';l.classList.add('gen');
    l.innerHTML=G_.map((p,g)=>{const v=2**(g-1),q=p.length/v*100,j=p.map(i=>N[i][J]);p.sort((a,b)=>N[a][ID]-N[b][ID]);return `<li><details${g<5?' open':''}><summary><b>${g}</b><span>${trapNaam(g)}, ${Math.min(...j)==Math.max(...j)?'':'± '+Math.min(...j)+(Math.max(...j)>Math.min(...j)?' tot '+Math.max(...j):'')}</span><span class="meter" aria-hidden="true"><i style="width:${q}%"></i></span><span>${dui(p.length)} van ${dui(v)}</span></summary><ul>${p.map(i=>rij(i,`<small>${dui(N[i][ID])}</small> `)).join('')}</ul></details></li>`.replace(', </span>','</span>')}).join('');openen(history.state?.open);return}
  const h=history.state||{};let o=+h.o||0,soort=WERKLIJST[h.s]?h.s:'geen';const zoek=deelp=='zoek',vorige=()=>{if(h.f)f.value=h.f;if(zoek)$('select',w).value=soort;t();openen(h.open)};
  w.innerHTML=`<input type="search" placeholder="Filter" aria-label="Filter">${zoek?`<select aria-label="Werklijst">${Object.entries(WERKLIJST).map(([k,[t]])=>`<option value="${k}">${t}</option>`).join('')}</select>`:''}<div class="wissel" role="group" aria-label="Volgorde"><button data-o="0" aria-pressed="${!o}">${zoek?'Dichtst bij nu':'Meeste mensen'}</button><button data-o="1" aria-pressed="${!!o}">Alfabet</button></div>`;
  const f=$('input',w);let t;
  if(!zoek){
    const veld_=deelp?V:NM,g=new Map;for(const i of FAM){const n=deelp?N[i][V].split(' ')[0]:N[i][NM];if(!n||n[0]=='(')continue;g.set(n,(g.get(n)||[]).concat(i))}const A=[...g];
    if(deelp){const m=A.filter(([,p])=>!vrouw(p[0])).sort((a,b)=>b[1].length-a[1].length),v=A.filter(([,p])=>vrouw(p[0])).sort((a,b)=>b[1].length-a[1].length);inl(`${A.length} verschillende eerste voornamen. Bij de mannen kwam ${m[0][0]} het meest voor, dan ${m[1][0]} en ${m[2][0]}, bij de vrouwen ${v[0][0]}, ${v[1][0]} en ${v[2][0]}. De namen staan zoals in de akten, dus vaak in het Latijn: Judocus is Joos, Egidius is Gillis.`)}
    else inl(`${A.length} verschillende familienamen bij ${dui(FAM.length)} mensen, zonder de adel. Open een naam om te zien wie erbij hoort.`);
    t=()=>{const z=plat(f.value),r=A.filter(([n])=>plat(n).includes(z)).sort((a,b)=>o?a[0].localeCompare(b[0],'nl'):b[1].length-a[1].length||a[0].localeCompare(b[0],'nl'));l.innerHTML=r.map(([n,p])=>{const a=Math.min(...p.map(i=>N[i][J])),b=Math.max(...p.map(i=>N[i][J])),pl=[...new Set(p.map(i=>N[i][GP].split(' of ')[0]).filter(Boolean))].slice(0,3);return `<li><details><summary><b>${esc(n)}</b><span>${p.length}</span><span>${a==b?a:a+' tot '+b}${pl.length?', '+esc(pl.join(', ')):''}</span></summary><ul>${p.sort((a,b)=>N[b][J]-N[a][J]).map(i=>rij(i)).join('')}</ul></details></li>`}).join('')||'<li class="vraag">Geen naam gevonden.</li>'}}
  else{
    const waar=i=>N[i][J]>=1796?'geboorteakte, huwelijksakte of overlijdensakte in de burgerlijke stand':N[i][J]>=1610?'doop of huwelijk in de parochieregisters':'wezenregisters, staten van goed en poortersboeken';
    t=()=>{const [,test,zin]=WERKLIJST[soort],A=FAM.filter(test).sort((a,b)=>N[a][G]-N[b][G]||N[b][J]-N[a][J]),z=plat(f.value),r=A.filter(i=>plat(naam(i)+' '+N[i][GP]+' '+N[i][GB]).includes(z));inl(zin(A.length));if(o)r.sort((a,b)=>N[a][NM].localeCompare(N[b][NM],'nl'));const max=z?200:60;l.innerHTML=r.slice(0,max).map(i=>{const pt=partner(i)?.p;return `<li class="vraag" style="--tak:${kleur(i)}"><p><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> <span>${esc(jaren(i,1)||'geen data bekend')}${pt!=null?', partner van '+esc(naam(pt)):''}</span></p><p class="kln">${soort=='mogelijk'&&N[i][NOTA]?esc(N[i][NOTA])+'.':`Zoeken in: ${i==2?'trouwboekje, bidprentje, huwelijksakte van haar en Aimé Caerels':waar(i)}.`}</p><button class="tekst" data-vraag="${i}">Vraag het rond</button></li>`}).join('')+(r.length>max?`<li class="vraag kln">En nog ${r.length-max} anderen. Typ een naam, plaats of jaar om te filteren.</li>`:'')||'<li class="vraag">Niets gevonden.</li>'};
    $('select',w).onchange=e=>{soort=e.target.value;t()}}
  f.oninput=t;$('.wissel',w).onclick=()=>{o=1-o;$$('[data-o]').forEach(q=>q.setAttribute('aria-pressed',+q.dataset.o==o));glijd(w);t()};vorige()}
// een kant-en-klare vraag om naar familie te sturen
function vraag(i){const pt=partner(i)?.p,url=location.origin+location.pathname+'#/boom/'+N[i][ID],wie=naam(i)+(jaren(i,1)?' ('+jaren(i,1)+')':'')+(pt!=null?', partner van '+naam(pt):''),tx=(ouders(i).length?`Weet jij meer over ${wie}?`:`Weet jij wie de ouders waren van ${wie}?`)+` We zoeken dit voor de stamboom van Roger Caerels: ${url}`;
  verstuur({text:tx},tx,'Vraag gekopieerd, klaar om te plakken')}

/* ---------- Eenvoudige versie ----------
   Grote letters en volle zinnen, één persoon per blad. Voor iemand die de familie goed kent: het hele gezin,
   twee generaties ouders, de tijd waarin iemand leefde, en hoe Roger het zelf opschreef. */
let letter=+lees('letter',1);
const zetLetter=()=>{main.style.setProperty('--sz',letter);const [a,b]=$$('.letters button');a.disabled=letter<=.85;b.disabled=letter>=1.45};
// het gezin waaruit iemand komt: iedereen die gevonden is, of anders enkel wie in de boom staat
const gezin=k=>GEZ[k]?.length?GEZ[k].map(([v,d,,lijn])=>({v:v=='Sn'?'kind zonder voornaam':v,d,i:lijn?k:-1})):[{v:N[k][TK]==ADEL?naam(k):N[k][V],d:N[k][GB],i:k}];
function simpelPagina(i,vorige){
  const p=N[i],o=ouders(i),pt=partner(i),l=leeftijd(i),nuj=new Date().getFullYear(),k=p[K],g=p[G]-1,Z_=[],pk=plaats(i),ad=p[TK]==ADEL,wie=!i?'Roger Caerels':naam(i),voor=ad?naam(i):p[V].split(' ')[0];
  const lk=(q,t)=>`<a href="#/simpel/${N[q][ID]}">${esc(t||naam(q))}</a>`,blok=(kop,h)=>h?`<section class="s-blok"><h2>${kop}</h2>${h}</section>`:'';
  if(i){Z_.push(g<5?`${esc(voor)} is de ${band(i)} van Roger.`:`${esc(voor)} is een voor${vrouw(i)?'moeder':'vader'} van Roger, ${g} generaties terug.`);
    if(p[GB])Z_.push(`${Hij(i)} werd geboren ${esc(opDatum(p[GB]))}${p[GP]?' in '+esc(p[GP].split(' of ')[0]):''}, ${ongeveer(p[GB])?'ongeveer ':''}${dui(nuj-jaar(p[GB]))} jaar geleden.`);
    if(pt?.p!=null)Z_.push(`${Hij(i)} ${pt.h?'trouwde':'had een gezin'} met ${lk(pt.p)}${pt.h?.[0]?' '+esc(opDatum(pt.h[0])):''}${pt.h?.[1]?' in '+esc(pt.h[1]):''}.`);
    if(p[OV])Z_.push(`${Hij(i)} stierf ${esc(opDatum(p[OV]))}${p[OP]?' in '+esc(p[OP].split(' of ')[0]):''}${l?` en werd ${l[1]?'':'ongeveer '}${l[0]} jaar`:''}.`);
    const n=AANTAL(i);if(n)Z_.push(`Achter ${vrouw(i)?'haar':'hem'} ${n==1?'zit nog één voorouder':`zitten nog ${dui(n)} voorouders`}.`)}
  else Z_.push(`Roger zocht jarenlang zijn voorouders op. Zijn stamboom telt nu ${dui(N.length-1)} voorouders, verdeeld over ${GENS} generaties.`,'Kies zijn vader of zijn moeder om terug te gaan in de tijd, of begin bij een van de families hieronder.');
  const kind=(q,wijs)=>q.map(x=>`<li${x.i==wijs?' class="hier"':''}>${x.i>=0&&x.i!=i?lk(x.i,N[x.i][TK]==ADEL?'':N[x.i][V]):esc(x.v)} <span>${x.d?esc(/^\d/.test(x.d)?jaar(x.d):datum(x.d)):''}</span></li>`).join('');
  const kinderen=i?gezin(k):[],broers=i?gezin(i).filter(x=>x.i<0):[],bel=beleefde(i).filter(b=>b[2]>=4),br=bronnen(i);
  const vak=(q,t)=>q<0?`<div class="s-kant"><div class="s-ouder leeg"><span>${t}</span><b>Niet bekend</b></div></div>`:`<div class="s-kant"><a class="s-ouder" href="#/simpel/${N[q][ID]}" style="--tak:${kleur(q)}"><span>${t}</span><b>${esc(naam(q))}</b><span class="jr">${esc(jaren(q,1))}</span></a><p class="s-groot">${vrouw(q)?'Haar':'Zijn'} ouders${ouders(q).length?': '+ouders(q).map(x=>lk(x)).join(' en '):' zijn niet bekend'}.</p></div>`;
  const lijn=pad(i).reverse(),op=vorige==='terug'?'neer':'op',bijz=['128','759','271168'].map(n=>IX.get(n)).concat([...LABEL_VAST.keys()].filter(q=>N[q][TK]==ADEL)).sort((a,b)=>N[b][J]-N[a][J]);
  main.className='p-simpel';main.innerHTML=`<div class="simpel" style="--tak:${kleur(i)}">
   <article class="s-kern"><div class="${op}"><h1>${esc(wie)}</h1>${Z_.map(z=>`<p>${z}</p>`).join('')}</div>
   <div class="s-doe">${k>=0?`<a class="knop" href="#/simpel/${N[k][ID]}">Terug naar ${esc(N[k][TK]==ADEL?naam(k):N[k][V].split(' ')[0])}</a>`:''}<button class="knop" data-zoeken>Zoek een naam</button><a class="knop" href="#/boom/${p[ID]}">Toon in de boom</a></div></article>
   <div class="s-rechts"><div class="s-boom ${op}${o.length?'':' geen'}">${o.length?`<svg class="s-tak" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V16M25 40V16H75V40" vector-effect="non-scaling-stroke"/></svg><div class="s-ouders">${vak(p[F],'Vader')}${vak(p[M],'Moeder')}</div>`:`<p>De ouders van ${esc(naam(i))} zijn niet bekend. Hier stopt deze tak.</p><p><a class="knop" href="#/simpel/1">Terug naar Roger</a></p>`}</div>
   ${pk?`<div class="s-kaart">${lokaal(pk,`130 ${Math.min(560,Math.max(100,pk.y-310))} 1040 450`,1)}<a class="dek" href="#/kaart/${encodeURIComponent(pk.n)}" aria-label="${esc(pk.n)} op de kaart"></a></div>`:i?'':`<a class="s-kaart s-sil" href="#/heel">${silhouet()}<p>De hele stamboom in één beeld</p></a>`}</div>
   <div class="s-blokken">${i?blok(kinderen.length>1?`Kinderen <small>${kinderen.length}</small>`:'Kind',`<ul>${kind(kinderen,k)}</ul>`)+blok(broers.length>1?`Broers en zussen <small>${broers.length}</small>`:'Broer of zus',broers.length&&`<ul>${kind(broers,-2)}</ul>`)
     +blok(`${Hij(i)} maakte mee`,bel.length&&`<ul>${bel.map(b=>`<li>${esc(b[1][0].toUpperCase()+b[1].slice(1))}${/\d{4}/.test(b[1])?'':` (${b[0]})`} <span>${b[3]?'':'± '}${b[2]} jaar</span></li>`).join('')}</ul>`)
     +blok('Hoe zeker is dit?',`<p>${zekerheid(i)[1]}</p>${p[NOTA]?`<p>${esc(p[NOTA])}.</p>`:''}${br.length?`<p>Bron: ${br.join(', ')}.</p>`:''}${p[RUW]?`<p>Zo schreef Roger het op: <q>${esc(p[RUW])}</q></p>`:''}`)
    :blok('De acht families',`<ul>${TAKKEN.map(q=>`<li style="--tak:${kleur(q)}">${lk(q)} <span>${jaar(N[q][GB])}</span></li>`).join('')}</ul>`)+blok('Bekende namen',`<ul>${bijz.map(q=>`<li>${lk(q)} <span>${esc(jaren(q))}</span></li>`).join('')}</ul>`)}</div>
   <nav class="s-weg" aria-label="De weg vanaf Roger"><ol>${lijn.map(q=>`<li${q==i?' class="hier"':''} style="--tak:${kleur(q)}"><a href="#/simpel/${N[q][ID]}"${q==i?' aria-current="page"':''}><b>${esc(N[q][TK]==ADEL?naam(q):N[q][V].split(' ')[0])}</b><span>${jaar(N[q][GB])||(q<3?'':'± '+N[q][J])}</span></a></li>`).join('')}</ol></nav></div>`;
  const w=$('.s-weg');w.scrollLeft=w.scrollWidth;zetLetter();onthoud(i);$('[data-zoeken]').onclick=()=>$('#zoekknop').click()}
