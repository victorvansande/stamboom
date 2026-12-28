// Adressen, zoeken, licht en donker, afdrukken, meenemen. De weergaven staan in veld.js, boom.js en paginas.js.
let vorig='',vorigI=0;
// Terug, Vooruit en herladen brengen je naar waar je was: dezelfde plaats, dezelfde filter en dezelfde open rijen in een lijst
history.scrollRestoration='manual';
let getoond,wacht;
const bewaarPlek=()=>{clearTimeout(wacht);
  // na Terug staat het nieuwe adres er al voor de pagina getekend is: dan is wat er staat nog van de vorige
  if(location.hash==getoond)history.replaceState({y:scrollY,f:$('.p-namen input')?.value,s:$('.p-namen select')?.value,o:$('.p-namen [data-o][aria-pressed=true]')?.dataset.o,open:$$('.lijst details[open]>summary b').map(b=>b.textContent)},'')};
const straks=()=>{clearTimeout(wacht);wacht=setTimeout(bewaarPlek,200)};
for(const t of ['click','pagehide'])addEventListener(t,bewaarPlek,true);
for(const t of ['scroll','input','change','toggle'])addEventListener(t,straks,{capture:true,passive:true});
const adres=()=>{try{return decodeURIComponent(location.hash).split('/')}catch{return []}};
// de grond neemt de kleur van de tak aan waar je zit
const kleurGrond=i=>{const b=document.body;i<0?delete b.dataset.tak:b.dataset.tak=N[i][TK];requestAnimationFrame(zetThema)};
const zetThema=()=>{const e=document.createElement('i');e.style.color='var(--bg)';document.body.append(e);$('meta[name=theme-color]').content=getComputedStyle(e).color;e.remove()};
const lijntje=()=>{const a=$('.menu [aria-current]'),l=$('.lijntje');l.style.width=(a?a.offsetWidth-24:0)+'px';if(a)l.style.transform=`translateX(${a.offsetLeft+12}px)`};
function toon(){
  let [,w='start',id]=adres();if(!w)w='start';if(w=='stap')w='boom';if(w=='uitleg')w='verhalen';
  const i=IX.get(id)??(w=='boom'||w=='simpel'?0:vorigI),zelfde=vorig==w;
  if('speechSynthesis' in window)speechSynthesis.cancel();tip();kleurGrond(w=='boom'||w=='simpel'?i:-1);clearInterval(kaartT);kaartT=0;
  if(!(w=='boom'&&zelfde)){main.onclick=main.onkeydown=null;V1=null;if(w!='boom')podium=null}
  document.body.dataset.w=w;
  if(w!='simpel'&&vertel)stopVertel();if(w=='heel')heelPagina(id);else if(w=='kaart')kaartPagina(id);else if(w=='verhalen')verhalenPagina();else if(w=='namen')namenPagina(id);
  else if(w=='simpel')simpelPagina(i,zelfde&&N[i][G]<N[vorigI][G]?'terug':'');else if(w=='boom')boom(i);else{w='start';startPagina()}
  if(w=='boom'||w=='simpel'||(w=='heel'&&id))vorigI=i;
  $$('[data-w]:not(body)').forEach(a=>{const q=a.dataset.w;a.href='#/'+q+(q=='boom'||q=='simpel'?'/'+N[vorigI][ID]:'');q==w?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const ev=$('.eenvoudig');ev.textContent=w=='simpel'?(innerWidth<=760?'Volledig':'Volledige versie'):'Eenvoudig';if(w=='simpel')ev.href='#/boom/'+N[vorigI][ID];
  const y=history.state?.y;getoond=location.hash;
  if(y!=null||!zelfde||w!='boom')scrollTo(0,y||0);else if(innerWidth<=900)scrollTo({top:0,behavior:stil()?'auto':'smooth'});
  if(!zelfde&&!stil())main.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});
  glijd(main);lijntje();
  // de link waarop je klikte, is weg: zet wie met het toetsenbord of een schermlezer werkt bij de nieuwe inhoud
  if(vorig&&document.activeElement==document.body)main.focus({preventScroll:true});
  document.title=(w=='boom'||w=='simpel'?naam(i)+', ':w=='heel'?'De hele boom, ':w=='kaart'?'Kaart, ':w=='verhalen'?'Verhalen, ':w=='namen'?'Namen, ':'')+'Stamboom Caerels';vorig=w}

// klikken die op meer dan één pagina voorkomen
document.addEventListener('click',e=>{
  // een schakelaar met twee standen wisselt waar je ook klikt
  if(e.target.closest('.wissel')?.matches('.werk [aria-label=Vorm]')){vorm=vorm=='tafel'?'tijd':'tafel';bewaar('vorm',vorm);boom(podium.i);return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.d){diep=podium.d+ +d.d;bewaar('diep',diep);boom(podium.i)}
  else if(d.deel){deel(document.title,d.deel)}
  else if('druk' in d)print();
  else if(d.vraag)vraag(+d.vraag);
  else if(d.letter){letter=Math.max(.85,Math.min(1.45,+(letter+ +d.letter).toFixed(2)));bewaar('letter',letter);zetLetter()}
  else if(d.dag){dagOf+= +d.dag;toonDag()}
  else if(d.kiesKijk){kijk=+d.kiesKijk;bewaar('kijk',kijk);vb();toonDag()}
  else if(d.mee)meenemen(d.mee)});
document.addEventListener('change',e=>{if(e.target.matches('[data-kijk]')){kijk=+e.target.value;bewaar('kijk',kijk);boom(podium.i)}});

/* ---------- Zoeken ---------- */
const dl=$('#zoek'),q=$('#q');
const ZT=N.map((p,i)=>plat(naam(i)+' '+p[GB]+' '+p[GP]+' '+p[OV]+' '+p[OP]));
const zoekOpen=()=>{if(!dl.open)dl.showModal();q.select();zoek()};
function zoek(){const w=plat(q.value).split(/\s+/).filter(Boolean),r=w.join('').length<2?[]:N.map((p,i)=>i).filter(i=>w.every(s=>ZT[i].includes(s))).sort((a,b)=>(N[a][TK]==ADEL)-(N[b][TK]==ADEL)||N[a][G]-N[b][G]),h=document.body.dataset.w=='heel'?'#/heel/':document.body.dataset.w=='simpel'?'#/simpel/':'#/boom/';
  const rij=i=>`<li><a href="${h}${N[i][ID]}" style="--tak:${kleur(i)}"><b>${esc(naam(i))}</b><span>${esc(jaren(i,1))}</span><span>${esc(relatie(i))}</span></a></li>`,oud=laatst().map(k=>IX.get(k));
  $('#res').innerHTML=w.join('').length<2?(oud.length?'<li class="label">Laatst bekeken</li>'+oud.map(rij).join(''):'<li class="kln">Zoek op naam, jaar of plaats, bijvoorbeeld: caerels 1805.</li>'):r.slice(0,80).map(rij).join('')+(r.length>80?`<li class="kln">En nog ${r.length-80} anderen.</li>`:'')||'<li class="kln">Niets gevonden. Probeer enkel de familienaam, of een andere spelling.</li>';
  $('#telling').textContent=w.join('').length<2?'':r.length?n1(r.length,'persoon','mensen')+' gevonden':'Niets gevonden'}
$('#zoekknop').onclick=zoekOpen;q.oninput=zoek;
dl.addEventListener('keydown',e=>{const a=$$('#res a'),n=a.indexOf(document.activeElement);if(e.key=='Enter'&&document.activeElement==q){e.preventDefault();a[0]?.click()}if(e.key=='ArrowDown'){e.preventDefault();a[Math.min(a.length-1,n+1)]?.focus()}if(e.key=='ArrowUp'){e.preventDefault();n>0?a[n-1].focus():q.focus()}});
dl.addEventListener('click',e=>{if(e.target==dl||e.target.closest('#res a'))dl.close()});
$('#toeval').onclick=()=>{dl.close();const l=FAM.filter(i=>N[i][GB]&&N[i][G]>3);ga((document.body.dataset.w=='simpel'?'#/simpel/':'#/boom/')+N[l[Math.random()*l.length|0]][ID])};
addEventListener('keydown',e=>{if(e.key=='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();zoekOpen()}
  // pijltjes in de boom: links naar het kind, rechts naar de vader (of naar de moeder als hij niet bekend is)
  if(document.body.dataset.w=='boom'&&!dl.open&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!/INPUT|SELECT/.test(document.activeElement.tagName)&&podium){const p=N[podium.i],n={ArrowLeft:p[K],ArrowRight:ouders(podium.i)[0]}[e.key];if(n>=0){e.preventDefault();ga('#/boom/'+N[n][ID])}}});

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
addEventListener('beforeprint',()=>{$$('.gen details').forEach(d=>{d._o=d.open;d.open=true});if(!podium?.el.isConnected)return;document.body.classList.add('druk');const v=vorm,d=diep;vorm='tafel';diep=4;podium.el.style.width='1040px';podium.zet(podium.i,true);const h=podium.el.offsetHeight;podium.el.style.zoom=Math.min(1,560/h);podium.el._v=[v,d]});
addEventListener('afterprint',()=>{$$('.gen details').forEach(d=>{d.open=d._o});if(!podium?.el._v)return;[vorm,diep]=podium.el._v;document.body.classList.remove('druk');podium.el.style.width=podium.el.style.zoom='';podium.zet(podium.i,true)});

/* ---------- Meenemen: GEDCOM voor elk stamboomprogramma, of een lijst voor Excel ---------- */
function meenemen(soort){
  const M_=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],dt=s=>{const b=s.match(/^tussen (\d+) en (\d+)$/);if(b)return `BET ${b[1]} AND ${b[2]}`;const m=s.match(/(?:(\d\d)-)?(\d\d)-(\d{4})/),q=m?(m[1]?+m[1]+' ':'')+M_[m[2]-1]+' '+m[3]:jaar(s);return !q?'':(s.startsWith('±')?'ABT ':/^v[oó]+r/.test(s)?'BEF ':s.startsWith('na ')?'AFT ':'')+q};let t,n;
  // een regel mag hoogstens 255 tekens tellen, en de volgende gaat midden in een woord verder
  if(soort=='ged'){const noot=t=>t.match(/\S(?:.{0,198}\S)?(?=\S|$)/g).forEach((d,n)=>r.push((n?'2 CONC ':'1 NOTE ')+d)),al=N.map((p,i)=>i),r=['0 HEAD','1 SOUR StamboomCaerels','1 SUBM @U1@','1 GEDC','2 VERS 5.5.1','2 FORM LINEAGE-LINKED','1 CHAR UTF-8','1 LANG Dutch','0 @U1@ SUBM','1 NAME Stamboom Caerels'],fm=new Map;
    for(const i of al){const a=N[i][F],b=N[i][M],k=a+'+'+b;if(a>=0||b>=0)fm.has(k)?fm.get(k)[2].push(i):fm.set(k,[a,b,[i]])}
    const als=new Map;for(const [k,[a,b]] of fm)for(const q of [a,b])if(q>=0)als.set(q,(als.get(q)||[]).concat(k));const nr=new Map([...fm.keys()].map((k,n)=>[k,n+1])),fid=k=>'@F'+nr.get(k)+'@';
    for(const i of al){const p=N[i];r.push(`0 @I${p[ID]}@ INDI`,`1 NAME ${p[V]} /${p[NM]}/`,`1 SEX ${vrouw(i)?'F':'M'}`);for(const [k,d,pl] of [['BIRT',p[GB],p[GP]],['DEAT',p[OV],p[OP]]])if(d||pl){r.push('1 '+k);if(dt(d))r.push('2 DATE '+dt(d));if(pl)r.push('2 PLAC '+pl)}
      const eigen=p[F]+'+'+p[M];if(fm.has(eigen))r.push('1 FAMC '+fid(eigen));for(const k of als.get(i)||[])r.push('1 FAMS '+fid(k));noot(ZEKER[zeker(i)][1]+(p[NOTA]?' '+p[NOTA]:'')+(p[SRC].length?' Bron: '+p[SRC].map(s=>BR[s]?.[0]).filter(Boolean).join(', '):''))}
    for(const [k,[a,b,c]] of fm){r.push(`0 ${fid(k)} FAM`);if(a>=0)r.push(`1 HUSB @I${N[a][ID]}@`);if(b>=0)r.push(`1 WIFE @I${N[b][ID]}@`);for(const q of c)r.push(`1 CHIL @I${N[q][ID]}@`);const h=HUW[k];if(h){r.push('1 MARR');if(dt(h[0]))r.push('2 DATE '+dt(h[0]));if(h[1])r.push('2 PLAC '+h[1])}}
    r.push('0 TRLR');t=r.join('\r\n');n='stamboom-caerels.ged'}
  else{const c=s=>'"'+String(s??'').replace(/"/g,'""')+'"';t='\ufeff'+[['Nummer','Voornaam','Familienaam','Geboren','Plaats','Overleden','Plaats','Verwantschap met Roger','Vader','Moeder','Zekerheid van de ouders','Bronnen'],...N.map((p,i)=>i).map(i=>[N[i][ID],N[i][V],N[i][NM],N[i][GB],N[i][GP],N[i][OV],N[i][OP],(k=>{const o=kijk;kijk=0;const b=band(i);kijk=o;return b})(),N[i][F]>=0?naam(N[i][F]):'',N[i][M]>=0?naam(N[i][M]):'',ZEKER[zeker(i)][0],N[i][SRC].map(s=>BR[s]?.[0]).filter(Boolean).join(', ')])].map(r=>r.map(c).join(';')).join('\r\n');n='stamboom-caerels.csv'}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);meld(n+' is opgeslagen')}

let rt,rw=innerWidth,rh=innerHeight;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(document.body.classList.contains('druk'))return;const b=innerWidth!=rw;if(V1&&(b||Math.abs(innerHeight-rh)>120))V1.maat();if(b&&podium?.el.isConnected)boom(podium.i);glijd();lijntje();rw=innerWidth;rh=innerHeight},120)});
addEventListener('hashchange',toon);toon();zetModus();document.fonts.ready.then(()=>{glijd();lijntje()});window.speechSynthesis?.getVoices();
