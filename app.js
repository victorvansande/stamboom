// Stamboom Caerels. Eén rij per persoon in personen.js:
const ID=0,V=1,NM=2,GB=3,GP=4,OV=5,OP=6,J=7,D=8,F=9,M=10,Z=11,AD=12,S=13,G=14,K=15,Y=16,SRC=17;
const IX=new Map(N.map((p,i)=>[String(p[ID]),i])), $=s=>document.querySelector(s), main=$('#main');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let vorm='tafel'; try{vorm=localStorage.getItem('vorm')||vorm}catch{}
const naam=p=>(p[V]+' '+p[NM]).trim(), jaar=s=>(String(s).match(/\d{3,4}(?!.*\d{3,4})/)||[''])[0];
const ouders=i=>[N[i][F],N[i][M]].filter(x=>x>=0), smal=()=>innerWidth<=760;
const kort=(p,pl)=>[p[GB]&&'° '+(jaar(p[GB])||p[GB])+(pl&&p[GP]?' '+p[GP].split(' of ')[0]:''),p[OV]&&'+ '+(jaar(p[OV])||p[OV])].filter(Boolean).join('  ');
const rechteLijn=i=>{const n=N[i][ID];return typeof n=='number'&&(n&(n-1))==0};
const klasse=z=>z=='A'||z=='B'?'':z=='E'?'a':'o';
const aantal=i=>{const s=new Set,r=[i];while(r.length)for(const p of ouders(r.pop()))if(!s.has(p)){s.add(p);r.push(p)}return s.size};
const T=(x,y,t,c,a='start')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${t}</text>`;
const link=(i,binnen)=>`<a href="#/stap/${N[i][ID]}" aria-label="${esc(naam(N[i])+' '+kort(N[i]))}">${binnen}</a>`;
const label=(i,x,y,a,extra='')=>{const p=N[i],t=`${esc(p[V].split(' ')[0])} <tspan class="sc">${esc(p[NM])}</tspan>`;return link(i,T(x,y,t,'n halo',a)+T(x,y,t,'n',a)+T(x,y+16,esc(kort(p,!smal()))+extra,'d',a))};

// welke mensen in beeld: zoveel generaties als er plaats is
function stuk(i,maxD,maxB){let d=maxD;const blad=(p,k)=>{const o=k?ouders(p):[];return o.length?o.reduce((s,q)=>s+blad(q,k-1),0):1};while(d>1&&blad(i,d)>maxB)d--;return d}
function tafel(i){
  const w=main.clientWidth,sm=smal(),d=stuk(i,sm?3:Math.max(2,Math.min(5,Math.floor(w/205)-1)),sm?8:18),x0=sm?18:28,st=sm?38:(w-x0-50)/(d+1),h=sm?56:40;
  let t=0,L='',B='';
  const f=(p,k)=>{const o=k<d?ouders(p):[],P=N[p];let y;
    if(!o.length){y=t++*h}
    else if(sm){const a=f(o[0],k+1);y=t++*h;const b=o[1]!=null?f(o[1],k+1):null;for(const [q,yy] of [[o[0],a],[o[1],b]])if(yy!=null){const x=x0+k*st;L+=`<path class="${rechteLijn(q)?'r':klasse(P[Z])}" d="M${x+14} ${yy<y?y-20:y+22}V${yy-5}H${x+st-6}"/>`}}
    else{const ys=o.map(q=>f(q,k+1));y=(ys[0]+ys.at(-1))/2;const x=x0+k*st,X=x+st-14;o.forEach((q,n)=>L+=`<path class="${rechteLijn(q)?'r':klasse(P[Z])}" d="M${x} ${y-5}H${X}V${ys[n]-5}H${X+9}"/>`)}
    const rest=k==d&&aantal(p);B+=label(p,x0+k*st,y,'start',rest?`<tspan dx="8" fill="#7a1f1f">nog ${rest}</tspan>`:'');return y};
  f(i,0);main.innerHTML=info(i)+`<svg width="${w}" height="${t*h+50}"><g transform="translate(0 34)">${L}${B}</g></svg>`}
function tijd(i){
  const w=main.clientWidth,sm=smal(),d=stuk(i,sm?3:4,16),h=sm?46:27,rij=[];
  const f=(p,k)=>{const o=k<d?ouders(p):[];if(o[0]!=null)f(o[0],k+1);rij.push([p,o]);if(o[1]!=null)f(o[1],k+1)};f(i,0);
  const eind=p=>p[D]>p[J]&&p[D]<p[J]+105?p[D]:p[J]+60,a=Math.min(...rij.map(r=>N[r[0]][J]))-5,b=Math.max(...rij.map(r=>eind(N[r[0]]))),l=sm?16:28,X=j=>l+(j-a)/(b-a)*(w-2*l),yy=new Map(rij.map((r,n)=>[r[0],70+n*h]));
  let L='',B='';const stap=[10,20,50,100,200].find(s=>(b-a)/s<(sm?6:14))||500;
  for(let j=Math.ceil(a/stap)*stap;j<=b;j+=stap)L+=`<path class="k" d="M${X(j)} 32V${70+rij.length*h}"/>`+T(X(j),22,j,'d','middle');
  for(const [p,o] of rij){const P=N[p],y=yy.get(p),x=X(P[J]),onb=!P[GB]||!P[OV];
    if(o.length){const q=o.map(n=>yy.get(n));L+=`<path class="t ${klasse(P[Z])}" d="M${x} ${Math.min(...q,y)}V${Math.max(...q,y)}"/>`}
    L+=`<path d="M${x} ${y}H${X(eind(P))}" style="stroke-width:3;${onb?'stroke-dasharray:4 3;':''}stroke:${rechteLijn(p)?'#7a1f1f':P[AD]?'#8d7440':'#191714'}"/>`;
    const re=x>w*.62,t=`${esc(naam(P))} <tspan class="d" dx="4">${esc([jaar(P[GB]),jaar(P[OV])].filter(Boolean).join(' - '))}</tspan>`,tx=re?w-l:x+2;B+=link(p,T(tx,y-6,t,'n halo dun',re?'end':'start')+T(tx,y-6,t,'n',re?'end':'start'))}
  main.innerHTML=info(i)+`<svg width="${w}" height="${90+rij.length*h}">${L}${B}</svg>`}
const ZIN={A:'Zijn of haar ouders staan in een akte of register.',B:'Zijn of haar ouders staan ook in een andere stamboom.',C:'Wie de ouders zijn, is waarschijnlijk maar niet zeker.',D:'De ouders komen enkel uit het bestand van Roger.',E:'Adel: niet nagekeken, enkel volgens het bestand van Roger.','-':'De ouders zijn niet bekend.'};
function info(i){const p=N[i],k=p[K],o=ouders(i),wie=p[S]=='m'?'Haar':'Zijn';
  const z=!o.length?'-':p[Z],br=p[SRC].filter(s=>BR[s]).map(s=>`<a href="${esc(BR[s][1]||'#')}" rel="noopener">${esc(BR[s][0])}</a>`).join(', ');
  return `<p class="info">${k>=0?`<a href="#/stap/${N[k][ID]}">Terug naar ${esc(naam(N[k]))}</a><br>`:''}<b>${esc(naam(p))}</b>${p[GB]?`, geboren of gedoopt ${esc(p[GB])}${p[GP]?' in '+esc(p[GP]):''}`:''}${p[OV]?`, overleden ${esc(p[OV])}${p[OP]?' in '+esc(p[OP]):''}`:''}. ${i?ZIN[z].replace('Zijn of haar',wie):''} ${br?'Bron: '+br+'.':''}</p>`}

// de hele boom op een canvas: slepen, scrollen of knijpen om te zoomen
const TAK=[16,17,18,19,20,21,22,23].map(n=>IX.get(String(n))),BEK=[['Charlemagne',742,'Karel de Grote, 742'],['Clovis',466,'Clovis, 466'],['Boudewijn V van',1010,'Boudewijn V van Vlaanderen, 1010']].map(([n,j,t])=>[N.findIndex(p=>p[AD]&&p[NM].startsWith(n)&&p[J]==j),t]);
const EX=new Map([[0,'Roger Caerels'],...TAK.map(i=>[i,N[i][NM]]),...BEK,[IX.get('759'),'Joanna van Haveskercke']]);
let zicht={k:1,x:0,y:0};
function heel(){
  main.innerHTML=`<canvas role="img" aria-label="De hele stamboom met ${N.length} mensen. Gebruik Zoeken om een naam te vinden."></canvas><p class="leg">Zwart: akte of andere stamboom. Grijs: enkel Roger. Oker: adel, niet nagekeken. Zoom in om de namen te zien.</p><div class="zoom"><button aria-label="Uitzoomen">−</button><button>Alles</button><button aria-label="Inzoomen">+</button></div>`;
  const c=main.querySelector('canvas'),x=c.getContext('2d'),dpr=devicePixelRatio||1,W=main.clientWidth,H=main.clientHeight;c.width=W*dpr;c.height=H*dpr;
  const ti=vorm=='tijd',xg=g=>g<=16?.02+(g-1)*.026:.41+(g-16)*.0145,xj=j=>j<1400?.02+(j-100)/1300*.46:.48+(j-1400)/560*.5;
  const PX=N.map(p=>(ti?xj(p[J]):xg(p[G]))*W),PY=N.map(p=>30+p[Y]*(H-(smal()?160:100))),kin=N.map(()=>[]);N.forEach((p,i)=>p[K]>=0&&kin[p[K]].push(i));
  let box=[],plan=0;const teken=()=>{plan=0;const {k,x:ox,y:oy}=zicht,sx=v=>v*k+ox,sy=v=>v*k+oy;
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const Q={};const pad=n=>Q[n]??=new Path2D;
    if(ti){x.font='400 13px Spectral';x.fillStyle='#635d54';x.textAlign='center';const jj=k<3?[200,400,600,800,1000,1200,1400,1500,1600,1700,1800,1900]:Array.from({length:180},(_,n)=>200+n*10).filter(j=>j%(k<8?50:k<25?20:10)==0);for(const j of jj){const v=sx(xj(j)*W);if(v>0&&v<W){pad('k').moveTo(v,24);pad('k').lineTo(v,H);x.fillText(j,v,16)}}}
    N.forEach((p,i)=>{const a=sx(PX[i]),y=sy(PY[i]);
      if(ti){const e=p[D]>p[J]&&p[D]<p[J]+105?p[D]:p[J]+55,q=pad(rechteLijn(i)?'r':p[AD]?'E':'n');q.moveTo(a,y);q.lineTo(sx(xj(e)*W),y);for(const o of kin[i]){const l=pad(N[o][AD]?'e':'t');l.moveTo(a,y);l.lineTo(a,sy(PY[o]))}}
      else for(const o of kin[i]){const b=sx(PX[o]),m=b-(b-a)*.32,yo=sy(PY[o]),q=pad(rechteLijn(o)?'r':N[o][AD]?'E':klasse(p[Z])==''?'n':'o');q.moveTo(a,y);q.lineTo(m,y);q.lineTo(m,yo);q.lineTo(b,yo)}});
    const st={k:['#e6e2da',1],e:['#d9cba9',.5],E:['#a2843f',k<3?.55:1.2],t:['#bbb5aa',.7],o:['#a39c90',k<3?.8:1.2],n:['#191714',k<3?1:1.4],r:['#7a1f1f',2.4]};
    for(const n in st)if(Q[n]){x.strokeStyle=st[n][0];x.lineWidth=st[n][1];x.stroke(Q[n])}
    box=[];const vak=new Map,vrij=(l,t,r,b)=>{for(let u=t>>5;u<=b>>5;u++)for(const v of vak.get(u)||[])if(l<v[2]&&r>v[0]&&t<v[3]&&b>v[1])return 0;for(let u=t>>5;u<=b>>5;u++)vak.has(u)?vak.get(u).push([l,t,r,b]):vak.set(u,[[l,t,r,b]]);return 1};
    x.lineJoin='round';x.textAlign='left';
    const zet=(i,tekst,vet)=>{const a=sx(PX[i])+3,y=sy(PY[i])-4;if(a<-250||a>W||y<8||y>H)return;x.font=(vet?600:500)+' 14.5px Spectral';const br=x.measureText(tekst).width,l=vet?Math.max(4,Math.min(a,W-br-6)):a;if(!vrij(l,y-14,l+br+6,y+5))return;x.strokeStyle='#fff';x.lineWidth=5;x.strokeText(tekst,l,y);x.fillStyle='#191714';x.fillText(tekst,l,y);box.push([l,y-16,l+br,y+8,i])};
    if(k<5)for(const [i,t] of EX)zet(i,t,1);if(k>=2.5)N.forEach((p,i)=>{if(!p[AD]||k>=5)zet(i,naam(p)+(jaar(p[GB])?' '+jaar(p[GB]):''))})};
  const nu=()=>plan||=requestAnimationFrame(teken),zoom=(f,mx=W/2,my=H/2)=>{const k=Math.max(1,Math.min(60,zicht.k*f));f=k/zicht.k;zicht={k,x:mx-(mx-zicht.x)*f,y:my-(my-zicht.y)*f};if(k==1)zicht={k:1,x:0,y:0};nu()};
  const P=new Map;let weg=0;c.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.003),e.offsetX,e.offsetY)};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size==1)weg=0};
  c.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const n=[e.offsetX,e.offsetY];if(P.size==2){const a=[...P].find(q=>q[0]!=e.pointerId)[1],r=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1;zoom(r(n)/r(o),(n[0]+a[0])/2,(n[1]+a[1])/2);weg=99}else{zicht.x+=n[0]-o[0];zicht.y+=n[1]-o[1];weg+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);nu()}P.set(e.pointerId,n)};
  c.onpointercancel=e=>P.delete(e.pointerId);c.onpointerup=e=>{P.delete(e.pointerId);if(weg<8&&!P.size){const b=box.find(b=>e.offsetX>=b[0]&&e.offsetX<=b[2]&&e.offsetY>=b[1]&&e.offsetY<=b[3]);if(b)location.hash='#/stap/'+N[b[4]][ID];else zoom(2.2,e.offsetX,e.offsetY)}};
  const [m,al,pl]=main.querySelectorAll('.zoom button');m.onclick=()=>zoom(1/1.7);pl.onclick=()=>zoom(1.7);al.onclick=()=>zoom(0.0001);teken();document.fonts.ready.then(nu)}

const BAND=p=>{const m=p[S]=='m',g=p[G]-1,w=m?'moeder':'vader';return g==0?'Dit ben jij':g<5?'Je '+['','','groot','overgroot','betovergroot'][g]+w:(m?'Voormoeder':'Voorvader')+', '+g+' generaties terug'};
function simpel(i){const p=N[i],o=ouders(i),j=q=>q[GB]?`geboren ${jaar(q[GB])?'in '+jaar(q[GB]):esc(q[GB])}${q[GP]?', '+esc(q[GP]):''}`:'';
  main.innerHTML=`<div class="simpel"><div>${BAND(p)}<strong>${esc(naam(p))}</strong>${j(p)}</div><div class="${o.length?'ouders':''}">${o.map(q=>`<a href="#/simpel/${N[q][ID]}">${BAND(N[q])}<strong>${esc(naam(N[q]))}</strong>${j(N[q])}</a>`).join('')||'De ouders zijn niet bekend.'}</div><div class="knoppen">${o.length?`<a class="vol" href="#/simpel/${N[o[0]][ID]}">Verder terug</a>`:''}${p[K]>=0?`<a href="#/simpel/${N[p[K]][ID]}">Eén stap terug</a><a href="#/simpel/1">Naar het begin</a>`:''}</div></div>`}

let vorig='';
function toon(){const [,w='stap',id='1']=decodeURIComponent(location.hash).split('/'),i=IX.get(id)??0;
  document.querySelectorAll('[data-w]').forEach(a=>{a.href='#/'+a.dataset.w+(a.dataset.w=='uitleg'||a.dataset.w=='heel'?'':'/'+N[i][ID]);a.dataset.w==w?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==vorm));$('#vorm').hidden=w=='simpel'||w=='uitleg';$('#vorm').style.display=$('#vorm').hidden?'none':'';
  if(w=='heel')heel();else if(w=='simpel')simpel(i);else if(w=='uitleg')main.replaceChildren($('#uitleg').content.cloneNode(true));else vorm=='tijd'?tijd(i):tafel(i);
  if(vorig!=location.hash)main.scrollTop=0;vorig=location.hash;document.title=(w=='stap'||w=='simpel'?naam(N[i])+', ':'')+'Stamboom Caerels'}
$('#vorm').onclick=()=>{vorm=vorm=='tijd'?'tafel':'tijd';zicht={k:1,x:0,y:0};try{localStorage.setItem('vorm',vorm)}catch{}toon()};
addEventListener('hashchange',toon);let r,br=innerWidth;addEventListener('resize',()=>{clearTimeout(r);r=setTimeout(()=>{if(innerWidth!=br||location.hash.startsWith('#/heel')){br=innerWidth;toon()}},150)});
const dl=$('#zoek'),plat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
$('#zoekknop').onclick=()=>{dl.showModal();$('#q').focus()};
$('#q').oninput=e=>{const w=plat(e.target.value).split(/\s+/).filter(Boolean),t=w.join('').length<2?[]:N.filter(p=>{const n=plat(naam(p)+' '+p[GB]+' '+p[GP]);return w.every(s=>n.includes(s))});$('#res').innerHTML=t.slice(0,60).map(p=>`<li><a href="#/stap/${p[ID]}">${esc(naam(p))} <span>${esc(kort(p,1))}${p[AD]?' (adel)':''}</span></a></li>`).join('')||(w.length?'<li>Niets gevonden.</li>':'')};
$('#q').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('#res a')?.click()}};$('#res').onclick=e=>e.target.closest('a')&&dl.close();
toon();
