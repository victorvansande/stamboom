// Schets voor een groot kader van 140 x 100 cm: acht generaties met naam en jaren, al de rest als takken.
// Voorstel van 29 dec 2026, nog niet gekozen. Server op 4399 nodig, en eenmalig (buiten de repo) npm i qrcode.
//   NODE_PATH=$(npm root -g):<map>/node_modules node scripts/kader.js licht|donker     maakt kader-<versie>.pdf in de huidige map
const {chromium}=require('playwright'),QR=require('qrcode');
(async()=>{const modus=process.argv[2]||'licht',b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:1000}});
await p.addInitScript(m=>localStorage.setItem('modus',m),modus);
await p.goto('http://localhost:4399/#/namen');await p.waitForFunction(()=>typeof FAM!='undefined');
const qr=QR.create('https://victorvansande.github.io/stamboom/',{errorCorrectionLevel:'M'}).modules;
const info=await p.evaluate(({m,q})=>{
 const KI_=K;const W=1400,H=1000,T=58,B=92,D=8,donkr=m=='donker',PAP=donkr?'#1d1916':'#f8f3ea',INK=donkr?'#efe9e2':'#1b1612',DIM=donkr?'#b3a99e':'#665c52';
 const br=[84,90,94,96,96,92,90,94],xs=[0,54];br.forEach((w,k)=>xs.push(xs[k+1]+w));
 let x=xs[D+1];for(let g=D+2;g<=60;g++){x+=g<=20?21-(g-D-2)*.75:g<=30?11:8.2;xs[g]=x}const sch=(W-52-xs[D+1])/(x-xs[D+1]);for(let g=D+2;g<=60;g++)xs[g]=xs[D+1]+(xs[g]-xs[D+1])*sch;
 const X=i=>xs[N[i][G]],fam=i=>N[i][TK]!=ADEL,kin=i=>KIN[i].filter(fam).sort((a,c)=>(N[a][S]=='m')-(N[c][S]=='m')),A=N.map(()=>0),Y_={};
 const tel=i=>A[i]=1+kin(i).reduce((s,k)=>s+tel(k),0);tel(0);
 const gew=i=>1+(N[i][G]<6?.7:N[i][G]<8?.25:0)+.022*Math.min(60,A[i]);
 const blad=i=>N[i][G]==D||!kin(i).length;let som=0;(function f(i){blad(i)?som+=gew(i):kin(i).forEach(f)})(0);
 const h=(H-T-B)/som;let r=T;
 const diep=(i,a,b)=>{ // achter de achtste generatie: elke tak in de strook van haar rij
  const l=[];(function f(k){const c=kin(k);c.length?c.forEach(f):l.push(k)})(i);const pos=new Map(l.map((k,n)=>[k,l.length<2?(a+b)/2:a+(b-a)*n/(l.length-1)]));
  (function f(k){const c=kin(k);if(!c.length)return Y_[k]=pos.get(k);const v=c.map(f);return Y_[k]=(v[0]+v.at(-1))/2})(i);const d=(a+b)/2-Y_[i];(function f(k){Y_[k]+=d;kin(k).forEach(f)})(i)};
 (function f(i){if(blad(i)){const w=gew(i)*h;if(N[i][G]==D){diep(i,r+w*.1,r+w*.9)}else Y_[i]=r+w/2;r+=w;return Y_[i]}const v=kin(i).map(f);return Y_[i]=(v[0]+v.at(-1))/2})(0);
 const ad=N.map((_,i)=>i).filter(i=>!fam(i)),ys=ad.map(i=>+N[i][Y]),lo=Math.min(...ys),hi=Math.max(...ys);ad.forEach(i=>Y_[i]=T+6+(N[i][Y]-lo)/(hi-lo)*(H-T-B-12));
 const dik=g=>g<=D?2.5-(g-1)*.24:Math.max(.26,.75-(g-D)*.045),fs=[0,17,12.5,11,11.5,6.8,6.4,6,5],js=[0,6,5,4.6,4.6,4.4,4.2,4,3.7];let L='',Z='',KK='';
 N.forEach((p,i)=>{const k=p[KI_];if(k<0)return;const g=p[G],x1=xs[g-1],x2=xs[g],y1=Y_[k],y2=Y_[i],s=g-1<=D?x1+br[g-2]-20:x1;if(y2==null||y1==null)return;const c=(s+x2)/2,los_=g>3&&los(k,i)&&g<=12;
  L+=`<path d="M${s.toFixed(1)} ${y1.toFixed(1)}C${c.toFixed(1)} ${y1.toFixed(1)} ${c.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="var(--t${p[TK]})" stroke-width="${(fam(i)?dik(g):.42).toFixed(2)}"${los_?' stroke-dasharray="3 2.400"':''}${fam(i)?'':' opacity=".85"'}/>`});

 N.forEach((p,i)=>{const g=p[G];if(g>D||!fam(i))return;const x=xs[g],y=Y_[i],w=br[g-1],heeft=kin(i).length,e=x+w-20;
  L+=`<path d="M${x} ${y}H${e}" stroke="var(--t${p[TK]})" stroke-width="${dik(g).toFixed(2)}"/>`+(heeft?'':`<circle cx="${e+2}" cy="${y}" r="2" stroke="var(--t${p[TK]})" stroke-width=".9"/>`);
  const t=g==4||(g==3&&p[TK]==9),tw=TAKKEN.includes(i),nm=g>=6?kortNaam(i):naam(i),kl=tw?`var(--t${p[TK]})`:INK;
  if(g==1)Z+=`<text x="${x}" y="${y-5}" class="k" font-size="${fs[1]}" data-b="${w-10}">${esc(p[V])}</text>`;
  else if(tw)Z+=`<text x="${x}" y="${y-dik(g)/2-2.4}" class="k" font-size="${fs[4]}" fill="${kl}" data-b="${w-18}">${esc(p[NM])}</text><text x="${x}" y="${y+dik(g)/2+5.4}" class="n" font-size="5.400" data-b="${w-18}">${esc(p[V])}</text><text x="${x}" y="${y+dik(g)/2+10.200}" class="j" font-size="4.600" data-b="${w-18}">${esc(jaren(i))}</text>`;
  else if(g==8)Z+=`<text x="${x}" y="${y-1.7}" class="n" font-size="5" data-b="${w-(heeft?3:22)}">${esc(nm)}<tspan class="j" dx="2" font-size="3.800">${esc(jaren(i))}</tspan></text>`;
  else Z+=`<text x="${x}" y="${y-dik(g)/2-1.8}" class="n" font-size="${[0,0,9.6,9.2,8.6][g]||fs[g]}" data-b="${w-18}">${esc(nm)}</text><text x="${x}" y="${y+dik(g)/2+(g<5?5.3:js[g]*.98)}" class="j" font-size="${g<5?5.4:js[g]}" data-b="${w-18}">${esc(jaren(i))}</text>`});
 const zoek=(t,j)=>N.findIndex((p,i)=>naam(i).startsWith(t)&&(!j||p[J]==j));const wie=[['Joanna Van Haveskercke'],['Joanna van Haveskercke'],['Margaretha II van Vlaanderen',1202],['Boudewijn I van Constantinopel',1172],['Boudewijn V van Vlaanderen',1012],['Hugo Capet',940],['Rollo',860],['Alfred de Grote',849],['Boudewijn I van Vlaanderen',830],['Karel de Grote',742],['Pepijn van Herstal',645],['Clovis I',466],['Hendrik de Vogelaar',876]];const ok=[];
 for(const [t,j] of wie){const i=zoek(t,j);if(i<0)continue;let y=Y_[i],xx=X(i);ok.push(naam(i));const tx=`${esc(naam(i))}, ${N[i][J]}`;const rechts=xx>W-150;
  KK+=`<circle cx="${xx}" cy="${y}" r="1.700" fill="${INK}" stroke="none"/><text x="${rechts?xx-4:xx+4}" y="${y+2.200}" ${rechts?'text-anchor="end"':''} class="n l" font-size="6.600">${tx}</text>`}
 const q_=q.data,n=q.size,qs=34/n;let Q='';for(let a=0;a<n;a++)for(let c=0;c<n;c++)if(q_[a*n+c])Q+=`M${(c*qs).toFixed(2)} ${(a*qs).toFixed(2)}h${qs.toFixed(2)}v${qs.toFixed(2)}h-${qs.toFixed(2)}z`;
 const acht=N.filter((p,i)=>fam(i)&&p[G]<=D).length;
 document.head.insertAdjacentHTML('beforeend',`<style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0!important;padding:0!important;background:${PAP}!important;scrollbar-gutter:auto!important}html{width:${W+4}mm;height:${H+4}mm;overflow:hidden}#kader{overflow:visible}body>*{display:none!important}body>#kader{display:block!important;width:${W}mm;height:${H}mm}#kader path,#kader circle{fill:none;stroke-linecap:round}#kader text{font-family:var(--tekst);fill:${INK};stroke:none}#kader .n{font-weight:600}#kader .j,#kader .v{fill:${DIM};font-weight:400}#kader .k{font-family:var(--kop);font-weight:800;text-transform:uppercase}#kader .l{paint-order:stroke;stroke:${PAP};stroke-width:1.8;stroke-opacity:.82;stroke-linejoin:round}</style>`);
 document.body.insertAdjacentHTML('beforeend',`<svg id="kader" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect x="-4" y="-4" width="${W+8}" height="${H+8}" style="fill:${PAP};stroke:none"/><g>${L}</g><g id="kn">${Z}</g><g>${KK}</g>
  <text x="54" y="82" class="k" font-size="30" style="fill:var(--goud)">Stamboom</text><text x="51" y="156" class="k" font-size="88">Caerels</text>
  <text x="54" y="180" class="v" font-size="9">De voorouders van Roger Caerels,</text><text x="54" y="192" class="v" font-size="9">${dui(N.length-1)} mensen in ${GENS} generaties.</text>
  <text x="54" y="${H-44}" class="v" font-size="5.600">De eerste acht generaties staan er met naam en jaartal, ${acht} mensen. Achter hen loopt elke tak door tot de oudste voorouder die gevonden is. In goud: de adel.</text>
  <text x="54" y="${H-36}" class="v" font-size="5.600">Een streepjeslijn is nog niet bevestigd. Een open bolletje: verder is er niemand gekend.</text>
  <text x="${W-96}" y="${H-44}" text-anchor="end" class="v" font-size="5.600">Alle namen staan op</text><text x="${W-96}" y="${H-36}" text-anchor="end" class="n" font-size="5.600">victorvansande.github.io/stamboom</text>
  <g transform="translate(${W-86} ${H-68})"><path d="${Q}" style="fill:${INK};stroke:none"/></g></svg>`);
 document.querySelectorAll('#kn text').forEach(t=>{const m=+t.dataset.b,w=t.getBBox().width;if(w>m)t.setAttribute('font-size',t.getAttribute('font-size')*Math.max(.6,m/w))});
 return {rijhoogte:h.toFixed(1),acht,ok}},{m:modus,q:{size:qr.size,data:[...qr.data]}}).catch(e=>console.log(e.message));
console.log(info);await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:`kader-${modus}.pdf`,width:'1400mm',height:'1000mm',printBackground:true,preferCSSPageSize:true,pageRanges:'1'});await b.close()})();
