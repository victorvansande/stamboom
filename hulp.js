// Stamboom Caerels: de velden van personen.js en hulpjes die elke weergave gebruikt.
const [ID,V,NM,GB,GP,OV,OP,J,D,F,M,Z,TK,S,G,K,Y,SRC,NOTA,RUW]=Array(20).keys(), ADEL=8;
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)], main=$('#main');
const esc=s=>String(s??'').replace(/'/g,'’').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const bewaar=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}, lees=(k,a)=>{try{return localStorage.getItem(k)??a}catch{return a}};
// de richting van de boom: gewoon staat Roger links, omgedraaid (om) staan de oudste voorouders links
let om=lees('om','0')=='1';const zetOm=()=>document.documentElement.toggleAttribute('data-om',om);zetOm();
const stil=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const IX=new Map(N.map((p,i)=>[String(p[ID]),i]));
const KIN=N.map(()=>[]); N.forEach((p,i)=>p[K]>=0&&KIN[p[K]].push(i));
const FAM=N.map((p,i)=>i).filter(i=>N[i][TK]!=ADEL);
// alle kinderen die in de boom staan, en langs hoeveel wegen iemand bij Roger uitkomt (kwartierverlies)
const KI=N.map(()=>[]); N.forEach((p,i)=>[p[F],p[M]].forEach(o=>o>=0&&KI[o].push(i)));
const WEG=N.map(()=>0); const wegen=i=>WEG[i]||=i?KI[i].reduce((s,k)=>s+wegen(k),0):1;
// de acht families aan de kant van Rogers vader, en de familie van zijn moeder (tak 9, want 8 is de adel)
const MOEDER=9, TAKKEN=[16,17,18,19,20,21,22,23,3].map(n=>IX.get(String(n)));
const kleur=i=>'var(--t'+N[i][TK]+')';

const naam=i=>(N[i][V]+' '+N[i][NM]).trim();
const kortNaam=i=>N[i][TK]==ADEL?naam(i):(N[i][V].split(' ')[0]+' '+N[i][NM]).trim();
const jaar=s=>{s=String(s);const t=s.match(/^tussen (\d{4}) en (\d{4})$/);return t?String((+t[1]+ +t[2])>>1):(s.match(/\d{3,4}(?!.*\d{3,4})/)||[''])[0]};
// geen exacte datum: ± 1600, na 1678, vóór 1647, tussen 1590 en 1605
const ongeveer=s=>/^(±|tussen|na |v[oó]+r )/.test(s), teken=s=>/^(±|tussen)/.test(s)?'± ':ongeveer(s)?s.split(' ')[0]+' ':'';
const MND=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const vast=s=>/^\d\d-\d\d-\d{4}$/.test(s);
const datum=s=>{s=String(s);const m=s.match(/^(± )?(?:(\d\d)-)?(\d\d)-(\d{4})$/);return m?(m[1]?'rond ':'')+(m[2]?+m[2]+' ':'')+MND[m[3]-1]+' '+m[4]:s.replace(/^± ?/,'rond ').replace(/^voor /,'vóór ')};
const opDatum=s=>vast(s)?'op '+datum(s):/^(\d\d-)?\d{3,4}$/.test(s)?'in '+datum(s):datum(s);
// ° 1834 Wingene  † 1920: de plaats staat bij de geboorte, want daar hoort ze bij; ~ is een doopdatum (gegevens/dopen.txt)
const begin=i=>DOOP.has(i)?'~':'°';
const jaren=(i,pl)=>{const p=N[i],a=jaar(p[GB]),b=jaar(p[OV]),r=teken(p[GB])+a,e=teken(p[OV])+b;return [a&&begin(i)+'\u00a0'+r+(pl&&p[GP]?' '+p[GP].split(' of ')[0]:''),b&&'†\u00a0'+e,!a&&pl&&p[GP]&&'uit '+p[GP].split(' of ')[0]].filter(Boolean).join('\u2002')};
const ouders=i=>[N[i][F],N[i][M]].filter(x=>x>=0);
const pad=i=>{const r=[];for(;i>=0;i=N[i][K])r.push(i);return r};
const voorouders=i=>{const s=new Set,r=[i];while(r.length)for(const p of ouders(r.pop()))if(!s.has(p)){s.add(p);r.push(p)}return s};
const AANTAL=(()=>{const c=[];return i=>c[i]??=voorouders(i).size})();
// S zegt of iemand als vader of moeder in de boom staat, dus over Roger zelf zegt het niets
const vrouw=i=>i>0&&N[i][S]=='m', hij=i=>vrouw(i)?'zij':'hij', Hij=i=>vrouw(i)?'Zij':'Hij', zijn=i=>vrouw(i)?'haar':'zijn';
// het teken voor man of vrouw, naast een naam. Een schermlezer hoort het al in de verwantschap (moeder van Roger)
const mv=i=>`<svg class="mv" viewBox="0 0 20 20" aria-hidden="true"><use href="#g-${vrouw(i)?'v':'m'}"/></svg>`;
const n1=(n,e,m)=>n+' '+(n==1?e:m), dui=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.');

// Wie kijkt er? 0 = Roger zelf, 1 = kind, 2 = kleinkind, 3 = achterkleinkind: elke verwantschap schuift mee op
const band=i=>{const n=N[i][G]-1,w=vrouw(i)?'moeder':'vader',v=['zelf','','groot','overgroot','betovergroot'];return n<5?v[n]+(n?w:''):`voor${w}, ${n} generaties terug`};
const relatie=i=>{const n=N[i][G]-1,b=band(i);if(!i)return 'Hier begint de stamboom';return n<5?b[0].toUpperCase()+b.slice(1)+' van Roger':b[0].toUpperCase()+b.slice(1)};

const partner=i=>{const k=N[i][K];if(k<0)return null;const [f,m]=[N[k][F],N[k][M]],p=f==i?m:f;return {p:p>=0?p:null,h:HUW[f+'+'+m]||null}};
const leeftijd=i=>{const p=N[i];if(!p[D]||!p[GB])return null;const a=p[GB],b=p[OV];
  if(vast(a)&&vast(b)){const [d,m,j]=a.split('-').map(Number),[e,n,k]=b.split('-').map(Number);return [k-j-(n<m||(n==m&&e<d)?1:0),1]}
  const l=p[D]-p[J];return l>=0&&l<110?[l,0]:null};
// zonder sterfdatum schatten we zestig jaar. Rogers lijn loopt gewoon door tot nu
const eind=i=>{if(!i)return new Date().getFullYear();const p=N[i];return p[D]>p[J]&&p[D]<p[J]+110?p[D]:p[J]+60};

// grote gebeurtenissen uit de streek, om een leven te plaatsen
const TOEN=[[1302,'de Guldensporenslag bij Kortrijk'],[1384,'Vlaanderen dat bij Bourgondië kwam'],[1482,'de dood van Maria van Bourgondië, na een val van haar paard bij Wijnendale'],[1500,'de geboorte van keizer Karel in Gent'],[1566,'de Beeldenstorm'],[1585,'de val van Antwerpen'],[1604,'het einde van het beleg van Oostende'],[1648,'de Vrede van Münster'],[1709,'de Grote Winter van 1709'],[1713,'de Vrede van Utrecht, waarna onze streken Oostenrijks werden'],[1789,'de Franse Revolutie'],[1795,'de inlijving van onze streken bij Frankrijk'],[1798,'de Boerenkrijg'],[1815,'de slag bij Waterloo'],[1830,'de onafhankelijkheid van België'],[1838,'de eerste trein naar Brugge'],[1845,'de aardappelziekte en de hongerjaren in Vlaanderen'],[1914,'het begin van de Eerste Wereldoorlog'],[1940,'het begin van de Tweede Wereldoorlog']];
const beleefde=i=>{const p=N[i];if(p[TK]==ADEL||!p[GB])return[];const e=p[D]||p[J]+45,ex=!ongeveer(p[GB]);return TOEN.filter(([j])=>j>=p[J]+1&&j<=e).map(([j,t])=>[j,t,j-p[J],ex])};

const ZEKER={A:['In een akte','De ouders staan in een akte of register.'],B:['Ook in een andere bron','De ouders staan ook in minstens één andere stamboom of op Wikidata.'],C:['Waarschijnlijk','De ouders zijn waarschijnlijk, maar niet bewezen.'],D:['Enkel bij Roger','De ouders komen enkel uit het bestand van Roger.'],'-':['Einde van de tak','De ouders zijn nog niet gevonden.']};
// N[i][Z] heeft twee letters als de vader en de moeder niet even zeker zijn; zeker(i) geeft de zwakste van de twee, los(i,o) kijkt naar één ouder
const zeker=i=>ouders(i).length?[...N[i][Z]].sort().pop():'-', los=(i,o)=>'CD'.includes(N[i][Z][o==N[i][M]?N[i][Z].length-1:0]);
const ZIN={A:'staat in een akte of register',B:'staat ook in minstens één andere stamboom of op Wikidata',C:'is waarschijnlijk, maar niet bewezen',D:'komt enkel uit het bestand van Roger'};
const zekerheid=i=>{const z=zeker(i),[a,b]=N[i][Z];return z!='-'&&b?[a<b?'Vader zekerder dan moeder':'Moeder zekerder dan vader',`De vader ${ZIN[a]}. De moeder ${ZIN[b]}.`]:ZEKER[z]};
const bronnen=i=>N[i][SRC].filter(s=>BR[s]).map(s=>`<a href="${esc(s=='WD'&&WP[i]?'https://www.wikidata.org/wiki/'+WP[i][0]:BR[s][1])}" target="_blank" rel="noopener">${esc(BR[s][0])}</a>`);

const plat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase();
const ga=h=>{location.hash=h};
const voorNaam=i=>N[i][TK]==ADEL?naam(i):N[i][V].split(' ')[0]||naam(i);
const tip=(h,x,y)=>{const t=$('#tip');if(!h){t.hidden=true;return}t.innerHTML=h;t.hidden=false;const r=t.getBoundingClientRect();t.style.translate=Math.max(8,Math.min(innerWidth-r.width-8,x+16))+'px '+(y+r.height+24>innerHeight?y-r.height-14:y+18)+'px'};
const tipPersoon=i=>`<b>${esc(naam(i))} ${mv(i)}</b><span>${esc(jaren(i,1))}</span><span>${esc(relatie(i))}</span>`;

// de boom als silhouet, met de weg naar één persoon erop. De vormen staan één keer in de pagina (<defs>).
// hoe ver elke generatie van Roger staat (0 tot 1): voorbij de familie dichter op elkaar, en breder waar een tak ver opzij springt
const GENS=Math.max(...N.map(p=>p[G])), GX=[0,0];
{const sprong=Array(GENS+1).fill(0);N.forEach((p,i)=>{if(i)sprong[p[G]]=Math.max(sprong[p[G]],Math.abs(p[Y]-N[p[K]][Y]))});
 for(let g=2;g<=GENS;g++)GX[g]=GX[g-1]+(g<=20?1:.55)+(g>13?Math.max(0,sprong[g]-.09)*7:0);for(let g=2,t=GX[GENS];g<=GENS;g++)GX[g]/=t}
// Roger en zijn vader iets dichter bij het midden, dan zijn de eerste stappen niet zo steil
const YB={0:.6,1:.45}, yv=i=>YB[i]??N[i][Y];
const SX=i=>4+GX[N[i][G]]*190, SY=i=>6+yv(i)*88, tak1=(a,b)=>{const m=(SX(a)+SX(b))/2;return `M${SX(a).toFixed(1)} ${SY(a).toFixed(1)}C${m.toFixed(1)} ${SY(a).toFixed(1)} ${m.toFixed(1)} ${SY(b).toFixed(1)} ${SX(b).toFixed(1)} ${SY(b).toFixed(1)}`};
{const p={};for(const i of N.keys())if(i)p[N[i][TK]]=(p[N[i][TK]]||'')+tak1(N[i][K],i);
 document.body.insertAdjacentHTML('afterbegin',`<svg class="defs" aria-hidden="true"><defs><path id="g-m" d="M12.6 7.4 17.5 2.5M12.8 2.5h4.7v4.7M13.5 11.7a5.2 5.2 0 1 1-10.4 0a5.2 5.2 0 1 1 10.4 0"/><path id="g-v" d="M10 12.2v6.6M6.9 15.8h6.2M15.2 7a5.2 5.2 0 1 1-10.4 0a5.2 5.2 0 1 1 10.4 0"/><g id="g-sil">${Object.entries(p).map(([t,d])=>`<path style="stroke:var(--t${t})" d="${d}"/>`).join('')}</g><path id="g-be" vector-effect="non-scaling-stroke" d="${LAND.be}"/><path id="g-buur" d="${LAND.buur}"/><path id="g-prov" vector-effect="non-scaling-stroke" d="${LAND.prov}"/></defs></svg>`)}
const silhouet=i=>{const r=i==null?[]:pad(i);return `<svg class="sil" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><use class="gewoon" href="#g-sil"/>${r.length?`<path class="weg" d="${r.slice(0,-1).map((q,n)=>tak1(r[n+1],q)).join('')}"/>`:''}</svg>`};
// Europa ligt eronder als grove kaart, met een gat waar de fijne kaart van België en de buren komt
const EU='<use class="eu" href="europa.svg?v=1#e"/><rect class="zeevak" x="-918" y="-1272" width="5596" height="4934"/>';
const land=(vb,eu='')=>`viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${eu}<use class="buur" href="#g-buur"/><use class="land" href="#g-be"/><use class="prov" href="#g-prov"/>`;
// waar iemand op de kaart staat: waar hij geboren is, of anders waar hij stierf
const plaatsVan=i=>PL[N[i][GP]]||PL[N[i][OP]];
const plaats=i=>{const q=plaatsVan(i);return q&&{n:q[0],x:q[1],y:q[2],geb:!!PL[N[i][GP]]}};
// steden om je te oriënteren, ook als er niemand uit de boom vandaan komt
const steden=(weg,rand,links)=>`<g class="steden">${LAND.steden.filter(([n,x,y])=>x>links&&!weg.some(q=>Math.abs(q[1]-x)<rand&&Math.abs(q[2]-y)<rand*.5)).map(([n,x,y])=>`<circle cx="${x}" cy="${y}" r="6"/><text x="${x+(x>900?-16:16)}" y="${y+10}" text-anchor="${x>900?'end':'start'}">${n}</text>`).join('')}</g>`;
// ligt de plaats buiten de streek, dan past het beeld zich aan: de plaats en de streek staan er allebei op
const lokaal=(q,vb,naast)=>{let [a,b,w,h]=vb.split(' ').map(Number),k=1;const ver=q.x<a||q.x>a+w||q.y<b||q.y>b+h,l=q.x>(ver?540:760);
  if(ver){k=Math.max(2.6,Math.abs(q.x-540)*1.7/w,Math.abs(q.y-500)*1.7/h);a=(q.x+540-w*k)/2;b=(q.y+500-h*k)/2;w*=k;h*=k}
  return `<svg ${land([a,b,w,h].map(Math.round).join(' '),ver?EU:'')}${naast&&!ver?steden([['',q.x,q.y]],170,a+20):''}<g class="lok" transform="translate(${q.x} ${q.y}) scale(${k.toFixed(2)})"><circle r="17"/>${naast?`<text x="${l?-30:30}" y="11" text-anchor="${l?'end':'start'}">${q.n}</text>`:''}</g></svg>`};
const km=(a,b)=>{const p=PL[a],q=PL[b];return p&&q?Math.hypot(p[1]-q[1],p[2]-q[2])*Math.cos(51.1*Math.PI/180)*.11132:null};

// het gekozen vlak in een .wissel, en het lijntje onder het menu, glijden naar hun plaats
const glijd=(e=document)=>$$('.wissel',e).forEach(w=>{const a=$('[aria-pressed=true],[aria-current]',w);if(!a)return;w.style.setProperty('--sx',a.offsetLeft+'px');w.style.setProperty('--sb',a.offsetWidth+'px');if(!w.classList.contains('klaar'))requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add('klaar')))});
// iets wisselen zonder dat er veel tegelijk beweegt: het vaagt uit, wisselt en komt terug
const vaag=(e,doe)=>{if(stil()||document.hidden)return doe();const a=e.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{doe();a.cancel();e.animate([{opacity:0},{opacity:1}],{duration:340,easing:'ease-out'})}};
const vulLijn=r=>r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');
// de laatst bekeken mensen, voor het zoekvenster
const laatst=()=>lees('laatst','').split(',').filter(k=>IX.has(k)), onthoud=i=>bewaar('laatst',[String(N[i][ID]),...laatst().filter(k=>k!=N[i][ID])].slice(0,7).join(','));
