// Poster van de hele familie op A0 (1189 x 841 mm), zonder de adel.
// Gebruik: python3 -m http.server 4399 in de map van de site, dan: NODE_PATH=$(npm root -g) node scripts/poster.js [uit.pdf]
const {chromium}=require('playwright');
(async()=>{
  const uit=process.argv[2]||'stamboom-caerels-poster.pdf',b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}});
  await p.goto((process.env.SITE||'http://localhost:4399')+'/#/namen');await p.waitForFunction(()=>typeof FAM!='undefined'&&document.fonts.status=='loaded');
  await p.evaluate(()=>{document.title='Stamboom Caerels, poster'});
  const n=await p.evaluate(()=>{
    // alles in mm; 1 mm is 1 eenheid in de svg
    const W=1189,H=841,ML=26,MR=20,MT=78,MB=30,eerst=new Set(),rij=[];
    const maak=(i,k)=>{const dubbel=eerst.has(i);eerst.add(i);const t={i,k,dubbel,o:[]};rij.push(t);if(!dubbel)t.o=ouders(i).filter(q=>N[q][TK]!=ADEL).map(q=>maak(q,k+1));return t};
    const w=maak(0,0),max=Math.max(...rij.map(t=>t.k));let r=0;
    // elke tak krijgt haar eigen rijen; een ouder staat tussen zijn eigen ouders. Stopt een tak al dicht bij Roger, waar de
    // letters groot zijn, dan krijgt ze meer rijen: anders staan die namen over elkaar
    const f=t=>{const y=t.o.map(f);if(y.length)return t.y=(y[0]+y.at(-1))/2;const g=[7,6,5,4.4,3.6,1.6][t.k]||1;t.y=r+(g-1)/2;r+=g;return t.y};f(w);
    const h=(H-MT-MB)/r;
    // smalle kolommen dicht bij Roger, waar weinig namen staan, brede waar het druk is
    const br=[];for(let k=0;k<=max;k++)br.push(k<3?.92:k>16?.8:1);const som=br.reduce((a,b)=>a+b,0),x=[ML];br.forEach((b,k)=>x.push(x[k]+b/som*(W-ML-MR)));
    const Y=t=>MT+(t.y+.5)*h,fs=k=>[9,7,5.6,4.6,3.6,2.8][k]||Math.min(2.35,h*.92);
    let L='',T='';
    for(const t of rij){const k=t.k,X=x[k],y=Y(t),c=kleur(t.i),b=Math.max(.22,1.5-k*.2),F_=fs(k),br_=x[k+1]-X,e=X+br_-5;
      L+=`<path d="M${X} ${y}H${t.o.length?e:X+br_-3}" stroke="${c}" stroke-width="${b}"/>`;
      t.o.forEach(o=>{const oy=Y(o),d=Math.min(2.4,Math.abs(oy-y)/2),s=Math.sign(oy-y);L+=`<path d="M${e} ${y}${s?`V${oy-s*d}Q${e} ${oy} ${e+d} ${oy}`:''}H${x[k+1]}" stroke="${kleur(o.i)}" stroke-width="${Math.max(.22,1.5-(k+1)*.2)}"${los(t.i,o.i)?' stroke-dasharray="1.6 1.4"':''}/>`});
      const nm=k<5?naam(t.i):kortNaam(t.i),j=t.dubbel?'staat elders':jaren(t.i),bx=br_-(t.o.length?6.5:4);
      T+=`<text x="${X+.8}" y="${y-F_*.28}" font-size="${F_}" data-b="${bx}"><tspan class="n">${esc(nm)}</tspan>${j?`<tspan class="j" dx="${F_*.4}"${k<5?` x="${X+.8}" dy="${F_*1.12}" font-size="${F_*.72}"`:''}>${esc(j)}</tspan>`:''}</text>`}
    const jr=Array.from({length:max+1},(_,k)=>{const j=rij.filter(t=>t.k==k).map(t=>N[t.i][J]);return [Math.min(...j),Math.max(...j)]});
    const kop=jr.map(([a,b],k)=>k<1?'':`<text x="${x[k]+.8}" y="${MT-7}" class="g"><tspan>${k<5?['','Ouders','Grootouders','Overgrootouders','Betovergrootouders'][k]:k+' generaties terug'}</tspan><tspan x="${x[k]+.8}" dy="4" class="j">${a==b?'± '+a:`${a} tot ${b}`}</tspan></text>`).join('');
    document.head.insertAdjacentHTML('beforeend',`<style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0!important;padding:0!important;background:#fbf9f6!important}body>*{display:none!important}body>#poster{display:block!important;width:${W}mm;height:${H}mm}#poster rect{stroke:none}#poster path{fill:none;stroke-linecap:butt}#poster text{font-family:var(--tekst);fill:#1a1614;stroke:none;paint-order:normal}#poster .n{font-weight:600}#poster .j{fill:#5d544c;font-weight:400}#poster .g{font-size:3.2px;font-weight:600}#poster .t{font-family:var(--kop);font-weight:800;font-size:44px;text-transform:uppercase;letter-spacing:.3px}#poster .v{font-size:4.6px;fill:#4a423b}</style>`);
    document.body.insertAdjacentHTML('beforeend',`<svg id="poster" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fbf9f6"/>
      <text class="t" x="${ML}" y="52">Stamboom <tspan style="fill:var(--t0)">Caerels</tspan></text>
      <g>${kop}</g><g>${L}</g><g id="namen">${T}</g>
      <text class="v" x="${ML}" y="${H-13}">De voorouders van Roger Caerels: ${dui(eerst.size-1)} mensen in ${max+1} generaties. Bovenaan staat telkens de vader, onderaan de moeder.</text>
      <text class="v" x="${W-MR}" y="${H-13}" text-anchor="end">Een streepjeslijn is nog niet bevestigd. Bronnen en uitleg: victorvansande.github.io/stamboom</text></svg>`);
    // te lange namen smaller zetten in plaats van ze over de volgende lijn te laten lopen
    let krap=0;for(const t of document.querySelectorAll('#namen text')){const b=t.getBBox(),m=+t.dataset.b;if(b.width>m){krap++;const s=m/b.width;t.setAttribute('font-size',t.getAttribute('font-size')*Math.max(.62,s))}}
    return {mensen:eerst.size,rijen:Math.round(r),rijhoogte:h.toFixed(2),krap,generaties:max+1}});
  console.log(n);await p.evaluate(()=>document.fonts.ready);await p.pdf({path:uit,width:'1189mm',height:'841mm',printBackground:true,preferCSSPageSize:true,pageRanges:'1'});await b.close()})();
