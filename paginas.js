// Start, de hele boom, de kaart, de verhalen, de namen en de eenvoudige versie.
let V1=null; // het veld (canvas) van de open pagina
const links_='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>';
const omKnop='<button class="knop klein om" data-om title="Links en rechts wisselen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>Draai om</button>';
const pijl='<svg class="pijl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

const brief='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>';

/* ---------- Start ---------- */
function vandaag(dag=new Date){
  const d=String(dag.getDate()).padStart(2,'0')+'-'+String(dag.getMonth()+1).padStart(2,'0'),r=[];
  for(const i of FAM){const p=N[i];if(vast(p[GB])&&p[GB].startsWith(d))r.push([+jaar(p[GB]),i,'werd '+(DOOP.has(i)?'gedoopt':'geboren')+(p[GP]?' in '+p[GP]:'')]);if(vast(p[OV])&&p[OV].startsWith(d))r.push([+jaar(p[OV]),i,'overleed'+(p[OP]?' in '+p[OP]:'')])}
  for(const [k,h] of Object.entries(HUW))if(vast(h[0]||'')&&h[0].startsWith(d)){const [a,b]=k.split('+').map(Number);r.push([+jaar(h[0]),a,`trouwde met ${naam(b)}`+(h[1]?' in '+h[1]:'')])}
  return r.sort((a,b)=>b[0]-a[0])}
let dagOf=0;
const dagVan=k=>{const n=new Date;n.setDate(n.getDate()+k);return n}, dagNaam=n=>n.getDate()+' '+MND[n.getMonth()];
// een klok die terugloopt
const terugblik='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 5v4.500H9M4.900 9.500A8 8 0 1 1 4 12.500M12 8v4.500l3 2"/></svg>';
// is er van een dag niets bekend, dan gaat het blok meteen naar de eerste waar wel iets van bekend is
function toonDag(stap=1){const leeg=dagOf==0&&!vandaag().length;while(!vandaag(dagVan(dagOf)).length&&Math.abs(dagOf)<400)dagOf+=stap;
  const n=dagVan(dagOf),j=n.getFullYear(),d=dagNaam(n),nu=dagNaam(new Date);
  $('.dag h2 span').textContent='Lang geleden, op '+d;$('.dag [data-dag="0"]').hidden=leeg||!dagOf;
  $('.dagkop p').textContent=leeg?`Vandaag is het ${nu}. Van die dag is in de familie niets bekend, wel van ${d}.`:dagOf?`Dit gebeurde op ${d} in de familie.`:`Vandaag is het ${nu}. Dit gebeurde op die dag in de familie.`;
  $('.dag ul').innerHTML=vandaag(n).map(([y,i,t])=>`<li style="--tak:${kleur(i)}"><b>${y}</b><p><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> ${esc(t)}. <span>${j-y} jaar geleden, ${esc(relatie(i).toLowerCase().replace('roger','Roger'))}</span></p></li>`).join('')}
// de opening (de boom groeit, dan verschijnt de naam) speelt enkel de eerste keer dat je de startpagina ziet
let geopend=false;
function startPagina(){
  const opening=!geopend&&!stil();geopend=true;
  const oud=i=>{const s=[...voorouders(i)],o=s.reduce((a,b)=>N[b][J]<N[a][J]?b:a,i);return [s.length,o]},X=j=>j<1330?Math.max(0,(j-200)/1130*32):32+(j-1330)/570*68;
  main.className='p-start'+(opening?' opent':'');main.innerHTML=`<section class="opening nacht"><canvas role="img" aria-label="De stamboom als takken: Roger ${om?'rechts':'links'}, de oudste voorouders ${om?'links':'rechts'}"></canvas>
  <div class="op-titel"><h1>Caerels</h1><p>De voorouders van Roger Caerels, ${dui(N.length-1)} mensen in ${GENS} generaties.</p></div>
  <div class="op-knop"><a class="knop" href="#/boom/1">Begin bij Roger ${pijl}</a><a class="knop" href="#/simpel/1">Eenvoudige versie</a><button class="knop" data-mail>${brief}Mail de stamboom door</button></div></section>
  <section class="blok"><div class="dag vlak"><div class="dagkop"><div><h2>${terugblik}<span></span></h2><p></p></div><span><button class="knop klein" data-dag="0" hidden>Vandaag</button><button class="knop klein" data-dag="-1">${links_}<span>Vorige dag</span></button><button class="knop klein" data-dag="1"><span>Volgende dag</span>${pijl}</button></span></div><ul aria-live="polite"></ul></div></section>
  <section class="blok fams"><h2>De negen families</h2><p class="in">Vier generaties terug komen aan de kant van Rogers vader acht families samen. De negende, Bosmans, is die van zijn moeder. Elk streepje is een voorouder. Bij Vande Woestyne loopt de boom via Joanna Van Haveskercke verder in de adel en de oudheid.</p>
  <div class="fam vlak"><div class="fam-as" aria-hidden="true"><span>Familie</span><span></span><div>${[500,1000,1400,1500,1600,1700,1800].map(j=>`<i style="left:${X(j)}%">${j}</i>`).join('')}</div><span class="fam-o">Oudste gekende voorouder</span></div>${TAKKEN.map(i=>{const [n,o]=oud(i),a=[i,...voorouders(i)];return `<a href="#/boom/${N[i][ID]}" style="--tak:${kleur(i)}"><b>${esc(N[i][NM])}</b><span class="fam-n">${dui(n)} voorouders</span><svg class="fam-lijn" viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true"><path d="${a.map(q=>`M${(X(N[q][J])*10).toFixed(0)} 4v20`).join('')}M${(X(N[o][J])*10).toFixed(0)} 14H${(X(N[i][J])*10).toFixed(0)}"/></svg><span class="fam-o"><span class="vh">Oudste gekende voorouder: </span>${esc(naam(o))}, ${N[o][GB]?esc(jaren(o)):'± '+N[o][J]}</span></a>`}).join('')}</div></section>
  <section class="blok luiken"><a class="luik" href="#/heel"><span class="beeld">${silhouet()}</span><b>Alles ${pijl}</b><span>De hele boom in één beeld</span></a><a class="luik" href="#/kaart"><span class="beeld zee"><svg ${land('190 90 860 620')}<g class="plaatsen">${stippen()}</g></svg></span><b>Kaart ${pijl}</b><span>Waar ze woonden, met de adel erbij</span></a><a class="luik" href="#/verhalen" style="--tak:var(--t0)"><span class="beeld cijfer">${leeftijd(IX.get('16'))[0]}<small>jaar werd Augustinus Caerels</small></span><b>Verhalen ${pijl}</b><span>${VERHALEN.length} mensen over wie meer bekend is</span></a><a class="luik" href="#/namen/zoek" style="--tak:var(--t1)"><span class="beeld cijfer">${FAM.filter(i=>!ouders(i).length).length}<small>mensen zonder gekende ouders</small></span><b>Nog te vinden ${pijl}</b><span>Misschien weet jij wie ze waren</span></a></section>
  <footer class="maker">De stamboom is het werk van Roger Caerels. Zijn kleinkind, Victor Van Sande, maakte de website.</footer>`;
  V1=veld($('canvas'),{start:true,opening,kies:i=>{tip();/* met een vinger is hier niemand te kiezen: dan gaat de hele boom open */ga(matchMedia('(hover:none)').matches?'#/heel':'#/boom/'+N[i][ID])}});toonDag()}

const stippen=()=>{const t=new Map;for(const i of FAM){const q=plaatsVan(i);if(q)t.set(q[0],[q[1],q[2],(t.get(q[0])?.[2]||0)+1])}return [...t.values()].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="${(6+Math.sqrt(n)*4.6).toFixed(1)}"/>`).join('')};

/* ---------- Alles ---------- */
let heelStand={};
// hoe de hele boom reageert op wat je aanwijst: sleutel, naam, uitleg, icoon
// op een aanraakscherm: de drie gebaren. Dit blijft staan tot je geschoven en ingezoomd hebt, of het zelf sluit; een tik haalt het niet weg
const GEBAAR=[['Duw en schuif','om namen te zien','<circle class="vul" cx="12" cy="12" r="3"/><path d="M7 12H2M5 9l-3 3 3 3M17 12h5M19 9l3 3-3 3"/>'],['Twee vingers','om in te zoomen','<circle class="vul" cx="9" cy="15" r="2.500"/><circle class="vul" cx="15" cy="9" r="2.500"/><path d="M3 15v6h6M21 9V3h-6"/>'],['Tik op een naam','om te openen','<circle class="vul" cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>']];
const uitlegGsm=()=>matchMedia('(hover:none)').matches&&!+lees('gebaren',0)?`  <section class="veeg glas" aria-label="Zo werkt het"><ul>${GEBAAR.map(([a,b,i])=>`<li><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg><b>${a}</b> ${b}</li>`).join('')}</ul><button class="knop klein">Begrepen</button></section>`:'';
const LOEP=[['groot','Groter','Wie je aanwijst wordt groter. De buurt maakt plaats, de rest blijft staan.','<circle class="vul" cx="12" cy="12" r="5"/><circle cx="3.500" cy="12" r="1.500"/><circle cx="20.500" cy="12" r="1.500"/><circle cx="7.500" cy="4.500" r="1.500"/><circle cx="16.500" cy="4.500" r="1.500"/><circle cx="7.500" cy="19.500" r="1.500"/><circle cx="16.500" cy="19.500" r="1.500"/>'],
 ['tak','Hele tak','De tak van wie je aanwijst klapt open, met alle namen.','<path d="M2 12h5M7 12V6h5M7 12v6h5M12 6V3h9M12 6v3h9M12 18v-3h9M12 18v3h9"/>'],
 ['','Niets','De boom blijft zoals hij is.','<path d="M5 12h14"/>']];
// de periodes die je bij Jaren in één klik kiest
const PERIODE=[[200,2000,'Alle jaren'],[200,1400,'Tot 1400'],[1400,1800,'1400 tot 1800'],[1800,2000,'1800 tot nu']];
const jaarTekst=j=>j?j+': ongeveer '+N.filter((p,q)=>p[J]<=j&&eind(q)>=j).length:'alle jaren';
/* De balk boven Jaren: de hele tijdas met erop hoeveel mensen er leefden, en twee jaartallen die je verschuift. Wat ertussen ligt,
   vult de boom eronder. Je kan ook het stuk ertussen verslepen, of naast een jaartal klikken. Geeft de functie terug die de
   balk bijwerkt, ook als je in de boom zelf inzoomt of sleept. */
function jarenBalk(){
  const w=$('.jaren'),lat=$('.lat',w),G=$$('.greep',w),keus=$('.keus',w);let sleep=null,getekend=false;
  const teken=()=>{getekend=true;const n=120,maak=mag=>{const v=[];for(let k=0;k<=n;k++){const j=V1.jaren.jaar(k/n);v.push(N.reduce((t,p,i)=>t+(p[J]<=j&&eind(i)>=j&&mag(p)),0))}return v},[ad,fa]=[p=>p[TK]==ADEL,p=>p[TK]!=ADEL].map(maak),h=v=>100-Math.sqrt(v/Math.max(...ad,...fa))*92;
    $('.lat>svg').innerHTML=[ad,fa].map((v,k)=>`<path class="${k?'fam_':'adel'}" d="M0 100${v.map((q,x)=>`L${(x/n*1000).toFixed(1)} ${h(q).toFixed(1)}`).join('')}L1000 100Z"/>`).join('')};
  const toon=()=>{if(w.hidden||!V1?.jaren)return;main.style.setProperty('--jh',w.offsetHeight+'px');if(!getekend)teken();const jr=V1.jaren.in,B=lat.clientWidth,px=jr.map(j=>V1.jaren.x(j)*B),b=G.map(g=>g.offsetWidth);let [p,q]=[Math.max(0,Math.min(B-b[0]-b[1]-4,px[0]-b[0]/2)),Math.min(B-b[1],px[1]-b[1]/2)];
    // liggen de jaartallen dicht bij elkaar, dan schuiven de knoppen uit elkaar
    if(q<p+b[0]+4){const m=Math.max(b[0]+2,Math.min(B-b[1]-2,(px[0]+px[1])/2));p=m-b[0]-2;q=m+2}
    [p,q].forEach((v,k)=>{const j=jr[k];G[k].style.translate=v+'px 0';$('b',G[k]).textContent=j;G[k].setAttribute('aria-valuenow',j);G[k].setAttribute('aria-valuetext',j==2000?'nu':j)});
    keus.style.left=px[0]+'px';keus.style.width=px[1]-px[0]+'px';
    $$('[data-jaren]').forEach(k=>k.setAttribute('aria-pressed',k.dataset.jaren==jr.join()));$('output',w).textContent=n1(V1.jaren.mensen-(jr[1]>=N[0][J]?1:0),'voorouder','voorouders').replace(/^\d+/,dui)};
  const zet=(k,j,sleept)=>{const jr=V1.jaren.in;j=Math.round(j/10)*10;jr[k]=k?Math.max(jr[0]+50,j):Math.min(jr[1]-50,j);V1.jaren.zet(...jr,sleept)};
  const plek=e=>(e.clientX-lat.getBoundingClientRect().left)/lat.clientWidth;
  lat.onpointerdown=e=>{if(e.button)return;e.preventDefault();stap();const g=e.target.closest('.greep'),x=plek(e),jr=V1.jaren.in.map(V1.jaren.x);let k=g?+g.dataset.g:e.target==keus&&jr[1]-jr[0]<.93?2:Math.abs(x-jr[0])<Math.abs(x-jr[1])?0:1;
    lat.setPointerCapture(e.pointerId);sleep={k,x,van:k<2&&g?jr[k]-x:0};if(k<2){G[k].focus({preventScroll:true});if(!g)zet(k,V1.jaren.jaar(x))}lat.classList.add('sleept')};
  lat.onpointermove=e=>{if(!sleep)return;const x=plek(e);if(sleep.k==2){V1.jaren.schuif(x-sleep.x,1);sleep.x=x}else zet(sleep.k,V1.jaren.jaar(x+sleep.van),1)};
  lat.onpointerup=lat.onpointercancel=()=>{sleep=null;lat.classList.remove('sleept')};
  w.onkeydown=e=>{const g=e.target.closest('.greep');if(!g)return;const k=+g.dataset.g,d={ArrowLeft:-10,ArrowDown:-10,ArrowRight:10,ArrowUp:10,PageDown:-100,PageUp:100,Home:-9999,End:9999}[e.key];if(!d)return;e.preventDefault();stap(1);zet(k,Math.max(200,Math.min(2000,V1.jaren.in[k]+d)))};
  w.onclick=e=>{const b=e.target.closest('[data-jaren]');if(b){stap();V1.jaren.zet(...b.dataset.jaren.split(',').map(Number))}};
  return toon}

/* ---------- Een adres dat niet bestaat ----------
   Dezelfde tekening staat in 404.html, voor een fout adres buiten de site zelf: samen aanpassen */
function misPagina(){main.className='p-mis';main.innerHTML=`<section class="nacht mis"><svg viewBox="0 0 1200 460" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><g style="stroke:var(--t0)"><path d="M300 330C400 330 380 210 500 210H590"/><path d="M590 210C680 210 670 130 770 130H1200M590 210C680 210 670 270 770 270H1200"/></g><path d="M770 130C860 130 850 60 940 60H1200" style="stroke:var(--t1)"/><path d="M930 270C1010 270 1000 205 1080 205H1200" style="stroke:var(--t3)"/><path d="M300 330C400 330 380 400 500 400H640" style="stroke:var(--t9)" stroke-dasharray="9 8"/><circle cx="650" cy="400" r="8" style="stroke:var(--t9)"/><path d="M0 330H300" style="stroke:var(--ink)"/></svg>
  <div><h1>Deze tak stopt hier</h1><p>Deze pagina bestaat niet, of de link is niet volledig.</p><p class="mis-knop"><a class="knop" href="#/">Naar de stamboom</a><a class="knop" href="#/namen">Zoek een naam</a></p></div></section>`}

function heelPagina(id){
  const smal=innerWidth<=760,{tijd}=heelStand,was=id==null?{...heelStand}:{tijd},druk=t=>`aria-pressed="${!!t}"`;main.className='p-heel';
  main.innerHTML=`<h1 class="vh">De hele stamboom</h1><div class="doek"><canvas role="img" aria-label="De hele stamboom. Zoeken vindt elke naam, en de lijst bij Namen toont ze als tekst."></canvas>
   <div class="jaren" role="group" aria-label="Welke jaren je ziet" hidden><div class="jaren-kop"><p>Versleep de jaartallen, of kies:</p><div class="jaren-snel">${PERIODE.map(([a,b,t])=>`<button class="knop klein" data-jaren="${a},${b}">${t}</button>`).join('')}</div><output></output></div>
    <div class="lat"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"></svg><i class="keus"></i>${['Van','Tot'].map((t,k)=>`<button class="greep" role="slider" data-g="${k}" aria-label="${t} het jaar" aria-valuemin="200" aria-valuemax="2000"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-6 6 6 6"/></svg><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l6 6-6 6"/></svg></button>`).join('')}</div></div><button class="strook glas" hidden></button></div>
  <details class="paneel filters"${smal||!+lees('paneel',1)?'':' open'}><summary><span class="als-open">Opties</span><span class="als-open doe">${links_}Verberg</span><span class="als-dicht"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>Toon opties</span></summary>
   <div class="wissel" role="group" aria-label="Ordenen"><button data-h="gen" ${druk(!was.tijd)}>Generaties</button><button data-h="tijd" ${druk(was.tijd)}>Jaren</button></div>
   <p class="richting"><span></span>${omKnop}</p>
   <div class="aanwijs"><p id="aw">Als je iemand aanwijst</p><div class="keuze" role="group" aria-labelledby="aw">${LOEP.map(([k,t,,i])=>`<button data-loep="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${t}</button>`).join('')}</div><p class="kln" role="status"></p></div>
   <ul class="tak-lijst">${TAKKEN.map(i=>`<li><button data-tak="${N[i][TK]}" ${druk(was.tak===N[i][TK])} style="--tak:${kleur(i)}"><i></i>${esc(N[i][NM])}</button></li>`).join('')}<li><button data-tak="${ADEL}" ${druk(was.tak===ADEL)} style="--tak:var(--t${ADEL})"><i></i>Adel en oudheid</button></li></ul>
   <label class="jaarkies"><span>Wie leefde er in <output></output></span><input type="range" min="250" max="1930" step="5" value="${was.jaar||1930}" aria-label="Jaar"></label></details>
  <div class="kaartje glas" aria-live="polite" hidden></div>
  <canvas class="mini glas" hidden aria-hidden="true"></canvas>
${uitlegGsm()}
  <div class="zoomers glas"><button class="ico" data-z="-" aria-label="Uitzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button class="knop klein" data-z="0">Hele boom</button><button class="ico" data-z="+" aria-label="Inzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div>`;
  const kr=$('.kaartje');
  // het kaartje van wie je koos. Het staat naast wie je aanwees, nooit erop, en bij één tak aan de kant van de oudste.
  // Sta je al in zijn tak, dan gaat de knop één vertakking terug: naar de tak van zijn kind
  const kaartje=i=>{main.classList.toggle('kaart-links',i>=0&&V1.focus<0?V1.plaats(i)>.5:V1.s.tijd||om);kr.hidden=i<0;if(i<0)return;const l=leeftijd(i),k=N[i][K],in_=V1.focus==i;kr.style.setProperty('--tak',kleur(i));
    kr.innerHTML=`<button class="ico" data-dicht aria-label="Sluiten"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="band">${esc(relatie(i))}</p><h2>${esc(naam(i))}\u00a0${mv(i)}</h2><p>${[N[i][GB]&&begin(i)+' '+esc(datum(N[i][GB]))+(N[i][GP]?', '+esc(N[i][GP]):''),N[i][OV]&&'† '+esc(datum(N[i][OV]))+(l?`, ${l[1]?'':'ongeveer '}${l[0]}\u00a0jaar`:'')].filter(Boolean).join('<br>')||'Geen data bekend'}</p><p class="kln">${zekerheid(i)[1]}</p><p class="kaart-doe">${in_&&k>0?`<button class="knop" data-inzoom="${k}">${links_}Naar de tak van ${esc(voorNaam(k))}</button>`:in_||!i?`<button class="knop" data-z="0">${links_}Hele boom</button>`:`<button class="knop" data-inzoom="${i}">Zoom in op deze tak</button>`}<a class="knop" href="#/boom/${N[i][ID]}">Open in de boom ${pijl}</a></p>`};
  const gedaan=new Set;
  // op een aanraakscherm: wie je het laatst aanwees. Het kaartje komt pas als je hierop tikt, zodat je rustig kan rondkijken
  const strook=i=>{const b=$('.strook');b.hidden=i<0;if(i>=0){b.dataset.wie=i;b.innerHTML=`<span><b>${esc(naam(i))}</b>${esc(jaren(i,1)||relatie(i))}</span><span>Open ${pijl}</span>`}};
  const kies=i=>{V1.kies(i);kaartje(i)}, inTak=i=>{V1.tak(i);V1.kies(V1.focus);kaartje(V1.focus)};
  const toonJaren=jarenBalk();
  V1=veld($('canvas'),{kies:i=>{if(i!=V1.stand.v)stap();kies(i)},los:strook,stap,gebaar:g=>{gedaan.add(g);if(gedaan.size>1&&$('.veeg')){bewaar('gebaren','1');$('.veeg').remove()}},onder:()=>innerWidth<=760&&innerHeight>480?150:70,boven:()=>$('.jaren').offsetHeight,jaren:()=>toonJaren(),rechts:()=>innerWidth<=760?null:$('.zoomers').getBoundingClientRect().left-$('.doek').getBoundingClientRect().left});V1.mini($('.mini'));const zetVorm=()=>{const t=V1.s.tijd;$('.jaarkies').hidden=t;$('.richting').hidden=t;kaartje(V1.stand.v);$('.richting span').textContent=om?'Roger staat rechts':'Roger staat links'};$('.jaren').hidden=!was.tijd;V1.zet(was);zetVorm();if(was.tijd)toonJaren();heelStand=V1.s;
  const v=V1,herstel=(q,ms)=>{q??={z:0,f:-1,v:-1};v.herstel(q,ms);kaartje(q.v)},oud=history.state?.stand,i=id!=null?IX.get(id):null;
  hier={get stand(){return v.stand},herstel};
  if(oud)herstel(oud,0);else if(i!=null)kies(i);
  // het paneel inklappen: de boom krijgt het hele scherm, en iedereen glijdt naar zijn nieuwe plaats
  $('.filters summary').onclick=e=>{if(innerWidth<=760)return;e.preventDefault();const f=$('.filters'),na=V1.maat(true);f.open=!f.open;bewaar('paneel',f.open?1:0);na()};
  $('.filters .wissel').onclick=()=>{const t=!V1.s.tijd;$$('[data-h]').forEach(q=>q.setAttribute('aria-pressed',(q.dataset.h=='tijd')==t));glijd(main);$('.jaren').hidden=!t;V1.zet({tijd:t});zetVorm();toonJaar();if(t)toonJaren()};
  $('.filters').ontoggle=()=>glijd(main);
  // op een gsm is het paneel een lade: een tik op de boom erboven sluit ze, zonder iemand te kiezen
  $('.doek').addEventListener('pointerdown',e=>{const f=$('.filters');if(innerWidth<=760&&f.open){f.open=false;e.stopPropagation();e.preventDefault()}},true);
  const jr=$('.jaarkies input'),toonJaar=()=>{const t=jaarTekst(V1.s.jaar);vulLijn(jr);$('.jaarkies output').textContent=t;jr.setAttribute('aria-valuetext',t)};toonJaar();
  // zolang je vinger op de boom ligt, wijkt de uitleg: ze ligt over de namen
  for(const t of ['pointerdown','pointerup','pointercancel'])$('.doek canvas').addEventListener(t,()=>$('.doek').classList.toggle('raakt',t=='pointerdown'));
  $('.veeg button')?.addEventListener('click',()=>{bewaar('gebaren','1');$('.veeg').remove()});
  const toonLoep=()=>{const k=V1.s.loep;$$('[data-loep]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.loep==k));$('.aanwijs .kln').textContent=(matchMedia('(hover:none)').matches&&k?'Schuif je vinger over de boom. Ben je ingezoomd, hou hem dan eerst even stil. ':'')+LOEP.find(q=>q[0]==k)[2]};toonLoep();
  jr.oninput=()=>{V1.zet({jaar:+jr.value>=1930?0:+jr.value});toonJaar()};
  main.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('om' in b.dataset)vaag($('.doek canvas'),()=>{draaiOm();v.draai();zetVorm()});else if('loep' in b.dataset){V1.zet({loep:b.dataset.loep});bewaar('loep',b.dataset.loep);toonLoep()}
    else if(b.dataset.tak){const t=+b.dataset.tak,aan=V1.s.tak!=t;V1.zet({tak:aan?t:-1});$$('[data-tak]').forEach(q=>q.setAttribute('aria-pressed',aan&&q==b))}
    else if('wie' in b.dataset){stap();kies(+b.dataset.wie)}else if('dicht' in b.dataset){stap();kies(-1)}else if(b.dataset.inzoom){stap();inTak(+b.dataset.inzoom)}else if(b.dataset.z=='0'){stap();V1.alles();kies(-1)}else if(b.dataset.z){stap(1);V1.zoom(b.dataset.z=='+'?1.7:1/1.7)}}}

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
  const rij=(i,m)=>`<li style="--tak:${kleur(i)}">${m||''}<a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a>${mv(i)} <span>${esc(jaren(i,1))}</span></li>`;
  if(deelp=='generaties'){
    const G_=[];for(const i of FAM)(G_[N[i][G]]??=[]).push(i);
    inl('Elke generatie telt dubbel zoveel plaatsen als de vorige: 2 ouders, 4 grootouders, 8 overgrootouders. De balk toont hoeveel ervan bekend zijn. Het nummer is dat van de kwartierstaat: een vader heeft het dubbele nummer van zijn kind, een moeder één meer.');
    l.classList.add('gen');
    l.innerHTML=G_.map((p,g)=>{const v=2**(g-1),q=p.length/v*100,j=p.map(i=>N[i][J]);p.sort((a,b)=>N[a][ID]-N[b][ID]);return `<li><details${g<5?' open':''}><summary><b>${g}</b><span>${trapNaam(g)}, ${Math.min(...j)==Math.max(...j)?'':'± '+Math.min(...j)+(Math.max(...j)>Math.min(...j)?' tot '+Math.max(...j):'')}</span><span class="meter" aria-hidden="true"><i style="width:${q}%"></i></span><span>${dui(p.length)} van ${dui(v)}</span></summary><ul>${p.map(i=>rij(i,`<small>${dui(N[i][ID])}</small> `)).join('')}</ul></details></li>`.replace(', </span>','</span>')}).join('');openen(history.state?.open);return}
  const h=history.state||{};let o=+h.o||0,soort=WERKLIJST[h.s]?h.s:'geen';const zoek=deelp=='zoek',vorige=()=>{if(h.f)f.value=h.f;if(zoek)$('select',w).value=soort;t();openen(h.open)};
  w.innerHTML=`<input type="search" placeholder="Zoek in deze lijst" aria-label="Zoek in deze lijst">${zoek?`<select aria-label="Werklijst">${Object.entries(WERKLIJST).map(([k,[t]])=>`<option value="${k}">${t}</option>`).join('')}</select>`:''}<div class="wissel" role="group" aria-label="Volgorde"><button data-o="0" aria-pressed="${!o}">${zoek?'Dichtst bij nu':'Meeste mensen'}</button><button data-o="1" aria-pressed="${!!o}">Alfabet</button></div>`;
  const f=$('input',w);let t;
  if(!zoek){
    const veld_=deelp?V:NM,g=new Map;for(const i of FAM){const n=deelp?N[i][V].split(' ')[0]:N[i][NM];if(!n||n[0]=='(')continue;g.set(n,(g.get(n)||[]).concat(i))}const A=[...g];
    // de adel had zelden een familienaam: samen één rij, en wie zoekt, vindt er iedereen op zijn volledige naam
    const adel=['Adel en oudheid',N.map((p,i)=>i).filter(i=>N[i][TK]==ADEL)];
    if(deelp){const m=A.filter(([,p])=>!vrouw(p[0])).sort((a,b)=>b[1].length-a[1].length),v=A.filter(([,p])=>vrouw(p[0])).sort((a,b)=>b[1].length-a[1].length);inl(`${A.length} verschillende eerste voornamen. Bij de mannen kwam ${m[0][0]} het meest voor, dan ${m[1][0]} en ${m[2][0]}, bij de vrouwen ${v[0][0]}, ${v[1][0]} en ${v[2][0]}. De namen staan zoals in de akten, dus vaak in het Latijn: Judocus is Joos, Egidius is Gillis. De adel staat samen in één rij.`)}
    else inl(`${A.length} verschillende familienamen bij ${dui(FAM.length)} mensen. De ${dui(adel[1].length)} mensen uit de adel staan samen in één rij. Open een naam om te zien wie erbij hoort.`);
    t=()=>{const z=plat(f.value).trim(),w_=z.split(/\s+/),heet=([n,p])=>[n,p.filter(i=>w_.every(s=>plat(naam(i)).includes(s)))],vol=q=>q[1].length,kop=i=>plat(naam(i)).startsWith(z);
      let r=A.filter(([n])=>plat(n).includes(z));if(!r.length)r=A.map(heet).filter(vol);
      r=[...r,z?heet(adel):adel].filter(vol);const open=z&&r.reduce((s,q)=>s+vol(q),0)<=40;r.sort((a,b)=>o?a[0].localeCompare(b[0],'nl'):b[1].length-a[1].length||a[0].localeCompare(b[0],'nl'));l.innerHTML=r.map(([n,p])=>{const a=Math.min(...p.map(i=>N[i][J])),b=Math.max(...p.map(i=>N[i][J])),pl=[...new Set(p.map(i=>N[i][GP].split(' of ')[0]).filter(Boolean))].slice(0,3);return `<li><details${open?' open':''}><summary><b>${esc(n)}</b><span>${dui(p.length)}</span><span>${a==b?a:a+' tot '+b}${pl.length?', '+esc(pl.join(', ')):''}</span></summary><ul>${p.sort((a,b)=>(z&&kop(b)-kop(a))||N[b][J]-N[a][J]).map(i=>rij(i)).join('')}</ul></details></li>`}).join('')||'<li class="vraag">Geen naam gevonden.</li>'}}
  else{
    const waar=i=>N[i][J]>=1796?'geboorteakte, huwelijksakte of overlijdensakte in de burgerlijke stand':N[i][J]>=1610?'doop of huwelijk in de parochieregisters':'wezenregisters, staten van goed en poortersboeken';
    t=()=>{const [,test,zin]=WERKLIJST[soort],A=FAM.filter(test).sort((a,b)=>N[a][G]-N[b][G]||N[b][J]-N[a][J]),z=plat(f.value),r=A.filter(i=>plat(naam(i)+' '+N[i][GP]+' '+N[i][GB]).includes(z));inl(zin(A.length));if(o)r.sort((a,b)=>N[a][NM].localeCompare(N[b][NM],'nl'));const max=z?200:60;l.innerHTML=r.slice(0,max).map(i=>{const pt=partner(i)?.p;return `<li class="vraag" style="--tak:${kleur(i)}"><p><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> <span>${esc(jaren(i,1)||'geen data bekend')}${pt!=null?', partner van '+esc(naam(pt)):''}</span></p><p class="kln">${soort=='mogelijk'&&N[i][NOTA]?esc(N[i][NOTA])+'.':`Zoeken in: ${i==2?'trouwboekje, bidprentje, huwelijksakte van haar en Aimé Caerels':waar(i)}.`}</p></li>`}).join('')+(r.length>max?`<li class="vraag kln">En nog ${r.length-max} anderen. Typ een naam, plaats of jaar om te filteren.</li>`:'')||'<li class="vraag">Niets gevonden.</li>'};
    $('select',w).onchange=e=>{soort=e.target.value;t()}}
  f.oninput=t;$('.wissel',w).onclick=()=>{o=1-o;$$('[data-o]').forEach(q=>q.setAttribute('aria-pressed',+q.dataset.o==o));glijd(w);t()};vorige()}

/* ---------- Eenvoudige versie ----------
   Grote letters en volle zinnen, één persoon per blad. Voor iemand die de familie goed kent: het hele gezin,
   twee generaties ouders, de tijd waarin iemand leefde, en hoe Roger het zelf opschreef. */
let letter=+lees('letter',1);
const zetLetter=()=>{main.style.setProperty('--sz',letter);const [a,b]=$$('.letters button');a.disabled=letter<=.85;b.disabled=letter>=1.45};
// het gezin waaruit iemand komt: iedereen die gevonden is, of anders enkel wie in de boom staat
const gezin=k=>GEZ[k]?.length?GEZ[k].map(([v,d,,lijn])=>({v:v=='Sn'?'kind zonder voornaam':v,d,i:lijn?k:-1})):[{v:N[k][TK]==ADEL?naam(k):N[k][V],d:N[k][GB],i:k}];
// bovenaan elk blad de hele boom in het klein: de weg vanaf Roger, wie er nog achter ligt, en de jaren eronder.
// Het bolletje glijdt van waar je net was naar waar je nu bent
const EEUWEN=(()=>{const g=Array.from({length:GENS+1},()=>[]);for(const p of N)g[p[G]].push(p[J]);const m=g.map(r=>r.sort((a,b)=>a-b)[r.length>>1]);
  return [1800,1600,1400,1200,1000,800,600,400].map(j=>{const n=m.findIndex((x,k)=>k>1&&x<=j);return n>0&&[j,2+(GX[n-1]+(GX[n]-GX[n-1])*Math.min(1,(m[n-1]-j)/(m[n-1]-m[n]||1)))*95]}).filter(Boolean)})();
let waarWas=null;
function waarKaart(i){
  const g=N[i][G]-1,r=pad(i),v=voorouders(i),d={},x=SX(i)/2,y=SY(i),[wx,wy]=waarWas||[x,y];waarWas=[x,y];
  if(i)for(const q of v)if(N[q][K]==i||v.has(N[q][K]))d[N[q][TK]]=(d[N[q][TK]]||'')+tak1(N[q][K],q);
  const tak=N[i][TK]==ADEL?'bij de adel en de oudheid':'in de tak van '+esc(N[TAKKEN[N[i][TK]==MOEDER?8:N[i][TK]]][NM]);
  return `<div class="s-waar${i?'':' roger'}"><p>${i?`<b>${g} van de ${GENS-1} generaties terug</b>, ${tak}`:`<b>Hier begint de stamboom.</b> De verste tak gaat ${GENS-1} generaties terug`}</p>
   <a href="#/heel/${N[i][ID]}" aria-label="Roger${i?' '+esc(voorNaam(i)):''}, toon in de hele boom"><svg class="sil" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><use class="gewoon" href="#g-sil"/>${Object.entries(d).map(([t,q])=>`<path class="verder" style="stroke:var(--t${t})" d="${q}"/>`).join('')}<path class="weg" d="${r.slice(0,-1).map((q,n)=>tak1(r[n+1],q)).join('')}"/></svg>
   <span class="w-punt begin" style="--x:${SX(0)/2};--y:${SY(0)}"><b>Roger</b></span> ${i?`<span class="w-punt${x>55?' links':''}${y<30?' onder':''}" style="--x:${x};--y:${y};--wx:${wx};--wy:${wy}"><b>${esc(voorNaam(i))}</b></span>`:''}</a>
   <div class="w-as" aria-hidden="true">${EEUWEN.map(([j,q])=>`<span style="--x:${q}">${j}</span>`).join('')}</div></div>`}
function simpelPagina(i,vorige){
  const p=N[i],o=ouders(i),pt=partner(i),l=leeftijd(i),nuj=new Date().getFullYear(),k=p[K],g=p[G]-1,Z_=[],pk=plaats(i),ad=p[TK]==ADEL,wie=!i?'Roger Caerels':naam(i),voor=ad?naam(i):p[V].split(' ')[0];
  const lk=(q,t)=>`<a href="#/simpel/${N[q][ID]}">${esc(t||naam(q))}</a>`,blok=(kop,h)=>h?`<section class="s-blok"><h2>${kop}</h2>${h}</section>`:'';
  if(i){Z_.push(g<5?`${esc(voor)} is de ${band(i)} van Roger.`:`${esc(voor)} is een voor${vrouw(i)?'moeder':'vader'} van Roger, ${g} generaties terug.`);
    if(p[GB])Z_.push(`${Hij(i)} werd ${DOOP.has(i)?'gedoopt':'geboren'} ${esc(opDatum(p[GB]))}${p[GP]?' in '+esc(p[GP].split(' of ')[0]):''}, ${ongeveer(p[GB])?'ongeveer ':''}${dui(nuj-jaar(p[GB]))} jaar geleden.`);
    if(pt?.p!=null)Z_.push(`${Hij(i)} ${pt.h?'trouwde':'had een gezin'} met ${lk(pt.p)}${pt.h?.[0]?' '+esc(opDatum(pt.h[0])):''}${pt.h?.[1]?' in '+esc(pt.h[1]):''}.`);
    if(p[OV])Z_.push(`${Hij(i)} stierf ${esc(opDatum(p[OV]))}${p[OP]?' in '+esc(p[OP].split(' of ')[0]):''}${l?` en werd ${l[1]?'':'ongeveer '}${l[0]} jaar`:''}.`);
    const n=AANTAL(i);if(n)Z_.push(`Achter ${vrouw(i)?'haar':'hem'} ${n==1?'zit nog één voorouder':`zitten nog ${dui(n)} voorouders`}.`)}
  else Z_.push(`Roger zocht jarenlang zijn voorouders op. Zijn stamboom telt nu ${dui(N.length-1)} voorouders, verdeeld over ${GENS} generaties.`,'Kies zijn vader of zijn moeder om terug te gaan in de tijd, of begin bij een van de families hieronder.');
  const kind=(q,wijs)=>q.map(x=>`<li${x.i==wijs?' class="hier"':''}>${x.i>=0&&x.i!=i?lk(x.i,N[x.i][TK]==ADEL?'':N[x.i][V]):esc(x.v)} <span>${x.d?esc(/^\d/.test(x.d)?jaar(x.d):datum(x.d)):''}</span></li>`).join('');
  const kinderen=i?gezin(k):[],broers=i?gezin(i).filter(x=>x.i<0):[],bel=beleefde(i).filter(b=>b[2]>=4),br=bronnen(i);
  const vak=(q,t)=>q<0?`<div class="s-kant"><div class="s-ouder leeg"><span>${t}</span><b>${o.length?'Niet bekend':'Niet gevonden'}</b></div></div>`:`<div class="s-kant"><a class="s-ouder" href="#/simpel/${N[q][ID]}" style="--tak:${kleur(q)}"><span>${mv(q)}${t}</span><b>${esc(naam(q))}</b><span class="jr">${esc(jaren(q,1))}</span></a><p class="s-groot">${vrouw(q)?'Haar':'Zijn'} ouders${ouders(q).length?': '+ouders(q).map(x=>lk(x)).join(' en '):' zijn niet bekend'}.</p></div>`;
  const lijn=pad(i).reverse(),op=vorige==='terug'?'neer':'op',bijz=['128','759','271168'].map(n=>IX.get(n)).concat([...LABEL_VAST.keys()].filter(q=>N[q][TK]==ADEL)).sort((a,b)=>N[b][J]-N[a][J]);
  main.className='p-simpel';main.innerHTML=`<div class="simpel" style="--tak:${kleur(i)}">${waarKaart(i)}
   <article class="s-kern"><div class="${op}"><h1>${esc(wie)}\u00a0${mv(i)}</h1>${Z_.map(z=>`<p>${z}</p>`).join('')}</div>
   <div class="s-doe">${k>=0?`<a class="knop" href="#/simpel/${N[k][ID]}">${links_}Terug naar ${esc(voorNaam(k))}</a>`:''}<button class="knop" data-zoeken>Zoek een naam</button><a class="knop" href="#/boom/${p[ID]}">Toon in de boom</a>${i?'':`<button class="knop" data-mail>${brief}Mail de stamboom door</button>`}</div></article>
   <div class="s-rechts"><div class="s-boom ${op}${o.length?'':' geen'}"><svg class="s-tak" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V16M25 40V16H75V40" vector-effect="non-scaling-stroke"/></svg><div class="s-ouders">${vak(p[F],'Vader')}${vak(p[M],'Moeder')}</div>${o.length?'':`<p class="s-einde"><b>Hier stopt deze tak.</b> De ouders van ${esc(naam(i))} zijn nog niet gevonden.</p>`}</div>
   ${pk?`<div class="s-kaart">${lokaal(pk,`130 ${Math.min(560,Math.max(100,pk.y-310))} 1040 450`,1)}<a class="dek" href="#/kaart/${encodeURIComponent(pk.n)}" aria-label="${esc(pk.n)} op de kaart"></a></div>`:''}</div>
   <div class="s-blokken">${i?blok(kinderen.length>1?`Kinderen <small>${kinderen.length}</small>`:'Kind',`<ul>${kind(kinderen,k)}</ul>`)+blok(broers.length>1?`Broers en zussen <small>${broers.length}</small>`:'Broer of zus',broers.length&&`<ul>${kind(broers,-2)}</ul>`)
     +blok(`${Hij(i)} maakte mee`,bel.length&&`<ul>${bel.map(b=>`<li>${esc(b[1][0].toUpperCase()+b[1].slice(1))}${/\d{4}/.test(b[1])?'':` (${b[0]})`} <span>${b[3]?'':'± '}${b[2]} jaar</span></li>`).join('')}</ul>`)
     +blok('Hoe zeker is dit?',`<p>${zekerheid(i)[1]}</p>${p[NOTA]?`<p>${esc(p[NOTA])}.</p>`:''}${br.length?`<p>Bron: ${br.join(', ')}.</p>`:''}${p[RUW]?`<p>Bij Roger ook: ${esc(p[RUW].split(' / ').join(', '))}.</p>`:''}`)
    :blok('De negen families',`<ul>${TAKKEN.map(q=>`<li style="--tak:${kleur(q)}">${lk(q)} <span>${jaar(N[q][GB])}</span></li>`).join('')}</ul>`)+blok('Bekende namen',`<ul>${bijz.map(q=>`<li>${lk(q)} <span>${esc(jaren(q))}</span></li>`).join('')}</ul>`)}</div>
   <nav class="s-weg" aria-label="De weg vanaf Roger"><ol>${lijn.map(q=>`<li${q==i?' class="hier"':''} style="--tak:${kleur(q)}"><a href="#/simpel/${N[q][ID]}"${q==i?' aria-current="page"':''}><b>${esc(N[q][TK]==ADEL?naam(q):N[q][V].split(' ')[0])}</b><span>${jaar(N[q][GB])||(q<3?'':'± '+N[q][J])}</span></a></li>`).join('')}</ol></nav></div>`;
  const w=$('.s-weg');w.scrollLeft=w.scrollWidth;zetLetter();onthoud(i);$('[data-zoeken]').onclick=()=>$('#zoekknop').click()}
