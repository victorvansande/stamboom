// De stamtafel en de tijdlijn: één podium, waarop namen en lijnen van de ene plaats naar de andere schuiven.
let vorm=lees('vorm','tafel'), diep=+lees('diep',0), podium=null;

// Er staan hoogstens zeven generaties naast elkaar. 'vanaf' zegt bij welke het beeld begint: 0 is de persoon zelf.
let vanaf=0;

/* Alle voorouders van één persoon, uitgevouwen als een boom. Wie langs twee kanten voorouder is, krijgt zijn ouders maar
   één keer (bij het kind waar hij in de hele boom ook aan hangt) en staat op de andere plaats met 'ook elders':
   anders staan dezelfde mensen er na twintig generaties duizenden keren. s is de sleutel van een plaats. */
const vouw={i:-1};
function ontvouw(i){if(vouw.i==i)return vouw;const bij=voorouders(i).add(i),kind=q=>bij.has(N[q][K])?N[q][K]:KI[q].find(k=>bij.has(k)),gen=[],op=new Map;
  const f=(p,k,par)=>{const dub=!!par&&kind(p)!=par.p,t={p,k,par,dub,s:dub?p+':'+par.p:''+p,o:[]};(gen[k]??=[]).push(t);op.set(t.s,t);if(!dub)t.o=ouders(p).map(q=>f(q,k+1,t));return t};
  f(i,0,null);return Object.assign(vouw,{i,gen,op,D:gen.length-1})}

/* Van wie geen ouders bekend zijn, valt er rechts niets te tonen. Dan komt de tak waar hij bij hoort in beeld, van iemand twee of
   drie generaties dichter bij Roger, met op het einde twee lege plaatsen: de vader en de moeder die nog niet gevonden zijn. */
const eindigt=i=>i>0&&!ouders(i).length, vanWie=(i,W)=>{const w=pad(i);return w[Math.min(w.length-1,W<500?1:W<900?2:3)]};
function planBoom(i,W){
  const einde=eindigt(i),e=einde&&(vorm!='tijd')?1:0,wortel=einde?vanWie(i,W):i,spook=[];
  const sm=W<500,tijd=vorm=='tijd',draai=om&&!tijd&&!document.body.classList.contains('druk'),std=sm?3:tijd?3:W>=1150?5:W>=740?4:3,max=sm?4:tijd?5:W>=1150?7:W>=1000?6:5,d=einde?N[i][G]-N[wortel][G]:Math.max(2,Math.min(max,diep||std)),it=[],as=[],kop=[];
  const {gen,D}=ontvouw(wortel),eindeb=Math.max(0,D-d),b=Math.min(vanaf,eindeb),mid=l=>l.sort((x,y)=>x-y)[l.length>>1];
  // links beginnen de takken die verder teruggaan. Hun kind staat er zonder naam voor, als lijn die van links komt
  const begin=b?gen[b].filter(t=>t.o.some(q=>q.o.length)):gen[0],op=t=>t.k-b<d?t.o:[];
  const weg=einde?pad(i):[],zet=(t,q)=>{it.push({i:t.p,s:t.s,ks:t.par?t.par.s:'',k:t.k-b+e,hier:einde&&t.p==i,naast:einde&&!weg.includes(t.p),kind:t.par?t.par.p:-1,dub:t.dub,rest:!t.dub&&t.k-b==d&&AANTAL(t.p),los:0,...q})};let H,c=0,n=0;
  if(tijd){
    const rij=[],f=t=>{const o=op(t);o[0]&&f(o[0]);rij.push([t,n++]);o[1]&&f(o[1])};begin.forEach(t=>{f(t);n+=.4});
    const a=Math.min(...rij.map(([t])=>N[t.p][J]))-4,e_=Math.max(...rij.map(([t])=>eind(t.p)))+4,l=4,X=j=>l+(j-a)/(e_-a)*(W-2*l),h=sm?50:40;
    const st=[10,20,25,50,100,200].find(s=>s/(e_-a)*W>(sm?52:64))||500;for(let j=Math.ceil(a/st)*st;j<=e_;j+=st){as.push(X(j));kop.push([X(j),j])}
    rij.forEach(([t,m])=>{const x=X(N[t.p][J]),e=X(eind(t.p)),br=(sm?7.2:7.6)*(kortNaam(t.p).length+12);zet(t,{x,y:32+m*h,w:e-x,tx:x+br>W?Math.min(0,W-x-br):0,r:x+br>W,o:1})});H=32+n*h}
  else if(sm){
    // omgedraaid staan de ouders boven hun kind, en de persoon zelf helemaal onderaan
    const f=t=>{const k=t.k-b+e,hier=einde&&t.p==i,x=k?(k-1)*26+22:1,zelf=()=>zet(t,{x,y:k||draai&&!b?n++*58+30:n*58-8,w:0,tx:6,o:k||draai&&!b?1:0,los:!ouders(t.p).length&&t.p!=i}),leeg=()=>{const y=(n+(draai?2:-1))*58+30;for(const q of [0,1])spook.push([k*26+22,n++*58+30+(draai?q?4:14:q?-14:-4),x,y])};
      if(draai){op(t).forEach(f);if(hier)leeg();zelf()}else{zelf();if(hier)leeg();op(t).forEach(f)}};begin.forEach(t=>{f(t);n+=.3});H=n*58+20}
  else{
    c=(W-26)/(d+2*e);const h=d>4?45:einde?56:50,f=t=>{const k=t.k-b+e,ys=op(t).map(f),y=ys.length?(ys[0]+ys.at(-1))/2:n++*h+(e?52:34);zet(t,{x:k?26+(k-1)*c:0,y,w:k?c:26,tx:14,o:k?1:0,los:!ouders(t.p).length&&!(e&&t.p==i),c});if(e&&t.p==i)for(const q of [-30,30])spook.push([26+k*c+14,y+q,26+k*c,y]);return y};
    begin.forEach(t=>{f(t);n+=.35});H=n*h+(e?64:30);
    if(e)kop.push([40+(d+1)*c,'Einde van deze tak','nog niet gevonden',c-22]);
    for(let k=1;k<=Math.min(d,D-b)+e;k++){const g=N[wortel][G]-1+b+k-e;kop.push([40+(k-1)*c,'rond '+Math.round(mid(it.filter(t=>t.k==k).map(t=>N[t.i][J]))/10)*10,!g?'Roger zelf':!i&&['','ouders','grootouders','overgrootouders','betovergrootouders'][g]||n1(g,'generatie','generaties')+' terug',c-22])}}
  return {i,it,as,kop,H,d,max,tijd,sm,om:draai&&!sm,b,eindeb,c,D,einde,wortel,spook}}

function maakPodium(el){
  const NSV='http://www.w3.org/2000/svg',svg=el.appendChild(document.createElementNS(NSV,'svg')),ga_=svg.appendChild(document.createElementNS(NSV,'g')),gl=svg.appendChild(document.createElementNS(NSV,'g')),spoken=el.appendChild(document.createElement('div')),el_=new Map;spoken.className='spoken';let raf=0,m=0,p=null;
  const lijn=(cl,i)=>{const p=document.createElementNS(NSV,'path');p.setAttribute('class',cl);p.style.stroke=kleur(i);gl.append(p);return p};
  // buiten beeld hoeft niets te bewegen: een kolom kan honderden mensen lang zijn
  function verf(alle){for(const e of el_.values()){if(!alle&&!e.z)continue;const a=e.nu;e.a.style.transform=`translate(${p.om?-a.x-a.tx:a.x+a.tx}px,${a.y}px)`;e.a.style.opacity=a.o;
      const s=e.sm,ew=a.w;const b0=e.k&&!s&&Math.abs(a.y-(el_.get(e.ks)?.nu.y??a.y))>1?Math.min(8*(1-m),ew):0;e.bar.setAttribute('d',ew>1?`M${a.x+b0} ${a.y}h${Math.max(0,ew-b0)}${e.los&&m<.5?`m3 0a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0`:''}`:'M0 0');e.bar.style.strokeWidth=(e.k<2?2.6:e.k<3?2.1:1.6)*(1-m)+m*5;e.bar.style.opacity=e.k||e.vaag?a.o:s&&m<.5?0:1;
      const c=el_.get(e.ks);if(!c){e.arm.setAttribute('d','M0 0');continue}
      const q=c.nu,bx=s&&!e.tijd?q.x:(q.x+q.w)*(1-m)+q.x*m,dy=a.y-q.y,r=Math.min(9*(1-m),Math.abs(dy)/2),g=Math.sign(dy);
      e.arm.setAttribute('d',`M${bx} ${q.y}V${a.y-g*r}`+(r>.3?`Q${bx} ${a.y} ${bx+r} ${a.y}H${Math.max(bx+r,a.x)}`:`V${a.y}`));e.arm.style.strokeWidth=(e.k<2?2.6:e.k<3?2.1:1.6)*(1-m*.35);e.arm.style.opacity=a.o}}
  const weg=(s,e)=>{e.a.remove();e.bar.remove();e.arm.remove();el_.delete(s)};
  // waar staat, na het schuiven, wat nu midden op het scherm staat? Die persoon, of anders dezelfde tak
  function houvast(nieuw,midden){const zoek=t=>{if(nieuw.has(t.s))return nieuw.get(t.s);if(t.k-p.b<1){for(const q of t.o){const r=zoek(q);if(r)return r}return null}for(;t;t=t.par)if(nieuw.has(t.s))return nieuw.get(t.s);return null};
    for(const [s,e] of [...el_].filter(([,e])=>!e.vaag||!e.weg).sort((a,b)=>Math.abs(a[1].nu.y-midden)-Math.abs(b[1].nu.y-midden))){const t=vouw.op.get(s),r=t&&zoek(t);if(r)return r.y-e.nu.y}return 0}
  function zet(i,meteen){
    const W=el.clientWidth,was=p;p=planBoom(i,W);const nieuw=new Map(p.it.map(t=>[t.s,t])),mdoel=p.tijd?1:0,m0=el_.size?m:mdoel,zelfde=was&&was.i==i&&el_.size,druk=document.body.classList.contains('druk');
    // bij schuiven komt wat nieuw is van de kant waar je naartoe gaat, over een korte afstand
    const stap_=zelfde&&was.tijd==p.tijd&&was.sm==p.sm?p.b-was.b:0,vlot=meteen||stil()||document.hidden,duw=p.tijd||p.sm?0:Math.sign(stap_)*44;
    const s0=scrollY,top=el.getBoundingClientRect().top;let s1=s0;if(!druk&&el_.size)if(zelfde)s1=nieuw.einde?s0:s0+houvast(nieuw,innerHeight*.55-top);else if(innerWidth>900)s1=0;if(!druk&&naarY!=null)s1=naarY;
    el.classList.toggle('tijd',p.tijd);el.classList.toggle('sm',p.sm);el.classList.toggle('om',p.om);el.classList.toggle('veel',p.it.length>150);svg.setAttribute('width',W);svg.setAttribute('height',p.H);el.style.height=p.H+'px';
    // de pagina springt mee en de boom in tegengestelde richting: op het scherm blijft alles staan, en daarna pas glijdt het
    if(s1!=s0){scrollTo(0,Math.max(0,s1));const ds=scrollY-s0;for(const e of el_.values())e.nu.y+=ds}
    const boven=-el.getBoundingClientRect().top,ziet=y=>y>boven-160&&y<boven+innerHeight+160;
    ga_.innerHTML=p.as.map(x=>`<path class="as" d="M${x} 0V${p.H}"/>`).join('')+p.spook.map(([x,y,a,b])=>`<path class="arm stip spook" style="stroke:${kleur(i)}" d="M${a} ${b}V${y-Math.sign(y-b)*9}Q${a} ${y} ${a+9} ${y}H${x}"/>`).join('');
    spoken.innerHTML=p.spook.map(([x,y],q)=>`<span class="spook" style="${p.om?'right':'left'}:${x}px;top:${y}px;max-width:${p.sm?W-x-10:p.c-14}px"><b>${q?'Moeder':'Vader'}</b> niet gevonden</span>`).join('');
    for(const [k,e] of el_)if(!nieuw.has(k)){if(!stap_||vlot||e.weg||!ziet(e.nu.y)&&!ziet(el_.get(e.ks)?.nu.y??-1e9)){weg(k,e);continue}
      Object.assign(e,{weg:1,vaag:1,z:1,van:{...e.nu},naar:{...e.nu,x:e.nu.x-duw,o:0}});e.a.inert=true}
    for(const t of p.it){let e=el_.get(t.s);const pers=N[t.i];
      if(!e){e={a:el.appendChild(document.createElement('a')),arm:lijn('arm',t.i),bar:lijn('bar',t.i)};const c=!stap_&&el_.get(t.ks);e.nu=c?{...c.nu,o:0,w:0,x:c.nu.x+c.nu.w}:{x:t.x+duw,y:t.y,w:t.w,tx:t.tx,o:0};e.vaag=!!stap_;el_.set(t.s,e);e.a.className='kn';e.a.dataset.s=t.s}
      else if(e.weg){e.weg=0;e.a.inert=false}else if(!stap_)e.vaag=0;
      Object.assign(e,{i:t.i,k:t.k,ks:t.ks,kind:t.kind,los:t.los,sm:p.sm,tijd:p.tijd,naar:{x:t.x,y:t.y,w:t.w,tx:t.tx,o:t.o},van:{...e.nu}});e.z=0;
      e.a.href='#/boom/'+pers[ID];e.a.style.setProperty('--tak',kleur(t.i));e.a.tabIndex=t.o?0:-1;e.a.classList.toggle('kern',!t.k&&!p.einde);e.a.classList.toggle('re',!!t.r);e.a.classList.toggle('hier',!!t.hier);for(const q of [e.a,e.arm,e.bar])q.classList.toggle('naast',!!t.naast);if(t.hier)e.a.setAttribute('aria-current','page');else e.a.removeAttribute('aria-current');
      e.a.style.maxWidth=t.c?t.c-22+'px':p.sm&&!p.tijd?W-t.x-10+'px':'';
      const nm=p.d>4&&!p.sm&&!p.tijd&&W/p.d<190&&/^\p{L}/u.test(pers[V])&&pers[TK]!=ADEL?pers[V][0]+'. '+pers[NM]:kortNaam(t.i);
      // in smalle kolommen en op de tijdlijn staan de namen al dicht genoeg op elkaar, dus daar geen teken voor man of vrouw
      const h=`${!p.tijd&&(p.sm||t.c>215)?`<b class="met"><u>${esc(nm)}</u>${mv(t.i)}</b>`:`<b>${esc(nm)}</b>`}<span>${esc(jaren(t.i,!p.tijd&&(p.sm||t.c>215)))||'geen data'}${t.hier&&p.tijd?' <em>hier stopt deze tak</em>':t.dub?' <em>ook elders</em>':t.rest?` <em>+ ${dui(t.rest)}</em>`:''}</span><i class="vh">${esc((nm==naam(t.i)?'':naam(t.i)+', ')+relatie(t.i))}</i>`;if(e.h!=h)e.a.innerHTML=e.h=h;
      e.arm.classList.toggle('stip',t.kind>=0&&los(t.kind,t.i));e.bar.classList.toggle('stip',p.tijd&&(/^(±|$)/.test(pers[GB])||!pers[D]))}
    // wie in beeld is of komt, beweegt mee, en ook wie erbuiten staat maar zijn lijn erdoor heeft lopen
    const raakt=(a,b)=>Math.max(a,b)>boven-160&&Math.min(a,b)<boven+innerHeight+160;
    for(const e of el_.values()){const q=el_.get(e.ks);if(!e.weg)e.z=raakt(e.van.y,q?q.van?.y??q.nu.y:e.van.y)||raakt(e.naar.y,q?.naar?q.naar.y:e.naar.y)}
    cancelAnimationFrame(raf);const klaar=()=>{for(const [s,e] of el_)if(e.weg)weg(s,e);else{e.nu={...e.naar};e.vaag=0}m=mdoel;verf(1)};
    if(vlot){klaar();return p}
    for(const e of el_.values())if(!e.z)e.nu={...e.naar};verf(1);
    const t0=performance.now(),dur=stap_?950:620,stap=n=>{const u=Math.min(1,(n-t0)/dur),e=stap_?u*u*u*(u*(6*u-15)+10):1-Math.pow(1-u,3.4);m=m0+(mdoel-m0)*e;
      for(const q of el_.values())if(q.z)for(const k in q.naar)q.nu[k]=k!='o'?q.van[k]+(q.naar[k]-q.van[k])*e:q.naar.o?Math.min(1,q.van.o+Math.max(0,(u-(stap_?.5:.25))/(stap_?.45:.6))):q.van.o*Math.max(0,1-u/(stap_?.28:1));verf();if(u<1)raf=requestAnimationFrame(stap);else klaar()};raf=requestAnimationFrame(stap);return p}
  // wie je aanwijst, licht op tot bij de persoon vooraan
  const licht=s=>{el.classList.toggle('licht',s!=null);const aan=new Set;for(let k=s;k!=null&&el_.has(k);k=el_.get(k).ks)aan.add(k);for(const [k,e] of el_)for(const q of [e.a,e.arm,e.bar])q.classList.toggle('aan',aan.has(k));const w=$('.wie');if(!w)return;if(s==null||!el_.has(s)){w.innerHTML=w.dataset.leeg;return}
    const {i,kind}=el_.get(s);w.innerHTML=`<b>${esc(naam(i))}</b> ${esc(relatie(i))}${N[i][G]>5&&kind>=0?`, ${vrouw(i)?'moeder':'vader'} van ${esc(kortNaam(kind))}`:''}`};
  el.addEventListener('pointerover',e=>{const a=e.target.closest('.kn');if(a&&e.pointerType=='mouse')licht(a.dataset.s)});el.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('.kn'))licht(null)});
  el.addEventListener('focusin',e=>e.target.matches('.kn:focus-visible')&&licht(e.target.dataset.s));el.addEventListener('focusout',()=>licht(null));
  // opzij vegen: op een touchpad schuift het per generatie, met een vinger per blad
  let som=0,toen=0,vast=null;el.addEventListener('wheel',e=>{if(!p?.eindeb||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.5)return;e.preventDefault();const t=performance.now();if(t-toen>400&&Math.abs(som)<90)som=0;som+=e.deltaX;if(Math.abs(som)>90&&t-toen>260){schuif(Math.sign(som)*(om?-1:1),1);som=0;toen=t}},{passive:false});
  el.addEventListener('touchstart',e=>{vast=e.touches.length==1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  el.addEventListener('touchend',e=>{if(!vast||!p?.eindeb)return;const t=e.changedTouches[0],x=t.clientX-vast[0],y=t.clientY-vast[1];vast=null;if(Math.abs(x)>60&&Math.abs(x)>2.2*Math.abs(y))schuif(-Math.sign(x)*(om?-1:1)*Math.max(1,p.d-1))},{passive:true});
  return {zet,el,get p(){return p}}}

// alles over één persoon
function portret(i){
  const p=N[i],pt=partner(i),l=leeftijd(i),z=zeker(i),bz=(GEZ[i]||[]).filter(k=>!k[3]),br=bronnen(i),ad=p[TK]==ADEL,pk=plaats(i),bel=beleefde(i),rij=(a,b)=>b?`<dt>${a}</dt><dd>${b}</dd>`:'';
  const lk=(q,t)=>`<a href="#/boom/${N[q][ID]}">${esc(t||naam(q))}</a>`,opl=(s,pl)=>[s&&esc(datum(s)),pl&&`<span class="pl">${esc(pl)}</span>`].filter(Boolean).join(', ');
  const voor=ad?'':p[V],na=ad?naam(i):p[NM];
  const a0=1330,b0=2000,st=ad?'':`<div class="leven" aria-hidden="true"><i style="left:${(p[J]-a0)/(b0-a0)*100}%;width:${Math.max(.8,(Math.min(b0,eind(i))-p[J])/(b0-a0)*100)}%"></i><span>${a0+70}</span><span>1600</span><span>1800</span><span>nu</span></div>`;
  return `<div class="portret-in" style="--tak:${kleur(i)}">
  <p class="band">${esc(relatie(i))}</p>
  <h1>${voor?`<span>${esc(voor)}</span> `:''}<span class="ach">${esc(na)}\u00a0${mv(i)}</span></h1>
  ${st}
  <dl class="feiten">${rij(DOOP.has(i)?'Gedoopt':'Geboren',opl(p[GB],p[GP])||(i<2?'':'onbekend'))}${rij('Overleden',opl(p[OV],p[OP]))}${rij('Leeftijd',l&&(l[1]?l[0]+' jaar':'ongeveer '+l[0]+' jaar'))}${pt?rij('Partner',(pt.p!=null?lk(pt.p):'onbekend')+(pt.h?`<small>gehuwd ${[pt.h[0]&&esc(opDatum(pt.h[0])),pt.h[1]&&'in '+esc(pt.h[1])].filter(Boolean).join(' ')}</small>`:'')):''}${rij(KI[i].length>1?'Kinderen':'Kind',KI[i].map(q=>lk(q)).join('<br>'))}${rij('Ouders',ouders(i).map(q=>lk(q)).join('<br>')||'nog niet gevonden')}${WP[i]?.[1]?rij('Lees meer',`<a href="https://${WP[i][1]}.wikipedia.org/wiki/${encodeURIComponent(WP[i][2].replace(/ /g,'_'))}" target="_blank" rel="noopener">Wikipedia</a>${WP[i][1]=='nl'?'':` <small>in het ${{en:'Engels',fr:'Frans',de:'Duits'}[WP[i][1]]}</small>`}`):''}${wegen(i)>1?rij('Verbanden',`langs ${dui(wegen(i))} wegen verwant met Roger<small>In de boom trouwden mensen met een gemeenschappelijke voorouder.</small>`):''}</dl>
  <div class="tegels"><a class="tegel" href="#/heel/${p[ID]}" aria-label="Toon in de hele boom">${silhouet(i)}<span>In de hele boom</span></a>${pk?`<a class="tegel" href="#/kaart/${encodeURIComponent(pk.n)}" aria-label="${esc(pk.n)} op de kaart">${lokaal(pk,`190 ${pk.y>90&&pk.y<850?pk.y-380:90} 860 760`)}<span>${esc(pk.n)}</span></a>`:''}</div>
  ${bz.length?`<details><summary>${n1(bz.length,'broer of zus','broers en zussen')}</summary><ul class="gezin">${bz.map(b=>`<li>${esc(b[0]=='Sn'?'Kind zonder voornaam':b[0])} <span>${esc(datum(b[1]))}${b[2]?', '+esc(b[2]):''}</span></li>`).join('')}</ul></details>`:''}
  ${bel.length?`<details><summary>${Hij(i)} maakte mee</summary><ul class="gezin toen">${bel.map(([j,t,o,ex])=>`<li><b>${j}</b> ${esc(t)} <span>${ex?'':'ongeveer '}${o} jaar oud</span></li>`).join('')}</ul></details>`:''}
  <details${p[NOTA]?' open':''}><summary class="zk zk-${z=='-'?'n':z}">${zekerheid(i)[0]}</summary><p>${zekerheid(i)[1]}</p>${p[NOTA]?`<p>${esc(p[NOTA])}.</p>`:''}${br.length?`<p>Bron: ${br.join(', ')}.</p>`:''}${ad&&pk&&!p[SRC].includes('WD')?`<p>De plaats komt van <a href="https://www.wikidata.org/wiki/${WP[i][0]}" target="_blank" rel="noopener">Wikidata</a>.</p>`:''}${p[RUW]?`<p class="ruw">Zo staat het in het bestand van Roger: <q>${esc(p[RUW])}</q></p>`:''}</details>
  </div>`}

const kruim=i=>`${N[i][K]>=0?`<a class="knop klein taks" href="#/boom/${N[N[i][K]][ID]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>Naar ${esc(voorNaam(N[i][K]))}, ${vrouw(i)?'haar':'zijn'} kind</a>`:''}<nav class="kruim" aria-label="Weg vanaf Roger"><ol>${pad(i).reverse().map((q,n,a)=>`<li style="--tak:${kleur(q)}">${n<a.length-1?`<a href="#/boom/${N[q][ID]}" title="${esc(naam(q))}">${esc(n&&N[q][TK]!=ADEL?N[q][V].split(' ')[0]:kortNaam(q))}</a>`:`<b aria-current="page">${esc(kortNaam(q))}</b>`}</li>`).join('')}</ol></nav>`;
// wie je bekijkt, staat altijd in beeld in de weg naar Roger
const kruimZicht=()=>{const kr=$('.kruim');kr.scrollLeft=om?0:kr.scrollWidth};
// verder terug of weer dichterbij. Het adres volgt mee, zodat Terug en herladen je op dezelfde plaats zetten
function schuif(n,los){const {b,eindeb}=podium.p,q=Math.max(0,Math.min(eindeb,b+n));if(q==b)return;stap(los,'#/boom/'+N[podium.i][ID]+(q?'/'+(q+1):''));vanaf=q;boom(podium.i);$('.verder output').textContent=$('.verder input').getAttribute('aria-valuetext')}
function boom(i,meteen){
  if(!podium||!podium.el.isConnected){
    main.className='p-boom';main.innerHTML=`<div class="kruimvak"></div><div class="boomvak"><aside class="portret" aria-live="polite"></aside><section class="rechtervak" aria-label="Voorouders"><div class="werk boombalk"><div class="wissel" role="group" aria-label="Vorm"><button data-v="tafel">Stamtafel</button><button data-v="tijd">Tijdlijn</button></div><div class="diep" role="group" aria-label="Aantal generaties naast elkaar"><button data-d="-1" aria-label="Een generatie minder">−</button><output></output><button data-d="1" aria-label="Een generatie meer">+</button></div>${omKnop}
    <div class="verder" role="group" aria-label="Oudere en jongere generaties"><button class="ico" data-verder="-1" aria-label="Jongere generaties"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg></button><input type="range" min="0" step="1" aria-label="Welke generaties"><button class="knop klein" data-verder="1">Oudere generaties ${pijl}</button><output class="vh"></output></div>
    <p class="wie" data-leeg=""></p><div class="kolommen" aria-hidden="true"></div></div><div class="podium"></div><p class="leg"><span><svg width="34" height="8" aria-hidden="true"><path d="M1 4h32"/></svg>gevonden in een akte of andere stamboom</span><span><svg width="34" height="8" aria-hidden="true"><path d="M1 4h32" stroke-dasharray="4 5"/></svg>nog niet bevestigd</span><span><b>°</b> geboren&ensp;<b>~</b> gedoopt&ensp;<b>†</b> overleden</span><span data-meer><b>+ 12</b> zoveel voorouders nog verder terug</span><span data-ver><b>ook elders</b> langs twee kanten voorouder, met zijn ouders op de andere plaats</span><span data-ver><span data-kant></span> staan enkel de takken die verder teruggaan.</span></p></section></div>`;
    podium=maakPodium($('.podium'));$('.verder input').oninput=e=>schuif(+e.target.value-podium.p.b,1)}
  if(podium.i!==i){$('.kruimvak').innerHTML=kruim(i);kruimZicht();$('.portret').innerHTML=portret(i);$('.portret').scrollTop=0;onthoud(i)}
  podium.i=i;const p=podium.zet(i,meteen),w=$('.wie'),n=AANTAL(i),van=N[i][G]+p.b,tot=Math.min(van+p.d-1,N[i][G]-1+p.D),wie=esc(kortNaam(i));podium.d=p.d;
  w.dataset.leeg=!n?`<b>Hier stopt deze tak.</b> De ouders van ${wie} zijn nog niet gevonden.${p.wortel!=i?` Je ziet de tak waar ${Hij(i).toLowerCase()} bij hoort.`:''}`:p.b?`<b>${van} tot ${tot} generaties terug</b>, ${dui(new Set(p.it.filter(t=>t.k).map(t=>t.i)).size)} voorouders van ${wie}. Kies een naam om één tak te volgen.`:`<b>${dui(n)}</b> ${n==1?'voorouder':'voorouders'} van ${wie}. ${p.eindeb?'Kies een naam om één tak te volgen, of ga naar de oudere generaties.':'Kies een naam om verder terug te gaan.'}`;w.innerHTML=w.dataset.leeg;
  $('.kolommen').innerHTML=p.kop.map(([x,a,t,br])=>t?`<span style="${p.om?'right':'left'}:${x}px;width:${br}px"><b>${a}</b>${t}</span>`:`<span class="jr" style="left:${x}px">${a}</span>`).join('');$('.kolommen').hidden=!p.kop.length;$('.werk .om').hidden=p.tijd;$('[data-kant]').textContent=p.sm?'Vooraan':om?'Rechts':'Links';
  $$('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==vorm));$('.diep output').textContent=p.d+' generaties';$('[data-d="-1"]').disabled=p.d<=2;$('[data-d="1"]').disabled=p.d>=p.max;$('.diep').hidden=p.einde;$$('.leg [data-meer]').forEach(e=>e.hidden=!p.it.some(t=>t.rest));$$('[data-ver]').forEach(e=>e.hidden=!p.b);
  const vd=$('.verder'),r=$('input',vd),[terug,verder]=$$('button',vd);vd.hidden=!p.eindeb||p.einde;r.max=p.eindeb;r.value=p.b;r.setAttribute('aria-valuetext',van+' tot '+tot+' generaties terug');vulLijn(r);
  if(document.activeElement==verder&&p.b>=p.eindeb||document.activeElement==terug&&!p.b)r.focus();terug.disabled=!p.b;verder.disabled=p.b>=p.eindeb;
  $('.boombalk').style.setProperty('--op',(innerWidth<=620?vd.offsetTop-8:0)+'px');glijd(main)}
