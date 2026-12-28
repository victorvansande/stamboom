// Adressen, terug, zoeken, licht en donker, afdrukken. De weergaven staan in veld.js, boom.js en paginas.js.
let vorig='',vorigI=0;
// Terug, Vooruit en herladen brengen je naar waar je was: dezelfde plaats, dezelfde filter en dezelfde open rijen in een lijst
history.scrollRestoration='manual';
let getoond,wacht;
/* Elke stap krijgt een nummer (n). Ook wat je binnen een pagina doet is een stap: iemand aanwijzen, inzoomen op een tak, een plaats
   kiezen op de kaart. 'hier' is de pagina die dat kan: stand zegt waar je staat, en herstel zet je daar terug. Zo gaan de knop
   Terug op de site en die van de browser altijd één stap terug. */
let nr=history.state?.n??0,hier=null,vrij=false,naarY=null;const standen=[];
const bewaarPlek=()=>{clearTimeout(wacht);
  // na Terug staat het nieuwe adres er al voor de pagina getekend is: dan is wat er staat nog van de vorige
  if(location.hash!=getoond)return;const stand=hier?.stand;standen[nr]=JSON.stringify([getoond,stand]);
  history.replaceState({n:nr,y:scrollY,f:$('.p-namen input')?.value,s:$('.p-namen select')?.value,o:$('.p-namen [data-o][aria-pressed=true]')?.dataset.o,open:$$('.lijst details[open]>summary b').map(b=>b.textContent),stand},'')};
const straks=()=>{clearTimeout(wacht);wacht=setTimeout(bewaarPlek,200)};
for(const t of ['click','pagehide'])addEventListener(t,bewaarPlek,true);
for(const t of ['scroll','input','change','toggle','wheel','pointerup'])addEventListener(t,straks,{capture:true,passive:true});
// vlak voor een stap binnen dezelfde pagina. Wat je in één adem doet (los=1: zoomen, schuiven) telt als één stap
function stap(los,h){if(!(los&&vrij)){bewaarPlek();history.pushState({n:++nr},'',h);standen.length=nr}else if(h)history.replaceState(history.state,'',h);vrij=!!los;getoond=location.hash;zetTerug();straks()}
const terugKnop=$('#terug'),zetTerug=()=>{terugKnop.hidden=!nr&&document.body.dataset.w=='start'};
// één stap terug. Een stap die niets zou veranderen, telt niet mee
function terug(){bewaarPlek();if(!nr){ga('#/');return}let d=1;while(nr-d>0&&standen[nr-d]==standen[nr])d++;history.go(-d)}
terugKnop.onclick=terug;
addEventListener('popstate',()=>{if(location.hash!=getoond)return;
  // een link naar de pagina waar je al bent: die begint opnieuw
  if(!history.state){history.replaceState({n:nr},'');toon();return}
  nr=history.state.n??nr;vrij=false;hier?.herstel(history.state?.stand);zetTerug()});
const adres=()=>{try{return decodeURIComponent(location.hash).split('/')}catch{return []}};
// de grond neemt de kleur van de tak aan waar je zit
const kleurGrond=i=>{const b=document.body;i<0?delete b.dataset.tak:b.dataset.tak=N[i][TK];requestAnimationFrame(zetThema)};
const zetThema=()=>{const e=document.createElement('i');e.style.color='var(--bg)';document.body.append(e);$('meta[name=theme-color]').content=getComputedStyle(e).color;e.remove()};
const lijntje=()=>{const a=$('.menu [aria-current]'),l=$('.lijntje');l.style.width=(a?a.offsetWidth-24:0)+'px';if(a)l.style.transform=`translateX(${a.offsetLeft+12}px)`};
function toon(){
  // een nieuw adres is een nieuwe stap, na Terug of Vooruit staat het nummer er al
  if(history.state?.n!=null)nr=history.state.n;else if(getoond!=null){nr++;standen.length=nr}hier=null;vrij=false;naarY=history.state?.y??null;
  let [,w='start',id,plek]=adres();if(!w)w='start';if(w=='stap')w='boom';if(w=='uitleg')w='verhalen';
  const i=IX.get(id)??(w=='boom'||w=='simpel'?0:vorigI),zelfde=vorig==w;
  tip();kleurGrond(w=='boom'||w=='simpel'?i:-1);clearInterval(kaartT);kaartT=0;
  if(!(w=='boom'&&zelfde)){main.onclick=null;V1=null;if(w!='boom')podium=null}
  document.body.dataset.w=w;zetTerug();const zelfdeI=w=='boom'&&zelfde&&podium?.i===i;if(w=='boom')vanaf=plek>0?plek-1:0;
  if(w=='heel')heelPagina(id);else if(w=='kaart')kaartPagina(id);else if(w=='verhalen')verhalenPagina();else if(w=='namen')namenPagina(id);
  else if(w=='simpel')simpelPagina(i,zelfde&&N[i][G]<N[vorigI][G]?'terug':'');else if(w=='boom')boom(i);else{w='start';startPagina()}
  if(w=='boom'||w=='simpel'||(w=='heel'&&id))vorigI=i;
  $$('[data-w]:not(body)').forEach(a=>{const q=a.dataset.w;a.href='#/'+q+(q=='boom'||q=='simpel'?'/'+N[vorigI][ID]:'');q==w?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const ev=$('.eenvoudig');ev.textContent=w=='simpel'?(innerWidth<=620?'Volledig':'Volledige versie'):'Eenvoudig';if(w=='simpel')ev.href='#/boom/'+N[vorigI][ID];
  const y=naarY;naarY=null;getoond=location.hash;if(history.state?.n==null)history.replaceState({...history.state,n:nr},'');straks();
  if(y!=null||!zelfde||w!='boom')scrollTo(0,y||0);else if(innerWidth<=900||zelfdeI)scrollTo({top:0,behavior:stil()?'auto':'smooth'});
  if(!zelfde&&!stil())main.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});
  glijd(main);lijntje();
  // de link waarop je klikte, is weg: zet wie met het toetsenbord of een schermlezer werkt bij de nieuwe inhoud
  if(vorig&&document.activeElement==document.body)main.focus({preventScroll:true});
  document.title=(w=='boom'||w=='simpel'?naam(i)+', ':w=='heel'?'De hele boom, ':w=='kaart'?'Kaart, ':w=='verhalen'?'Verhalen, ':w=='namen'?'Namen, ':'')+'Stamboom Caerels';vorig=w}

// links en rechts wisselen, en onthouden
function draaiOm(){om=!om;bewaar('om',om?1:0);zetOm()}
// klikken die op meer dan één pagina voorkomen
document.addEventListener('click',e=>{
  // een schakelaar met twee standen wisselt waar je ook klikt
  if(e.target.closest('.wissel')?.matches('.werk [aria-label=Vorm]')){vorm=vorm=='tafel'?'tijd':'tafel';bewaar('vorm',vorm);om?vaag($('.podium'),()=>boom(podium.i,true)):boom(podium.i);return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('mail' in d)return mailOpen();
  if('om' in d&&podium?.el.isConnected){vaag(main,()=>{draaiOm();boom(podium.i,true);kruimZicht()});return}
  if(d.d){diep=podium.d+ +d.d;bewaar('diep',diep);boom(podium.i)}
  else if(d.verder)schuif(+d.verder*Math.max(1,podium.p.d-1));
  else if(d.letter){letter=Math.max(.85,Math.min(1.45,+(letter+ +d.letter).toFixed(2)));bewaar('letter',letter);zetLetter()}
  else if(d.dag){dagOf=d.dag=='0'?0:dagOf+ +d.dag;toonDag()}});

/* ---------- Zoeken ---------- */
const dl=$('#zoek'),q=$('#q');
const ZT=N.map((p,i)=>plat(naam(i)+' '+p[GB]+' '+p[GP]+' '+p[OV]+' '+p[OP]));
const zoekOpen=()=>{if(!dl.open)dl.showModal();q.select();zoek()};
// het toetsenbord van een gsm schuift over de pagina: het zoekvenster wordt dan zo laag als wat er vrij blijft
visualViewport?.addEventListener('resize',()=>{const v=visualViewport;if(v.scale<1.05)document.documentElement.style.setProperty('--zicht',v.height+'px')});
// wie zo heet, staat voor wie er enkel naar genoemd is (de dochter van Karel de Grote)
function zoek(){const w=plat(q.value).split(/\s+/).filter(Boolean),zo=i=>ZT[i].startsWith(w.join(' ')),r=w.join('').length<2?[]:N.map((p,i)=>i).filter(i=>w.every(s=>ZT[i].includes(s))).sort((a,b)=>zo(b)-zo(a)||(N[a][TK]==ADEL)-(N[b][TK]==ADEL)||N[a][G]-N[b][G]),h=document.body.dataset.w=='heel'?'#/heel/':document.body.dataset.w=='simpel'?'#/simpel/':'#/boom/';
  const rij=i=>`<li><a href="${h}${N[i][ID]}" style="--tak:${kleur(i)}"><b>${esc(naam(i))}${mv(i)}</b><span>${esc(jaren(i,1))}</span><span>${esc(relatie(i))}</span></a></li>`,oud=laatst().map(k=>IX.get(k));
  $('#res').innerHTML=w.join('').length<2?(oud.length?'<li class="label">Laatst bekeken</li>'+oud.map(rij).join(''):'<li class="kln">Zoek op naam, jaar of plaats, bijvoorbeeld: caerels 1805.</li>'):r.slice(0,80).map(rij).join('')+(r.length>80?`<li class="kln">En nog ${r.length-80} anderen.</li>`:'')||'<li class="kln">Niets gevonden. Probeer enkel de familienaam, of een andere spelling.</li>';
  $('#telling').textContent=w.join('').length<2?'':r.length?n1(r.length,'persoon','mensen')+' gevonden':'Niets gevonden'}
$('#zoekknop').onclick=zoekOpen;q.oninput=zoek;
dl.addEventListener('keydown',e=>{const a=$$('#res a'),n=a.indexOf(document.activeElement);if(e.key=='Enter'&&document.activeElement==q){e.preventDefault();a[0]?.click()}if(e.key=='ArrowDown'){e.preventDefault();a[Math.min(a.length-1,n+1)]?.focus()}if(e.key=='ArrowUp'){e.preventDefault();n>0?a[n-1].focus():q.focus()}});
dl.addEventListener('click',e=>{if(e.target==dl||e.target.closest('#res a'))dl.close()});
addEventListener('keydown',e=>{if(e.key=='/'&&!dl.open&&!ml.open&&!document.activeElement.matches('[type=search]')){e.preventDefault();zoekOpen()}
  // Escape sluit wat open staat op de hele boom of de kaart
  if(e.key=='Escape'&&!dl.open&&!ml.open&&hier&&nr>0&&JSON.parse(standen[nr-1]||'[0]')[0]==location.hash)terug();
  // pijltjes in de boom: links naar het kind, rechts naar de vader (of naar de moeder als hij niet bekend is). Omgedraaid net andersom
  if(document.body.dataset.w=='boom'&&!dl.open&&!ml.open&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!/INPUT|SELECT/.test(document.activeElement.tagName)&&podium){const p=N[podium.i],kant=om?-1:1,n={[-kant]:p[K],[kant]:ouders(podium.i)[0]}[{ArrowLeft:-1,ArrowRight:1}[e.key]];if(n>=0){e.preventDefault();ga('#/boom/'+N[n][ID])}}});

/* ---------- De stamboom doormailen ---------- */
const ml=$('#mail'),site=location.origin+location.pathname;
{const kop=encodeURIComponent('De stamboom van de familie Caerels'),brief_=encodeURIComponent(`Dag,\n\nOp deze pagina kan je de stamboom van de familie Caerels bekijken:\n${site}\n\nKlik op de link om hem te openen. De website is gemaakt door Victor Van Sande, kleinkind van Roger.\n\nGroeten`).replace(/%0A/g,'%0D%0A');
  $('[data-mail-app]').href=`mailto:?subject=${kop}&body=${brief_}`;$('[data-mail-web]').href=`https://outlook.live.com/mail/0/deeplink/compose?subject=${kop}&body=${brief_}`}
const mailOpen=()=>{$('[role=status]',ml).textContent='';ml.showModal()};
ml.addEventListener('click',e=>{if(e.target==ml)ml.close()});
$('[data-kopie]').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(site)}catch{
    // oudere browsers kopiëren enkel wat geselecteerd is
    const v=Object.assign(document.createElement('textarea'),{value:site});ml.append(v);v.select();ok=document.execCommand('copy');v.remove()}
  $('[role=status]',ml).textContent=ok?'De link is gekopieerd.':'Dat lukt hier niet. De link is '+site};

/* ---------- Licht en donker: een kleine eclips vanuit de knop ---------- */
const md=$('#modus'),donker=()=>document.documentElement.dataset.modus=='donker';
const zetModus=()=>{md.setAttribute('aria-label',donker()?'Lichte versie':'Donkere versie');zetThema();V1?.kleuren()};
let bezig=false;md.onclick=()=>{const W=document.documentElement,w=()=>{donker()?delete W.dataset.modus:W.dataset.modus='donker';bewaar('modus',donker()?'donker':'licht');zetModus()};
  if(bezig)return;if(!document.startViewTransition||stil())return w();bezig=true;const r=md.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),st=[];
  // de oppervlakte van de cirkel groeit gelijkmatig, zoals op het cv
  for(let i=0;i<=24;i++)st.push(((R+140)*Math.sqrt((1-Math.cos(Math.PI*i/24))/2)-140).toFixed(1)+'px');
  W.style.setProperty('--vx',x+'px');W.style.setProperty('--vy',y+'px');W.classList.add('eclips');
  const t=document.startViewTransition(w);t.ready.then(()=>W.animate({'--vr':st},{duration:1200,easing:'linear',fill:'both',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});t.finished.finally(()=>{W.classList.remove('eclips');bezig=false})};

/* ---------- Afdrukken: de stamtafel op één liggend blad ---------- */
addEventListener('beforeprint',()=>{$$('.gen details').forEach(d=>{d._o=d.open;d.open=true});if(!podium?.el.isConnected)return;document.body.classList.add('druk');const v=vorm,d=diep,b=vanaf;vorm='tafel';diep=4;vanaf=0;podium.el.style.width='1040px';podium.zet(podium.i,true);const h=podium.el.offsetHeight;podium.el.style.zoom=Math.min(1,560/h);podium.el._v=[v,d,b]});
addEventListener('afterprint',()=>{$$('.gen details').forEach(d=>{d.open=d._o});if(!podium?.el._v)return;[vorm,diep,vanaf]=podium.el._v;document.body.classList.remove('druk');podium.el.style.width=podium.el.style.zoom='';podium.zet(podium.i,true)});

let rt,rw=innerWidth,rh=innerHeight;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(document.body.classList.contains('druk'))return;const b=innerWidth!=rw;if(V1&&(b||Math.abs(innerHeight-rh)>120))V1.maat();if(b&&podium?.el.isConnected)boom(podium.i);glijd();lijntje();rw=innerWidth;rh=innerHeight},120)});
addEventListener('hashchange',toon);toon();zetModus();document.fonts.ready.then(()=>{glijd();lijntje()});
