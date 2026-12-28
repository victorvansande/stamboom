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
  const oud=i=>{const s=[...voorouders(i)].filter(q=>N[q][TK]!=ADEL),o=s.reduce((a,b)=>N[b][J]<N[a][J]?b:a,i);return [s.length,o]},X=j=>(j-1330)/(1900-1330)*100;
  main.className='p-start';main.innerHTML=`<section class="opening nacht"><canvas role="img" aria-label="De stamboom als takken: Roger links, de oudste voorouders rechts"></canvas>
  <div class="op-titel"><h1>Caerels</h1><p>De voorouders van Roger Caerels, ${FAM.length-1} mensen in ${Math.max(...FAM.map(i=>N[i][G]))} generaties.</p></div>
  <div class="op-knop"><a class="knop" href="#/boom/1">Begin bij Roger ${pijl}</a><a class="knop" href="#/simpel/1">Eenvoudige versie</a></div></section>
  <section class="blok twee"><div class="dag vlak"><div class="dagkop"><h2></h2><span><button class="ico" data-dag="-1" aria-label="Vorige dag"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="ico" data-dag="1" aria-label="Volgende dag"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></span></div><ul aria-live="polite"></ul></div>
  <div class="wie-ben vlak"><h2>Wie ben jij?</h2><p>Kies hoe je met Roger verwant bent. Bij elke voorouder staat dan wat die van jou is.</p><div class="keuze" role="group" aria-label="Wie ben jij?">${['Roger zelf','Kind','Kleinkind','Achterkleinkind'].map((t,n)=>`<button data-kies-kijk="${n}" aria-pressed="${n==kijk}">${t}</button>`).join('')}</div><p class="vb"></p></div></section>
  <section class="blok fams"><h2>De acht families</h2><p class="in">Vijf generaties terug komen acht families samen. Zo ver zijn ze nu uitgezocht.</p>
  <div class="fam vlak"><div class="fam-as" aria-hidden="true">${[1400,1500,1600,1700,1800].map(j=>`<i style="left:${X(j)}%">${j}</i>`).join('')}</div>${TAKKEN.map(i=>{const [n,o]=oud(i),a=[i,...voorouders(i)].filter(q=>N[q][TK]!=ADEL);return `<a href="#/boom/${N[i][ID]}" style="--tak:${kleur(i)}"><b>${esc(N[i][NM])}</b><span class="fam-n">${n} voorouders</span><svg class="fam-lijn" viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true"><path d="${a.map(q=>`M${(X(N[q][J])*10).toFixed(0)} 4v20`).join('')}M${(X(N[o][J])*10).toFixed(0)} 14H${(X(N[i][J])*10).toFixed(0)}"/></svg><span class="fam-o">${esc(naam(o))}, ${N[o][GB]?esc(jaren(o)):'± '+N[o][J]}</span></a>`}).join('')}</div></section>
  <section class="blok luiken"><a class="luik" href="#/heel"><span class="beeld">${silhouet()}</span><b>Alles ${pijl}</b><span>De hele boom in één beeld</span></a><a class="luik" href="#/kaart"><span class="beeld zee"><svg ${land('190 90 860 620')}<g class="plaatsen">${stippen()}</g></svg></span><b>Kaart ${pijl}</b><span>Waar ze woonden, van 1500 tot 1900</span></a><a class="luik" href="#/verhalen" style="--tak:var(--t0)"><span class="beeld cijfer">${leeftijd(IX.get('16'))[0]}<small>jaar werd Augustinus Caerels</small></span><b>Verhalen ${pijl}</b><span>${VERHALEN.length} mensen over wie meer bekend is</span></a><a class="luik" href="#/namen/zoek" style="--tak:var(--t1)"><span class="beeld cijfer">${FAM.filter(i=>!ouders(i).length).length}<small>mensen zonder gekende ouders</small></span><b>Nog te vinden ${pijl}</b><span>Misschien weet jij wie ze waren</span></a></section>`;
  V1=veld($('canvas'),{start:true,kies:i=>{tip();ga('#/boom/'+N[i][ID])}});toonDag();vb()}
const vb=()=>{const e=$('.vb');if(e){const i=IX.get('16');e.innerHTML=`<b>${esc(naam(i))}</b> (${esc(jaren(i))}) is ${kijk?'jouw':'zijn'} ${esc(band(i))}.`;$$('[data-kies-kijk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kiesKijk==kijk))}};

const stippen=()=>{const t=new Map;for(const i of FAM){const q=PL[N[i][GP]];if(q)t.set(q[0],[q[1],q[2],(t.get(q[0])?.[2]||0)+1])}return [...t.values()].map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="${(6+Math.sqrt(n)*4.6).toFixed(1)}"/>`).join('')};

/* ---------- Alles ---------- */
let heelStand={};
const jaarTekst=(j,s)=>j?j+': ongeveer '+(s.adel?N.map((p,q)=>q):FAM).filter(q=>N[q][J]<=j&&eind(q)>=j).length:'alle jaren';
function heelPagina(id){
  const smal=innerWidth<=760,{tijd,adel}=heelStand,was=id==null?{...heelStand}:{tijd,adel},druk=t=>`aria-pressed="${!!t}"`;main.className='p-heel';
  main.innerHTML=`<h1 class="vh">De hele stamboom</h1><div class="doek"><canvas role="img" aria-label="De hele stamboom. Zoeken vindt elke naam, en de lijst bij Namen toont ze als tekst."></canvas></div>
  <details class="paneel filters"${smal?'':' open'}><summary>Tonen</summary>
   <div class="wissel" role="group" aria-label="Ordenen"><button data-h="gen" ${druk(!was.tijd)}>Generaties</button><button data-h="tijd" ${druk(was.tijd)}>Jaren</button></div>
   <ul class="tak-lijst">${TAKKEN.map((i,t)=>`<li><button data-tak="${t}" ${druk(was.tak===t)} style="--tak:var(--t${t})"><i></i>${esc(N[i][NM])}</button></li>`).join('')}</ul>
   <label class="aanuit"><input type="checkbox" data-zeker${was.zeker?' checked':''}><span>Enkel wat bevestigd is</span></label>
   <label class="aanuit"><input type="checkbox" data-adel${was.adel?' checked':''}><span>Adel en oudheid erbij</span></label>
   <label class="jaarkies"><span>Wie leefde er in <output></output></span><input type="range" min="1350" max="1930" step="5" value="${was.jaar||1930}" aria-label="Jaar"></label></details>
  <div class="kaartje glas" aria-live="polite" hidden></div>
  <canvas class="mini glas" hidden aria-hidden="true"></canvas>
  <div class="zoomers glas"><button class="ico" data-z="-" aria-label="Uitzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button class="knop klein" data-z="0">Alles</button><button class="ico" data-z="+" aria-label="Inzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div>`;
  const kr=$('.kaartje'),kies=(i,vl)=>{V1.kies(i,vl);kr.hidden=i<0;if(i>=0){const l=leeftijd(i);kr.style.setProperty('--tak',kleur(i));kr.innerHTML=`<button class="ico" data-dicht aria-label="Sluiten"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p class="band">${esc(relatie(i))}</p><h2>${esc(naam(i))}</h2><p>${[N[i][GB]&&'geboren '+esc(datum(N[i][GB]))+(N[i][GP]?' in '+esc(N[i][GP]):''),N[i][OV]&&'overleden '+esc(datum(N[i][OV])),l&&(l[1]?'':'ongeveer ')+l[0]+' jaar'].filter(Boolean).join(', ')||'Geen data bekend'}</p><p class="kln">${ZEKER[zeker(i)][1]}</p><p><a class="knop" href="#/boom/${N[i][ID]}">Open in de boom ${pijl}</a></p>`}};
  V1=veld($('canvas'),{kies,onder:()=>innerWidth<=760?150:70});V1.mini($('.mini'));V1.zet(was);heelStand=V1.s;
  const i=id!=null?IX.get(id):null;if(i!=null){if(N[i][TK]==ADEL){V1.zet({adel:true});$('[data-adel]').checked=true}const v=V1;setTimeout(()=>V1==v&&kies(i,true),250)}
  $('.filters .wissel').onclick=()=>{const t=!V1.s.tijd;$$('[data-h]').forEach(q=>q.setAttribute('aria-pressed',(q.dataset.h=='tijd')==t));glijd(main);V1.zet({tijd:t})};
  $('.filters').ontoggle=()=>glijd(main);
  const jr=$('.jaarkies input'),toonJaar=()=>{const t=jaarTekst(V1.s.jaar,V1.s);vulLijn(jr);$('.jaarkies output').textContent=t;jr.setAttribute('aria-valuetext',t)};toonJaar();
  $('[data-adel]').onchange=e=>{V1.zet({adel:e.target.checked});V1.kies(-1);kr.hidden=true;toonJaar();if(e.target.checked)meld(dui(N.length)+' mensen, tot in de oudheid')};
  $('[data-zeker]').onchange=e=>V1.zet({zeker:e.target.checked});
  jr.oninput=()=>{V1.zet({jaar:+jr.value>=1930?0:+jr.value});toonJaar()};
  main.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tak){const t=+b.dataset.tak,aan=V1.s.tak!=t;V1.zet({tak:aan?t:-1});$$('[data-tak]').forEach(q=>q.setAttribute('aria-pressed',aan&&q==b))}
    else if('dicht' in b.dataset)kies(-1);else if(b.dataset.z)b.dataset.z=='0'?V1.alles():V1.zoom(b.dataset.z=='+'?1.7:1/1.7)}}

/* ---------- Kaart ---------- */
let kaartT=0;
const blijvers=()=>{const d=FAM.filter(i=>i).map(i=>km(N[i][GP],N[N[i][K]][GP])).filter(x=>x!=null);return `Ver trokken ze doorgaans niet: van ${d.length} mensen is de geboorteplaats bekend, en ook die van hun kind. Bij ${d.filter(x=>x<.5).length} is dat dezelfde.`};
function kaartPagina(naarPl){
  main.className='p-kaart';const van=1500,tot=1875,st=25;
  main.innerHTML=`<div class="kaartvak"><svg viewBox="140 60 1000 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Kaart van West-Vlaanderen, met een cirkel per geboorteplaats"><use class="buur" href="#g-buur"/><use class="land" href="#g-be"/><text class="zeenaam" x="210" y="150">Noordzee</text>${steden(Object.values(PL),60)}<g class="reis"></g><g class="plaatsen"></g><g class="namen" aria-hidden="true"></g></svg></div>
  <section class="kaartzij"><h1>Waar ze woonden</h1><p class="in">Elke cirkel is een plaats waar voorouders geboren zijn. Een lijn verbindt de geboorteplaats van een ouder met die van het kind. ${blijvers()}</p>
  <div class="tijdvak"><button class="ico" data-speel aria-label="Speel af"><svg viewBox="0 0 24 24"><path class="speel" d="M8 5l11 7-11 7Z"/><path class="pauze" d="M8 5v14M16 5v14"/></svg></button><input type="range" min="${van-st}" max="${tot}" step="${st}" value="${van-st}" aria-label="Periode"><output></output></div><h2 class="pl-kop"></h2><ul class="pl-lijst"></ul></section>`;
  let gekozen=Object.values(PL).some(q=>q[0]==naarPl)?naarPl:'';const rij=FAM.filter(i=>PL[N[i][GP]]),plek=i=>PL[N[i][GP]],r=$('.tijdvak input'),NSV='http://www.w3.org/2000/svg',cir=new Map;
  for(const i of rij){const [n,x,y]=plek(i);if(!cir.has(n)){const c=document.createElementNS(NSV,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',0);c.dataset.n=n;$('.plaatsen').append(c);cir.set(n,c)}}
  const toonK=()=>{vulLijn(r);const sv=$('.kaartvak svg'),fs=Math.max(21,12.5/Math.max(sv.clientWidth/1000,sv.clientHeight/900));sv.style.setProperty('--fs',fs.toFixed(1)+'px');const j=+r.value,alles=j<van,in_=i=>alles||(N[i][J]>=j&&N[i][J]<j+50),t=new Map,rs=new Map;
    for(const i of rij)if(in_(i)){const [n]=plek(i);t.set(n,(t.get(n)||[]).concat(i));const k=N[i][K];if(k>=0&&plek(k)&&plek(k)[0]!=n){const q=n+'>'+plek(k)[0];rs.set(q,(rs.get(q)||0)+1)}}
    const vk=alles?'alle jaren':`${j} tot ${j+50}`;$('.tijdvak output').textContent=vk;r.setAttribute('aria-valuetext',vk);
    for(const [n,c] of cir){const a=t.get(n)?.length||0;c.style.r=a?5+Math.sqrt(a)*4.6+'px':'0px';c.classList.toggle('aan',n==gekozen)}
    const P=n=>{const c=cir.get(n);return [+c.getAttribute('cx'),+c.getAttribute('cy')]};
    $('.reis').innerHTML=[...rs].map(([k,a])=>{const [p,q]=k.split('>').map(P),dx=q[0]-p[0],dy=q[1]-p[1];return `<path d="M${p}Q${(p[0]+q[0])/2-dy*.16} ${(p[1]+q[1])/2+dx*.16} ${q}" style="stroke-width:${.8+a*.55}" class="${gekozen&&!k.split('>').includes(gekozen)?'weg':''}"/>`}).join('');
    const vak=[],half=sv.clientWidth/2/Math.max(sv.clientWidth/1000,sv.clientHeight/900);$('.namen').innerHTML=[...t].sort((a,b)=>(b[0]==gekozen)-(a[0]==gekozen)||b[1].length-a[1].length).map(([n,l])=>{const [x,y]=P(n),R=5+Math.sqrt(l.length)*4.6,w=n.length*fs*.55,b=[x-w/2,y-R-fs-6,x+w/2,y-R-4];if(b[0]<640-half||b[2]>640+half||vak.some(v=>b[0]<v[2]&&b[2]>v[0]&&b[1]<v[3]&&b[3]>v[1]))return '';vak.push(b);return `<text x="${x}" y="${y-R-8}">${n}</text>`}).join('');
    const l=gekozen?(t.get(gekozen)||[]).sort((a,b)=>N[b][J]-N[a][J]):null;
    $('.pl-kop').innerHTML=l?`${gekozen} <button class="tekst" data-n="">alle plaatsen</button>`:'Plaatsen';
    $('.pl-lijst').innerHTML=l?l.map(i=>`<li style="--tak:${kleur(i)}"><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> <span>${esc(jaren(i))}</span></li>`).join('')||'<li>Niemand in deze periode.</li>':[...t].sort((a,b)=>b[1].length-a[1].length).map(([n,q])=>`<li><button class="tekst" data-n="${n}">${n}</button> <span>${q.length}</span></li>`).join('')};
  r.oninput=()=>toonK();const stop=()=>{clearInterval(kaartT);kaartT=0;$('[data-speel]')?.classList.remove('loopt');$('[data-speel]')?.setAttribute('aria-label','Speel af')};
  main.onclick=e=>{const n=e.target.closest('[data-n]');if(n){gekozen=n.dataset.n==gekozen?'':n.dataset.n;toonK();if(n.matches('button'))$('.pl-kop button,.pl-lijst button')?.focus();return}const s=e.target.closest('[data-speel]');if(s){if(kaartT)return stop();s.classList.add('loopt');s.setAttribute('aria-label','Pauzeer');if(+r.value>=tot||+r.value<van)r.value=van;toonK();kaartT=setInterval(()=>{if(!r.isConnected||+r.value>=tot)return stop();r.value=+r.value+st;toonK()},1100)}};toonK()}

/* ---------- Namen, generaties en wat nog ontbreekt ---------- */
const TABS=[['','Familienamen','Familie'],['voornamen','Voornamen'],['generaties','Generaties'],['zoek','Nog te vinden','Te vinden']];
const WERKLIJST={geen:['Ouders onbekend',i=>!ouders(i).length,n=>`Bij ${n} mensen stopt de tak, omdat hun ouders nog niet gevonden zijn. Wie iets weet, of een oud trouwboekje of bidprentje heeft liggen, kan hier een tak langer maken.`],
 roger:['Enkel bij Roger',i=>zeker(i)=='D',n=>`Van ${n} mensen staan de ouders enkel in het bestand van Roger. Dat maakt ze niet fout, maar een akte of een tweede stamboom zou ze bevestigen.`],
 mogelijk:['Waarschijnlijk',i=>zeker(i)=='C',n=>`Bij ${n} mensen zijn de ouders waarschijnlijk, maar niet bewezen. Bij elk van hen staat in de boom wat er ontbreekt.`],
 data:['Zonder jaartallen',i=>i>2&&!N[i][GB]&&!N[i][OV],n=>`Van ${n} mensen is geen enkel jaartal bekend. Hun plaats op de tijdlijn is een schatting.`]};
const trapNaam=g=>{const n=g-1+kijk;return !n?'Roger zelf':n==0?'':['','Ouders','Grootouders','Overgrootouders','Betovergrootouders'][n]||`${n} generaties terug`};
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
   Volle zinnen, grote letters, telkens twee keuzes. "Vertel verder" gaat vanzelf naar de volgende voorouder. */
let vertel=0,letter=+lees('letter',1);
const stem=()=>{const s=window.speechSynthesis?.getVoices()||[];return s.find(q=>q.lang=='nl-BE')||s.find(q=>q.lang.startsWith('nl'))};
function zeg(t,klaar){const s=window.speechSynthesis,v=stem();if(!s||!v)return false;s.cancel();const u=new SpeechSynthesisUtterance(t.replace(/±/g,'ongeveer'));u.lang=v.lang;u.voice=v;u.rate=.88;u.onend=u.onerror=e=>e.error!='canceled'&&e.error!='interrupted'&&klaar?.();s.speak(u);return true}
const zetLetter=()=>{main.style.setProperty('--sz',letter);const [a,b]=$$('.letters button');a.disabled=letter<=.85;b.disabled=letter>=1.45};
function simpelPagina(i,vorige){
  const p=N[i],o=ouders(i),pt=partner(i),l=leeftijd(i),bel=beleefde(i).filter(b=>b[2]>=5),nuj=new Date().getFullYear(),k=p[K],g=p[G]-1,Z_=[],pk=plaats(i);
  const wie=!i?'Roger Caerels':naam(i),ik=band(i);
  if(i){Z_.push(kijk?`Dit is jouw ${ik}.`:g<5?`Dit is de ${ik} van Roger.`:`Dit is een voor${vrouw(i)?'moeder':'vader'} van Roger, ${g} generaties terug.`);
    if(p[GB])Z_.push(`${Hij(i)} werd geboren ${opDatum(p[GB])}${p[GP]?' in '+p[GP].split(' of ')[0]:''}. Dat is ${ongeveer(p[GB])?'ongeveer ':''}${nuj-jaar(p[GB])} jaar geleden.`);
    if(pt?.p!=null)Z_.push(`${Hij(i)} ${pt.h?'trouwde':'had een gezin'} met ${naam(pt.p)}${pt.h?.[0]?' '+opDatum(pt.h[0]):''}.`);
    const bz=(GEZ[i]||[]).filter(b=>!b[3]).length;if(bz)Z_.push(`${Hij(i)} had minstens ${n1(bz,'broer of zus','broers en zussen')}.`);
    const b=bel.sort((a,b)=>(b[0]==1830)-(a[0]==1830)||(b[0]>=1789)-(a[0]>=1789)||a[2]-b[2])[0];if(b)Z_.push(`${Hij(i)} was ${b[3]?'':'ongeveer '}${b[2]} jaar bij ${b[1]}${/\d{4}/.test(b[1])?'':' ('+b[0]+')'}.`);
    if(p[OV])Z_.push(`${Hij(i)} stierf ${opDatum(p[OV])}${l?` en werd ${l[1]?'':'ongeveer '}${l[0]} jaar`:''}.`)}
  else Z_.push('Roger zocht jarenlang zijn voorouders op. Hier begint zijn stamboom.','Kies zijn vader of zijn moeder om terug te gaan in de tijd.');
  const vak=(q,t)=>`<a class="s-ouder" data-q="${q}" href="#/simpel/${N[q][ID]}" style="--tak:${kleur(q)}"><span>${t}</span><b>${esc(naam(q))}</b><span class="jr">${N[q][GB]?'geboren '+esc(/^\d/.test(N[q][GB])?'in '+jaar(N[q][GB]):datum(N[q][GB])):''}</span></a>`;
  const lijn=pad(i).reverse(),op=vorige==='terug'?'neer':'op',heel_=[wie+'.',...Z_].join(' ');
  main.className='p-simpel';main.innerHTML=`<div class="simpel" style="--tak:${kleur(i)}">
   <article class="s-kern"><div class="${op}"><h1>${esc(wie)}</h1>${Z_.map(z=>`<p>${esc(z)}</p>`).join('')}</div>
   <div class="s-doe">${o.length?`<button class="knop" data-verder>${vertel?'Stop':'Vertel verder'}</button>`:''}${'speechSynthesis' in window?'<button class="knop" data-voor>Lees voor</button>':''}${k>=0?`<a class="knop" href="#/simpel/${N[k][ID]}">Terug naar ${esc(N[k][TK]==ADEL?naam(k):N[k][V].split(' ')[0])}</a>`:''}</div></article>
   <div class="s-rechts"><div class="s-boom ${op}${o.length?'':' geen'}">${o.length?`<svg class="s-tak" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V16M25 40V16H75V40" vector-effect="non-scaling-stroke"/></svg><div class="s-ouders">${p[F]>=0?vak(p[F],'Vader'):'<div class="s-ouder leeg"><span>Vader</span><b>Niet bekend</b></div>'}${p[M]>=0?vak(p[M],'Moeder'):'<div class="s-ouder leeg"><span>Moeder</span><b>Niet bekend</b></div>'}</div>`:`<p>De ouders van ${esc(naam(i))} zijn niet bekend. Hier stopt deze tak.</p><p><a class="knop" href="#/simpel/1">Terug naar Roger</a></p>`}</div>
   ${pk?`<div class="s-kaart">${lokaal(pk,`130 ${Math.min(560,Math.max(100,pk.y-310))} 1040 450`,1)}</div>`:i?'':`<a class="s-kaart s-sil" href="#/heel">${silhouet()}<p>${dui(FAM.length-1)} voorouders<span class="vh">, de hele stamboom</span></p></a>`}</div>
   <nav class="s-weg" aria-label="De weg vanaf Roger"><ol>${lijn.map(q=>`<li${q==i?' class="hier"':''} style="--tak:${kleur(q)}"><a href="#/simpel/${N[q][ID]}"${q==i?' aria-current="page"':''}><b>${esc(N[q][TK]==ADEL?naam(q):N[q][V].split(' ')[0])}</b><span>${jaar(N[q][GB])||(q<3?'':'± '+N[q][J])}</span></a></li>`).join('')}</ol></nav></div>`;
  const w=$('.s-weg');w.scrollLeft=w.scrollWidth;zetLetter();onthoud(i);
  const vb_=$('[data-voor]');if(vb_)vb_.onclick=()=>{if(speechSynthesis.speaking){stopVertel();return}if(zeg(heel_,()=>{vb_.textContent='Lees voor'}))vb_.textContent='Stop';else meld('Dit toestel heeft geen Nederlandse stem')};
  const ver=$('[data-verder]');if(ver)ver.onclick=()=>{if(vertel)return stopVertel();vertel=1;volgende(1)};
  if(vertel)o.length?volgende():vertel=0;
  // eerst lezen (of voorlezen), dan vanzelf naar de vader, of naar de moeder als hij niet bekend is
  function volgende(eerst){const q=o.length?(p[F]>=0?p[F]:p[M]):-1;if(q<0)return;ver.textContent='Stop';const c=$(`[data-q="${q}"]`),ms=eerst&&!i?3500:Math.max(7000,2500+heel_.length*58),door=()=>{vertel=setTimeout(()=>{if(vertel&&ver.isConnected)ga('#/simpel/'+N[q][ID])},900)};
    if(zeg(heel_,door)){vertel=1;return}c.style.setProperty('--duur',ms+'ms');c.classList.add('straks');vertel=setTimeout(()=>{if(ver.isConnected)ga('#/simpel/'+N[q][ID])},ms)}}
function stopVertel(){clearTimeout(vertel);vertel=0;window.speechSynthesis?.cancel();$$('.straks').forEach(e=>e.classList.remove('straks'));const v=$('[data-verder]'),b=$('[data-voor]');if(v)v.textContent='Vertel verder';if(b)b.textContent='Lees voor'}
