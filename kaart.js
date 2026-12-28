/* Kaart: waar de voorouders geboren zijn.
   Slepen, scrollen en knijpen verschuift de viewBox (s = pixels per eenheid, een eenheid is zo'n 70 meter).
   Letters, lijnen en cirkels rekenen daarmee, zodat ze op het scherm even groot blijven. */
let kaartT=0;
const STREEK=[70,40,1160,1010], BELGIE=[-130,-230,4000,3420], HERENTALS=LAND.steden.find(q=>q[0]=='Herentals');
// landnamen: waar ze staan als je de streek ziet, en waar als je heel België ziet
const LANDEN=[['België',[[1010,290],[1160,330]],[[2000,1330],[1500,1180]]],['Nederland',[[985,118],[960,130]],[[3500,150],[2700,-330]]],['Frankrijk',[[700,1145],[420,1130],[-40,1000]],[[420,1900],[900,2300]]],['Duitsland',[],[[4150,900]]],['Luxemburg',[],[[3560,2520]]]];
const PROV=[['West-Vlaanderen',330,690],['Oost-Vlaanderen',1300,700],['Antwerpen',2120,420],['Limburg',2820,620],['Vlaams-Brabant',2080,900],['Waals-Brabant',2010,1080],['Henegouwen',1250,1420],['Namen',2300,1800],['Luik',3250,1330],['Luxemburg',2900,2260]];
const blijvers=()=>{const d=FAM.filter(i=>i).map(i=>km(N[i][GP],N[N[i][K]][GP])).filter(x=>x!=null);return `Ver trokken ze doorgaans niet: van ${d.length} mensen is de geboorteplaats bekend, en ook die van hun kind. Bij ${d.filter(x=>x<.5).length} is dat dezelfde.`};
const kmTot=(x,y)=>Math.hypot(x-HERENTALS[1],y-HERENTALS[2])*Math.cos(51.1*Math.PI/180)*.11132;

function kaartPagina(naarPl){
  main.className='p-kaart';const van=1500,tot=1875,st=25;
  main.innerHTML=`<div class="kaartvak"><svg class="kaart" role="img" aria-label="Kaart van België, met een cirkel per geboorteplaats"><use class="buur" href="#g-buur"/><use class="land" href="#g-be"/><use class="gem" href="gemeenten.svg?v=1#g"/><use class="prov" href="#g-prov"/><g class="water">${Object.values(LAND.water).map(d=>`<path d="${d}"/>`).join('')}</g><path class="lux" d="${LAND.lux}"/><g class="gebied" aria-hidden="true"></g><g class="reis"></g><g class="plaatsen"></g><g class="namen" aria-hidden="true"></g></svg>
   <button class="kaart-mini glas" aria-label="Herentals in heel België tonen"><svg viewBox="-160 -230 4040 3360" aria-hidden="true"><use class="land" href="#g-be"/><use class="prov" href="#g-prov"/><rect/><circle cx="${HERENTALS[1]}" cy="${HERENTALS[2]}" r="70"/><text x="${HERENTALS[1]}" y="${HERENTALS[2]-150}">Herentals</text></svg></button>
   <button class="wijzer glas"><span></span>${pijl}</button>
   <div class="zoomers glas"><button class="ico" data-kz="-" aria-label="Uitzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button class="knop" data-kz="0"></button><button class="ico" data-kz="+" aria-label="Inzoomen"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div></div>
  <section class="kaartzij"><h1>Waar ze woonden</h1><p class="in">Elke cirkel is een plaats waar voorouders geboren zijn. Een lijn verbindt de geboorteplaats van een ouder met die van het kind. De meeste plaatsen liggen in West-Vlaanderen, tussen Brugge en Tielt, zo'n ${Math.round(kmTot(...(PL.Wingene||[0,585,585]).slice(1))/5)*5} kilometer ten westen van Herentals.</p><p class="in">${blijvers()}</p>
  <div class="tijdvak"><button class="ico" data-speel aria-label="Speel af"><svg viewBox="0 0 24 24"><path class="speel" d="M8 5l11 7-11 7Z"/><path class="pauze" d="M8 5v14M16 5v14"/></svg></button><input type="range" min="${van-st}" max="${tot}" step="${st}" value="${van-st}" aria-label="Periode"><output></output></div><h2 class="pl-kop"></h2><ul class="pl-lijst"></ul></section>`;
  let gekozen=Object.values(PL).some(q=>q[0]==naarPl)?naarPl:'',t=new Map,W=1,H=1,s=1,cx=0,cy=0,vlucht=0,plan=0;
  const vak=$('.kaartvak'),sv=$('.kaart'),mini=$('.kaart-mini'),wijzer=$('.wijzer'),r=$('.tijdvak input'),NSV='http://www.w3.org/2000/svg',cir=new Map,rij=FAM.filter(i=>PL[N[i][GP]]),plek=i=>PL[N[i][GP]];
  for(const i of rij){const [n,x,y]=plek(i);if(!cir.has(n)){const c=document.createElementNS(NSV,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',0);c.dataset.n=n;$('.plaatsen').append(c);cir.set(n,{c,x,y})}}
  const past=([x,y,w,h])=>{const a=W/w,b=H/h;return {s:Math.min(Math.max(a,b),Math.min(a,b)*1.3),cx:x+w/2,cy:y+h/2}}, straal=a=>a?(5+Math.sqrt(a)*4.6)*Math.max(.4,Math.min(1.25,(s/.9)**.5)):0, ver_=()=>s<past(BELGIE).s*1.6;

  // alles wat van de plaats en de vergroting afhangt: het venster, de namen, het kaartje van België en de wijzer
  function beeld(){plan=0;const u=1/s,x0=cx-W/2*u,y0=cy-H/2*u;sv.setAttribute('viewBox',`${x0} ${y0} ${W*u} ${H*u}`);sv.style.setProperty('--u',u);sv.classList.toggle('dicht',s>.42);const ver=ver_();sv.classList.toggle('ver',ver);mini.hidden=ver;$('[data-kz="0"]').textContent=ver?'Naar de streek':'Heel België';
    for(const [n,{c}] of cir)c.style.r=straal(t.get(n)?.length)*u+'px';
    // eerst wat telt, dan wat er nog bij past: niets staat over elkaar
    const bezet=[],px=(x,y)=>[(x-x0)*s,(y-y0)*s],knop=(e,x=e.offsetLeft,y=e.offsetTop)=>e.offsetWidth&&bezet.push([x-4,y-4,x+e.offsetWidth+4,y+e.offsetHeight+4]);knop(mini);knop($('.zoomers'));
    // ligt Herentals buiten beeld, dan wijst een knop aan de rand ernaartoe
    const [hx,hy]=px(HERENTALS[1],HERENTALS[2]),weg=hx<0||hx>W||hy<0||hy>H;wijzer.hidden=!weg;
    if(weg){const a=hx-W/2,b=hy-H/2,f=Math.min((W/2)/Math.abs(a||1),(H/2)/Math.abs(b||1));$('span',wijzer).textContent=`Herentals, ${Math.round(kmTot(cx,cy))} km`;const w=wijzer.offsetWidth,h=wijzer.offsetHeight,wx=Math.max(12,Math.min(W-w-12,W/2+a*f-w/2)),wy=W<560?12:Math.max(12,Math.min(H-h-84,H/2+b*f-h/2));wijzer.style.translate=`${wx}px ${wy}px`;$('svg',wijzer).style.rotate=Math.atan2(b,a)+'rad';knop(wijzer,wx,wy)}
    const vrij=(a,b,w,h)=>{const v=[a-w/2,b-h,a+w/2,b+3];if(v[0]<4||v[2]>W-4||v[1]<4||v[3]>H-4||bezet.some(q=>v[0]<q[2]&&v[2]>q[0]&&v[1]<q[3]&&v[3]>q[1]))return 0;bezet.push(v);return 1};
    let uit='',geb='';const zet=(n,x,y,kl,gr,hoog)=>{const [a,b]=px(x,y);if(!vrij(a,b-hoog,n.length*gr*.56,gr))return 0;uit+=`<text class="${kl}" x="${x}" y="${y-hoog*u}">${n}</text>`;return 1};
    {const [,x,y]=HERENTALS;zet('Herentals',x,y,'thuis',15,12);uit+=`<circle class="thuis" cx="${x}" cy="${y}" r="${6*u}"/>`}
    for(const [n,l] of [...t].sort((a,b)=>(b[0]==gekozen)-(a[0]==gekozen)||b[1].length-a[1].length)){const {x,y}=cir.get(n);zet(n,x,y,n==gekozen?'aan':'',13,straal(l.length)+5)}
    for(const [n,dicht,wijd] of LANDEN)for(const [x,y] of ver?wijd:dicht){const [a,b]=px(x,y),gr=ver?30:24;if(vrij(a,b,n.length*gr*.42,gr)){geb+=`<text class="land-n" x="${x}" y="${y}">${n}</text>`;break}}
    for(const [n,x,y] of LAND.steden)if(n!='Herentals'&&!t.has(n)&&zet(n,x,y,'stad',12.5,7))uit+=`<circle class="stad" cx="${x}" cy="${y}" r="${2.6*u}"/>`;
    for(const [n,x,y] of PROV){const [a,b]=px(x,y);if(vrij(a,b,n.length*8.4,14))geb+=`<text class="prov-n" x="${x}" y="${y}">${n}</text>`}
    {const [a,b]=px(230,190);if(vrij(a,b,70,16))geb+=`<text class="zee-n" x="230" y="190">Noordzee</text>`}
    $('.namen').innerHTML=uit;$('.gebied').innerHTML=geb;
    const k=$('rect',mini);for(const [a,v] of [['x',x0],['y',y0],['width',W*u],['height',H*u]])k.setAttribute(a,v);}
  const nu=()=>{sv.classList.add('vast');plan||=requestAnimationFrame(beeld)};
  const klem=()=>{s=Math.max(Math.min(W/4400,H/3700),Math.min(9,s));cx=Math.max(-300,Math.min(4000,cx));cy=Math.max(-700,Math.min(3200,cy))};
  function zoom(f,x=W/2,y=H/2){const a=s;s*=f;klem();const q=1/a-1/s;cx+=(x-W/2)*q;cy+=(y-H/2)*q;klem();nu()}
  function vlieg(d,ms=900){cancelAnimationFrame(vlucht);if(stil()||!ms){({s,cx,cy}=d);klem();nu();return}const a={s,cx,cy},t0=performance.now(),f=n=>{if(!sv.isConnected)return;const u=Math.min(1,(n-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;s=a.s*(d.s/a.s)**e;const q=d.s==a.s?e:(1/s-1/a.s)/(1/d.s-1/a.s);cx=a.cx+(d.cx-a.cx)*q;cy=a.cy+(d.cy-a.cy)*q;sv.classList.add('vast');beeld();if(u<1)vlucht=requestAnimationFrame(f)};vlucht=requestAnimationFrame(f)}
  const inBeeld=n=>{const {x,y}=cir.get(n)||{};if(x==null)return;const a=(x-cx)*s,b=(y-cy)*s;if(Math.abs(a)>W/2-60||Math.abs(b)>H/2-60)vlieg({s:Math.max(s,.9),cx:x,cy:y},600)};

  const toonK=()=>{vulLijn(r);const j=+r.value,alles=j<van,in_=i=>alles||(N[i][J]>=j&&N[i][J]<j+50),rs=new Map;t=new Map;
    for(const i of rij)if(in_(i)){const [n]=plek(i);t.set(n,(t.get(n)||[]).concat(i));const k=N[i][K];if(k>=0&&plek(k)&&plek(k)[0]!=n){const q=n+'>'+plek(k)[0];rs.set(q,(rs.get(q)||0)+1)}}
    const vk=alles?'alle jaren':`${j} tot ${j+50}`;$('.tijdvak output').textContent=vk;r.setAttribute('aria-valuetext',vk);
    for(const [n,{c}] of cir)c.classList.toggle('aan',n==gekozen);
    const P=n=>{const {x,y}=cir.get(n);return [x,y]};
    $('.reis').innerHTML=[...rs].map(([k,a])=>{const [p,q]=k.split('>').map(P),dx=q[0]-p[0],dy=q[1]-p[1];return `<path d="M${p}Q${(p[0]+q[0])/2-dy*.16} ${(p[1]+q[1])/2+dx*.16} ${q}" style="stroke-width:${.8+a*.55}" class="${gekozen&&!k.split('>').includes(gekozen)?'weg':''}"/>`}).join('');
    const l=gekozen?(t.get(gekozen)||[]).sort((a,b)=>N[b][J]-N[a][J]):null;
    $('.pl-kop').innerHTML=l?`${gekozen} <button class="tekst" data-n="">alle plaatsen</button>`:'Plaatsen';
    $('.pl-lijst').innerHTML=l?l.map(i=>`<li style="--tak:${kleur(i)}"><a href="#/boom/${N[i][ID]}">${esc(naam(i))}</a> <span>${esc(jaren(i))}</span></li>`).join('')||'<li>Niemand in deze periode.</li>':[...t].sort((a,b)=>b[1].length-a[1].length).map(([n,q])=>`<li><button class="tekst" data-n="${n}">${n}</button> <span>${q.length}</span></li>`).join('');
    sv.classList.remove('vast');beeld()};

  // slepen, knijpen en scrollen
  const V=new Map;let ver=0;
  sv.addEventListener('pointerdown',e=>{cancelAnimationFrame(vlucht);V.set(e.pointerId,[e.clientX,e.clientY]);if(V.size==1)ver=0});
  sv.addEventListener('pointermove',e=>{const v=V.get(e.pointerId);if(!v)return;const n=[e.clientX,e.clientY];
    if(V.size==2){const a=[...V].find(q=>q[0]!=e.pointerId)[1],d=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1,b=vak.getBoundingClientRect();zoom(d(n)/d(v),(n[0]+a[0])/2-b.left,(n[1]+a[1])/2-b.top);ver=99}
    else{ver+=Math.hypot(n[0]-v[0],n[1]-v[1]);if(ver>4){if(!sv.hasPointerCapture(e.pointerId))sv.setPointerCapture(e.pointerId);cx-=(n[0]-v[0])/s;cy-=(n[1]-v[1])/s;klem();nu()}}V.set(e.pointerId,n)});
  for(const w of ['pointerup','pointercancel','pointerleave'])sv.addEventListener(w,e=>V.delete(e.pointerId));
  sv.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(vlucht);const b=vak.getBoundingClientRect();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(e.ctrlKey?.01:.0028)),e.clientX-b.left,e.clientY-b.top)},{passive:false});
  mini.onclick=()=>vlieg(past(BELGIE));wijzer.onclick=()=>vlieg(past([60,-60,2700,1300]));
  new ResizeObserver(()=>{if(!sv.isConnected||!vak.clientWidth)return;const eerst=W==1;W=vak.clientWidth;H=vak.clientHeight;if(eerst){const d=past(STREEK),q=gekozen&&cir.get(gekozen);vlieg(q?{s:Math.max(1.3,d.s),cx:q.x,cy:q.y}:d,0)}klem();nu()}).observe(vak);

  r.oninput=()=>toonK();const stop=()=>{clearInterval(kaartT);kaartT=0;$('[data-speel]')?.classList.remove('loopt');$('[data-speel]')?.setAttribute('aria-label','Speel af')};
  main.onclick=e=>{if(ver>4&&e.target.closest('.kaart')){ver=0;return}const n=e.target.closest('[data-n]');if(n){gekozen=n.dataset.n==gekozen?'':n.dataset.n;toonK();if(gekozen)inBeeld(gekozen);if(n.matches('button'))$('.pl-kop button,.pl-lijst button')?.focus();return}
    const z=e.target.closest('[data-kz]')?.dataset.kz;if(z){z=='0'?vlieg(past(ver_()?STREEK:BELGIE)):vlieg({s:s*(z=='+'?1.7:1/1.7),cx,cy},350);return}
    const q=e.target.closest('[data-speel]');if(q){if(kaartT)return stop();q.classList.add('loopt');q.setAttribute('aria-label','Pauzeer');if(+r.value>=tot||+r.value<van)r.value=van;toonK();kaartT=setInterval(()=>{if(!r.isConnected||+r.value>=tot)return stop();r.value=+r.value+st;toonK()},1100)}};toonK()}
