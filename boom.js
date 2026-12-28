// De stamtafel en de tijdlijn: één podium, waarop namen en lijnen van de ene plaats naar de andere schuiven.
let vorm=lees('vorm','tafel'), diep=+lees('diep',0), podium=null;

function planBoom(i,W){
  const sm=W<560,tijd=vorm=='tijd',std=sm?3:tijd?3:W>=740?4:3,max=sm?4:tijd?5:W>=1000?6:5,d=Math.max(2,Math.min(max,diep||std)),it=[],as=[];
  // wie langs twee kanten voorouder is, staat er twee keer: s is dan de sleutel van die plek, ks die van het kind eronder
  const al=new Set,loop=(p,k,kind,ks)=>{const s=al.has(p)?p+':'+ks:p;al.add(p);return {p,s,k,kind,ks,o:(k<d?ouders(p):[]).map(q=>loop(q,k+1,p,s))}},w=loop(i,0,-1,-1);let H;
  if(tijd){
    const rij=[],f=t=>{t.o[0]&&f(t.o[0]);rij.push(t);t.o[1]&&f(t.o[1])};f(w);
    const a=Math.min(...rij.map(t=>N[t.p][J]))-4,b=Math.max(...rij.map(t=>eind(t.p)))+4,l=4,X=j=>l+(j-a)/(b-a)*(W-2*l),h=sm?50:40;
    const st=[10,20,25,50,100,200].find(s=>s/(b-a)*W>(sm?52:64))||500;for(let j=Math.ceil(a/st)*st;j<=b;j+=st)as.push([X(j),j]);
    rij.forEach((t,n)=>{const x=X(N[t.p][J]),e=X(eind(t.p)),br=(sm?7.2:7.6)*(kortNaam(t.p).length+12);it.push({i:t.p,s:t.s,ks:t.ks,k:t.k,kind:t.kind,x,y:62+n*h,w:e-x,tx:x+br>W?Math.min(0,W-x-br):0,r:x+br>W,o:1,rest:t.k==d&&AANTAL(t.p),los:0})});H=62+rij.length*h}
  else if(sm){
    let n=0;const f=t=>{it.push({i:t.p,s:t.s,ks:t.ks,k:t.k,kind:t.kind,x:t.k?(t.k-1)*26+22:-6,y:t.k?n++*58+30:-8,w:0,tx:6,o:t.k?1:0,rest:t.k==d&&AANTAL(t.p),los:!ouders(t.p).length});t.o.forEach(f)};f(w);H=n*58+20}
  else{
    const c=(W-26)/d,h=d>4?45:50;let n=0;const f=t=>{const ys=t.o.map(f),y=ys.length?(ys[0]+ys.at(-1))/2:n++*h+34;it.push({i:t.p,s:t.s,ks:t.ks,k:t.k,kind:t.kind,x:t.k?26+(t.k-1)*c:0,y,w:t.k?c:26,tx:14,o:t.k?1:0,rest:t.k==d&&AANTAL(t.p),los:!ouders(t.p).length,c});return y};f(w);H=n*h+30}
  return {it,as,H,d,max,tijd,sm}}

function maakPodium(el){
  const NSV='http://www.w3.org/2000/svg',svg=el.appendChild(document.createElementNS(NSV,'svg')),ga_=svg.appendChild(document.createElementNS(NSV,'g')),gl=svg.appendChild(document.createElementNS(NSV,'g')),el_=new Map;let raf=0,m=0;
  const lijn=(cl,i)=>{const p=document.createElementNS(NSV,'path');p.setAttribute('class',cl);p.style.stroke=kleur(i);gl.append(p);return p};
  function verf(){for(const [i,e] of el_){const a=e.nu;e.a.style.transform=`translate(${a.x+a.tx}px,${a.y}px)`;e.a.style.opacity=a.o;
      const s=e.sm,ew=a.w;const b0=e.k&&!s&&Math.abs(a.y-(el_.get(e.ks)?.nu.y??a.y))>1?Math.min(8*(1-m),ew):0;e.bar.setAttribute('d',ew>1?`M${a.x+b0} ${a.y}h${Math.max(0,ew-b0)}${e.los&&m<.5?`m3 0a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0`:''}`:'M0 0');e.bar.style.strokeWidth=(e.k<2?2.6:e.k<3?2.1:1.6)*(1-m)+m*5;e.bar.style.opacity=e.k?a.o:s&&m<.5?0:1;
      const c=el_.get(e.ks);if(!c){e.arm.setAttribute('d','M0 0');continue}
      const q=c.nu,bx=s&&!e.tijd?q.x+8:(q.x+q.w)*(1-m)+q.x*m,dy=a.y-q.y,r=Math.min(9*(1-m),Math.abs(dy)/2),g=Math.sign(dy);
      e.arm.setAttribute('d',`M${bx} ${q.y}V${a.y-g*r}`+(r>.3?`Q${bx} ${a.y} ${bx+r} ${a.y}H${Math.max(bx+r,a.x)}`:`V${a.y}`));e.arm.style.strokeWidth=(e.k<2?2.6:e.k<3?2.1:1.6)*(1-m*.35);e.arm.style.opacity=a.o||1}}
  function zet(i,meteen){
    const W=el.clientWidth,p=planBoom(i,W),nieuw=new Set(p.it.map(t=>t.s)),mdoel=p.tijd?1:0,m0=el_.size?m:mdoel;
    el.classList.toggle('tijd',p.tijd);el.classList.toggle('sm',p.sm);svg.setAttribute('width',W);svg.setAttribute('height',p.H);el.style.height=p.H+'px';
    ga_.innerHTML=p.as.map(([x,j])=>`<path class="as" d="M${x} 26V${p.H}"/><text class="as" x="${x}" y="16" text-anchor="${x<18?'start':x>W-18?'end':'middle'}">${j}</text>`).join('');
    for(const [k,e] of el_)if(!nieuw.has(k)){e.a.remove();e.bar.remove();e.arm.remove();el_.delete(k)}
    for(const t of p.it){let e=el_.get(t.s);const pers=N[t.i];
      if(!e){e={a:el.appendChild(document.createElement('a')),arm:lijn('arm',t.i),bar:lijn('bar',t.i)};const c=el_.get(t.ks);e.nu=c?{...c.nu,o:0,w:0,x:c.nu.x+c.nu.w}:{x:t.x,y:t.y,w:t.w,tx:t.tx,o:0};el_.set(t.s,e);e.a.className='kn';e.a.dataset.i=t.i}
      Object.assign(e,{i:t.i,k:t.k,ks:t.ks,los:t.los,sm:p.sm,tijd:p.tijd,naar:{x:t.x,y:t.y,w:t.w,tx:t.tx,o:t.o},van:{...e.nu}});
      e.a.href='#/boom/'+pers[ID];e.a.tabIndex=t.o?0:-1;e.a.classList.toggle('kern',!t.k);e.a.classList.toggle('re',!!t.r);
      e.a.style.maxWidth=t.c?t.c-22+'px':p.sm&&!p.tijd?W-t.x-10+'px':'';
      const nm=p.d>4&&!p.sm&&!p.tijd&&W/p.d<190?pers[V][0]+'. '+pers[NM]:kortNaam(t.i);
      e.a.innerHTML=`<b>${esc(nm)}</b><span>${esc(jaren(t.i,!p.tijd&&(p.sm||t.c>215)))||'geen data'}${t.rest?` <em>+ ${t.rest}</em>`:''}</span>`;
      e.a.setAttribute('aria-label',`${naam(t.i)}, ${relatie(t.i)}, ${jaren(t.i,1)}`);
      e.arm.classList.toggle('stip',t.kind>=0&&onzeker(t.kind));e.bar.classList.toggle('stip',p.tijd&&(/^(±|$)/.test(pers[GB])||!pers[D]))}
    cancelAnimationFrame(raf);const klaar=()=>{for(const e of el_.values())e.nu={...e.naar};m=mdoel;verf()};
    if(meteen||stil()||document.hidden)return klaar();
    const t0=performance.now(),dur=620,stap=n=>{const u=Math.min(1,(n-t0)/dur),e=1-Math.pow(1-u,3.4);m=m0+(mdoel-m0)*e;for(const q of el_.values())for(const k in q.naar)q.nu[k]=k=='o'&&q.naar.o?Math.min(1,q.van.o+Math.max(0,(u-.25)/.6)):q.van[k]+(q.naar[k]-q.van[k])*e;verf();if(u<1)raf=requestAnimationFrame(stap);else klaar()};raf=requestAnimationFrame(stap)}
  // wie je aanwijst, licht op tot bij de persoon vooraan
  const licht=i=>{el.classList.toggle('licht',i>=0);const s=new Set(i>=0?pad(i):[]);for(const e of el_.values())for(const q of [e.a,e.arm,e.bar])q.classList.toggle('aan',s.has(e.i));const w=$('.wie');if(w)w.innerHTML=i>=0?`<b>${esc(naam(i))}</b> ${esc(relatie(i))}`:w.dataset.leeg};
  el.addEventListener('pointerover',e=>{const a=e.target.closest('.kn');if(a&&e.pointerType=='mouse')licht(+a.dataset.i)});el.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('.kn'))licht(-1)});
  el.addEventListener('focusin',e=>e.target.matches('.kn:focus-visible')&&licht(+e.target.dataset.i));el.addEventListener('focusout',()=>licht(-1));
  return {zet,el}}

// alles over één persoon
function portret(i){
  const p=N[i],pt=partner(i),l=leeftijd(i),z=zeker(i),bz=(GEZ[i]||[]).filter(k=>!k[3]),br=bronnen(i),ad=p[TK]==ADEL,pk=plaats(i),bel=beleefde(i),rij=(a,b)=>b?`<dt>${a}</dt><dd>${b}</dd>`:'';
  const lk=(q,t)=>`<a href="#/boom/${N[q][ID]}">${esc(t||naam(q))}</a>`,opl=(s,pl)=>[s&&esc(datum(s)),pl&&`<span class="pl">${esc(pl)}</span>`].filter(Boolean).join(', ');
  const voor=ad?'':p[V],na=ad?naam(i):p[NM];
  const a0=1330,b0=2000,st=ad?'':`<div class="leven" aria-hidden="true"><i style="left:${(p[J]-a0)/(b0-a0)*100}%;width:${Math.max(.8,(Math.min(b0,eind(i))-p[J])/(b0-a0)*100)}%"></i><span>${a0+70}</span><span>1600</span><span>1800</span><span>nu</span></div>`;
  return `<div class="portret-in" style="--tak:${kleur(i)}">
  <p class="band">${esc(relatie(i))}</p>
  <h1>${voor?`<span>${esc(voor)}</span> `:''}<span class="ach">${esc(na)}</span></h1>
  ${st}
  <dl class="feiten">${rij('Geboren',opl(p[GB],p[GP])||(i<2?'':'onbekend'))}${rij('Overleden',opl(p[OV],p[OP]))}${rij('Leeftijd',l&&(l[1]?l[0]+' jaar':'ongeveer '+l[0]+' jaar'))}${pt?rij('Partner',(pt.p!=null?lk(pt.p):'onbekend')+(pt.h?`<small>gehuwd ${[pt.h[0]&&esc(opDatum(pt.h[0])),pt.h[1]&&'in '+esc(pt.h[1])].filter(Boolean).join(' ')}</small>`:'')):''}${rij(KI[i].length>1?'Kinderen':'Kind',KI[i].map(q=>lk(q)).join('<br>'))}${rij('Ouders',ouders(i).map(q=>lk(q)).join('<br>')||'nog niet gevonden')}${WP[i]?.[1]?rij('Lees meer',`<a href="https://${WP[i][1]}.wikipedia.org/wiki/${encodeURIComponent(WP[i][2].replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedia</a>${WP[i][1]=='nl'?'':` <small>in het ${{en:'Engels',fr:'Frans',de:'Duits'}[WP[i][1]]}</small>`}`):''}${wegen(i)>1?rij('Verbanden',`langs ${dui(wegen(i))} wegen verwant met Roger<small>In de boom trouwden mensen met een gemeenschappelijke voorouder.</small>`):''}</dl>
  <div class="tegels"><a class="tegel" href="#/heel/${p[ID]}" aria-label="Toon in de hele boom">${silhouet(i)}<span>In de hele boom</span></a>${pk?`<a class="tegel" href="#/kaart/${encodeURIComponent(pk.n)}" aria-label="${esc(pk.n)} op de kaart">${lokaal(pk,'190 90 860 760')}<span>${esc(pk.n)}</span></a>`:''}</div>
  ${bz.length?`<details><summary>${n1(bz.length,'broer of zus','broers en zussen')}</summary><ul class="gezin">${bz.map(b=>`<li>${esc(b[0]=='Sn'?'Kind zonder voornaam':b[0])} <span>${esc(datum(b[1]))}${b[2]?', '+esc(b[2]):''}</span></li>`).join('')}</ul></details>`:''}
  ${bel.length?`<details><summary>${Hij(i)} maakte mee</summary><ul class="gezin toen">${bel.map(([j,t,o,ex])=>`<li><b>${j}</b> ${esc(t)} <span>${ex?'':'ongeveer '}${o} jaar oud</span></li>`).join('')}</ul></details>`:''}
  <details${p[NOTA]?' open':''}><summary class="zk zk-${z=='-'?'n':z}">${ZEKER[z][0]}</summary><p>${ZEKER[z][1]}</p>${p[NOTA]?`<p>${esc(p[NOTA])}.</p>`:''}${br.length?`<p>Bron: ${br.join(', ')}.</p>`:''}${p[RUW]?`<p class="ruw">Zo staat het in het bestand van Roger: <q>${esc(p[RUW])}</q></p>`:''}</details>
  <p class="daden"><a class="tekst" href="#/simpel/${p[ID]}">Eenvoudig</a><button class="tekst" data-deel="#/boom/${p[ID]}">Deel</button><button class="tekst" data-druk>Druk af</button>${ad||!i?'':`<button class="tekst" data-vraag="${i}">${ouders(i).length?'Weet jij meer?':'Vraag het rond'}</button>`}</p></div>`}

const kruim=i=>`<nav class="kruim" aria-label="Weg vanaf Roger"><ol>${pad(i).reverse().map((q,n,a)=>`<li style="--tak:${kleur(q)}">${n<a.length-1?`<a href="#/boom/${N[q][ID]}" title="${esc(naam(q))}">${esc(n&&N[q][TK]!=ADEL?N[q][V].split(' ')[0]:kortNaam(q))}</a>`:`<b aria-current="page">${esc(kortNaam(q))}</b>`}</li>`).join('')}</ol></nav>`;
function boom(i){
  if(!podium||!podium.el.isConnected){
    main.className='p-boom';main.innerHTML=`<div class="kruimvak"></div><div class="boomvak"><aside class="portret" aria-live="polite"></aside><section class="rechtervak" aria-label="Voorouders"><div class="werk"><div class="wissel" role="group" aria-label="Vorm"><button data-v="tafel">Stamtafel</button><button data-v="tijd">Tijdlijn</button></div><div class="diep" role="group" aria-label="Aantal generaties"><button data-d="-1" aria-label="Een generatie minder">−</button><output></output><button data-d="1" aria-label="Een generatie meer">+</button></div>${kijkKeuze()}</div><p class="wie" data-leeg=""></p><div class="podium"></div><p class="leg"><span><svg width="34" height="8" aria-hidden="true"><path d="M1 4h32"/></svg>gevonden in een akte of andere stamboom</span><span><svg width="34" height="8" aria-hidden="true"><path d="M1 4h32" stroke-dasharray="4 5"/></svg>nog niet bevestigd</span><span><b>+ 12</b> zoveel voorouders nog verder terug</span></p></section></div>`;
    podium=maakPodium($('.podium'))}
  const p=planBoom(i,podium.el.clientWidth);$('.kruimvak').innerHTML=kruim(i);const kr=$('.kruim');kr.scrollLeft=kr.scrollWidth;
  $('.portret').innerHTML=portret(i);const w=$('.wie'),n=AANTAL(i);w.dataset.leeg=n?`<b>${dui(n)}</b> ${n==1?'voorouder':'voorouders'} van ${esc(kortNaam(i))}. Klik op een naam om verder terug te gaan.`:`De ouders van ${esc(kortNaam(i))} zijn nog niet gevonden.`;w.innerHTML=w.dataset.leeg;
  $$('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==vorm));$('.diep output').textContent=p.d+' generaties';$('[data-d="-1"]').disabled=p.d<=2;$('[data-d="1"]').disabled=p.d>=p.max;$('.leg').hidden=!n;
  podium.d=p.d;podium.i=i;podium.zet(i);$('.portret').scrollTop=0;glijd(main);onthoud(i)}
