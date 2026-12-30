// Drukbestand voor het grote kader (A0, 1189 x 841 mm): acht generaties met naam, al de rest als takken.
// Server op 4399 nodig, en eenmalig (buiten de repo) npm i qrcode. kruis.ttf is enkel het kruisje, uit Inter (SIL OFL): Sofia Sans heeft er geen.
//   NODE_PATH=$(npm root -g):<map>/node_modules node scripts/kader/kader.js licht|donker     maakt rgb-<versie>.pdf in de huidige map, daarna druk.py
const {chromium}=require('playwright'),QR=require('qrcode');
(async()=>{const modus=process.argv[2]||'licht',b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:1000}});
await p.addInitScript(m=>localStorage.setItem('modus',m),modus);
await p.goto('http://localhost:4399/#/namen');await p.waitForFunction(()=>typeof FAM!='undefined');
const qr=QR.create('https://victorvansande.github.io/stamboom/',{errorCorrectionLevel:'M'}).modules;
const info=await p.evaluate(async({m,q,kr})=>{
 const KI_=K;const W=1400,MM=[1189,841],H=W*MM[1]/MM[0],AF=3*W/MM[0],T=54,B=116,D=8,donkr=m=='donker',PAP=donkr?'#1d1916':'#f8f3ea',INK=donkr?'#efe9e2':'#1b1612',DIM=donkr?'#b3a99e':'#665c52';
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
 const dik=g=>g<=D?2.5-(g-1)*.24:Math.max(.26,.75-(g-D)*.045),fs=[0,17,12.5,11,11.5,6.8,6.4,6,5],js=[0,6,5,4.6,4.6,4.4,4.2,4,3.7];let L='',Z='',KK='';const ADELK=donkr?'#9e8b64':'#9a8459',PT=[];
 N.forEach((p,i)=>{const k=p[KI_];if(k<0)return;const g=p[G],x1=xs[g-1],x2=xs[g],y1=Y_[k],y2=Y_[i],s=g-1<=D?x1+br[g-2]-20:x1;if(y2==null||y1==null)return;const c=(s+x2)/2;for(let n=0;n<=30;n++){const u=n/30,v=1-u;PT.push([v*v*v*s+3*v*v*u*c+3*v*u*u*c+u*u*u*x2,(v*v*v+3*v*v*u)*y1+(3*v*u*u+u*u*u)*y2])}const los_=g>3&&los(k,i)&&g<=12;
  L+=`<path d="M${s.toFixed(1)} ${y1.toFixed(1)}C${c.toFixed(1)} ${y1.toFixed(1)} ${c.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${fam(i)?`var(--t${p[TK]})`:ADELK}" stroke-width="${(fam(i)?dik(g):.46).toFixed(2)}"${los_?' stroke-dasharray="3 2.400"':''}/>`});

 N.forEach((p,i)=>{const g=p[G];if(g>D||!fam(i))return;const x=xs[g],y=Y_[i],w=br[g-1],heeft=kin(i).length,e=x+w-20;
  L+=`<path d="M${x} ${y}H${e}" stroke="var(--t${p[TK]})" stroke-width="${dik(g).toFixed(2)}"/>`+(heeft?'':`<circle cx="${e+2}" cy="${y}" r="2" stroke="var(--t${p[TK]})" stroke-width=".9"/>`);
  const t=g==4||(g==3&&p[TK]==9),tw=TAKKEN.includes(i),nm=g>=6?kortNaam(i):naam(i),kl=tw?`var(--t${p[TK]})`:INK;
  if(g==1)Z+=`<text x="${x}" y="${y-5}" class="k" font-size="${fs[1]}" data-b="${w-10}">${esc(p[V])}</text>`;
  else if(tw)Z+=`<text x="${x}" y="${y-dik(g)/2-2.4}" class="k" font-size="${fs[4]}" fill="${kl}" data-b="${w-18}">${esc(p[NM])}</text><text x="${x}" y="${y+dik(g)/2+5.4}" class="n" font-size="5.400" data-b="${w-18}">${esc(p[V])}</text><text x="${x}" y="${y+dik(g)/2+10.200}" class="j" font-size="4.600" data-b="${w-18}">${esc(jaren(i))}</text>`;
  else if(g==8)Z+=`<text x="${x}" y="${y-1.7}" class="n" font-size="5" data-b="${w-(heeft?3:22)}">${esc(nm)}<tspan class="j" dx="2" font-size=".78em">${esc(jaren(i))}</tspan></text>`;
  else Z+=`<text x="${x}" y="${y-dik(g)/2-1.8}" class="n" font-size="${[0,0,9.6,9.2,8.6][g]||fs[g]}" data-b="${w-18}">${esc(nm)}</text><text x="${x}" y="${y+dik(g)/2+(g<5?5.3:js[g]*.98)}" class="j" font-size="${g<5?5.4:js[g]}" data-b="${w-18}">${esc(jaren(i))}</text>`});
 const zoek=(t,j)=>N.findIndex((p,i)=>naam(i).startsWith(t)&&(!j||p[J]==j));const wie=[['Margaretha II van Vlaanderen',1202],['Boudewijn I van Constantinopel',1172],['Boudewijn V van Vlaanderen',1012],['Hugo Capet',940],['Rollo',860],['Alfred de Grote',849],['Boudewijn I van Vlaanderen',830],['Karel de Grote',742],['Pepijn van Herstal',645],['Clovis I',466],['Hendrik de Vogelaar',876]];const ok=[],lb=[];
 for(const [t,j] of wie){const i=zoek(t,j);if(i<0)continue;let y=Y_[i],xx=X(i);const tx=`${esc(naam(i))}, ${N[i][J]}`;
  lb.push([xx,y,tx])}
 const cv=document.createElement('canvas').getContext('2d');cv.font='600 66px "Sofia Sans"';const vast=[];
 for(const [x,y] of lb)vast.push([x-1.7,x+1.7,y-1.7,y+1.7]);
 for(const [x,y,tx] of lb.sort((a,c)=>a[1]-c[1])){const w=cv.measureText(tx).width/10,opt=[];
  for(const [dx,dy,kost] of [[4.5,0,0],[-4.5-w,0,0],[2.5,-6.5,14],[2.5,6.5,14],[-2.5-w,-6.5,14],[-2.5-w,6.5,14]]){const v=[x+dx-1.2,x+dx+w+1.2,y+dy-3.5,y+dy+3.5];if(v[1]>W-44)continue;
   const raak=PT.filter(p=>p[0]>v[0]&&p[0]<v[1]&&p[1]>v[2]&&p[1]<v[3]).length,bots=vast.filter(q=>q[0]<v[1]+1&&q[1]>v[0]-1&&q[2]<v[3]+1&&q[3]>v[2]-1&&!(q[0]==x-1.7&&q[2]==y-1.7)).length;opt.push([raak+kost+900*bots,v,dx,dy,raak])}
  const [,v,dx,dy,raak]=opt.sort((a,c)=>a[0]-c[0])[0];vast.push(v);ok.push(tx+' raakt '+raak);
  KK+=(raak?`<rect x="${v[0]}" y="${v[2]}" width="${v[1]-v[0]}" height="7" rx="1" style="fill:${PAP};stroke:none"/>`:'')+`<circle cx="${x}" cy="${y}" r="1.700" style="fill:${INK};stroke:none"/><text x="${x+dx}" y="${y+dy+2.3}" class="n" font-size="6.600">${tx}</text>`}
 {const i=zoek('Joanna Van Haveskercke'),x=X(i),y=Y_[i],o=Math.max(...N.map((p,k)=>fam(k)&&p[TK]==7&&Y_[k]!=null?Y_[k]:0))+13;ok.push('Joanna '+N[i][J]+' op '+x.toFixed()+','+y.toFixed()+', tekst op '+o.toFixed());KK+=`<path d="M${x} ${y}V${o-7}" style="stroke:${INK};stroke-width:.4"/><circle cx="${x}" cy="${y}" r="1.700" style="fill:${INK};stroke:none"/>`+[['n','Joanna Van Haveskercke, '+N[i][J]],['v','Via haar loopt de boom'],['v','verder in de adel.']].map(([k,r],n)=>`<text text-anchor="middle" x="${x}" y="${o+n*7.6}" class="${k}" font-size="${n?5.6:6.6}">${r}</text>`).join('')}
 // de tijdlijn: een kolom is een generatie, dus het jaar op die plaats is het middelste geboortejaar van die generatie
 let TL='';{const mid=[];for(let g=1;g<=60;g++){const a=N.filter(p=>p[G]==g&&+p[J]).map(p=>+p[J]).sort((a,c)=>a-c);mid[g]=(a[a.length-1>>1]+a[a.length>>1])/2}
  for(let g=2;g<=60;g++)mid[g]=Math.min(mid[g],mid[g-1]-1);
  const jx=j=>{let g=1;while(g<59&&mid[g+1]>j)g++;return xs[g]+(xs[g+1]-xs[g])*(mid[g]-j)/(mid[g]-mid[g+1])},jaar=x=>{let g=1;while(g<59&&xs[g+1]<x)g++;return mid[g]-(mid[g]-mid[g+1])*(x-xs[g])/(xs[g+1]-xs[g])};
  const y=H-103,ZL=donkr?'#7d746b':'#a39a8f',tik=(x,h)=>`<path d="M${x.toFixed(2)} ${y}v${-h}" style="stroke:${ZL};stroke-width:.5"/>`,tekst=(x,r,a)=>`<text x="${x.toFixed(2)}" y="${y+8.4}" text-anchor="${a}" class="v" font-size="5.600">${r}</text>`;
  TL=`<path d="M54 ${y}H${xs[60]}" style="stroke:${ZL};stroke-width:.5"/>`+tekst(54,'geboren rond','start');
  for(let j=1900;j>=Math.ceil(mid[60]/50)*50;j-=50){const x=jx(j),eeuw=j%100==0,ruim=jx(j-50)-jx(j+50)>130;TL+=tik(x,eeuw?4:2.2);if((eeuw||ruim)&&x<xs[60]-4)TL+=tekst(x,j,'middle')}
  const af=N.filter((p,i)=>p[TK]!=ADEL&&jaren(i)||p[TK]==ADEL).filter(p=>+p[J]).map(p=>Math.abs(p[J]-mid[p[G]])).sort((a,c)=>a-c);ok.push('tijdlijn: helft binnen '+af[af.length>>1]+' jaar, 90% binnen '+af[af.length*.9|0]+' jaar; '+[1900,1800,1700,1600,1500,1000,500,300].map(j=>j+'='+jx(j).toFixed()).join(' '))}
 const q_=q.data,n=q.size,qs=44/n;let Q='';for(let a=0;a<n;a++)for(let c=0;c<n;c++)if(q_[a*n+c])Q+=`M${(c*qs).toFixed(2)} ${(a*qs).toFixed(2)}h${qs.toFixed(2)}v${qs.toFixed(2)}h-${qs.toFixed(2)}z`;
 const acht=N.filter((p,i)=>fam(i)&&p[G]<=D).length;
 document.head.insertAdjacentHTML('beforeend',`<style>@font-face{font-family:Kruis;src:url(data:font/ttf;base64,${kr})}@page{size:${MM[0]+12}mm ${MM[1]+12}mm;margin:0}html,body{margin:0!important;padding:0!important;background:${PAP}!important;scrollbar-gutter:auto!important}html{width:${MM[0]+12}mm;height:${MM[1]+11}mm;overflow:hidden}body>*{display:none!important}body>#kader{display:block!important;width:${MM[0]+6}mm;height:${MM[1]+6}mm;overflow:visible}#kader path,#kader circle{fill:none;stroke-linecap:round}#kader text{font-family:'Sofia Sans',Kruis;fill:${INK};stroke:none}#kader .n{font-weight:600}#kader .j,#kader .v{fill:${DIM};font-weight:400}#kader .k{font-family:var(--kop);font-weight:800;text-transform:uppercase};stroke-width:1.8;stroke-opacity:.82;stroke-linejoin:round}</style>`);
 document.body.insertAdjacentHTML('beforeend',`<svg id="kader" viewBox="${-AF} ${-AF} ${W+2*AF} ${H+2*AF}" xmlns="http://www.w3.org/2000/svg"><rect x="-20" y="-20" width="${W+40}" height="${H+40}" style="fill:${PAP};stroke:none"/><g>${L}</g><g id="kn">${Z}</g><g>${KK}</g><g>${TL}</g>
  <text x="54" y="82" class="k" font-size="30" style="fill:var(--goud)">Stamboom</text><text x="51" y="156" class="k" font-size="88" style="fill:${donkr?INK:'#1b1711'}">Caerels</text>
  <text x="54" y="180" class="v" font-size="9">De voorouders van Roger Caerels,</text><text x="54" y="192" class="v" font-size="9">${dui(N.length-1)} mensen in ${GENS} generaties.</text>
  <text x="54" y="${H-57}" class="v" font-size="5.600">De eerste acht generaties staan er met naam: ${acht} mensen. Achter hen loopt elke tak door tot de oudste voorouder die gevonden is. In goud: de adel.</text>
  <text x="54" y="${H-49}" class="v" font-size="5.600">° geboren, ~ gedoopt, † overleden, ± rond dat jaar. Een streepjeslijn is nog niet bevestigd. Een open bolletje: verder is er niemand gekend.</text>
  <text x="54" y="${H-36}" class="v" font-size="5.600">Stamboom door Roger Caerels. Visualisatie door Victor Van Sande.</text>
  <text x="${W-108}" y="${H-45}" text-anchor="end" class="n" font-size="6.600">Alle namen en verhalen</text><text x="${W-108}" y="${H-36}" text-anchor="end" class="v" font-size="5.600">Scan de code met je gsm of tablet.</text>
  <g transform="translate(${W-96} ${H-78})">${donkr?`<rect x="-5" y="-5" width="54" height="54" rx="2" style="fill:${INK};stroke:none"/>`:''}<path d="${Q}" style="fill:${donkr?PAP:INK};stroke:none"/></g></svg>`);
 await document.fonts.ready;await document.fonts.load('10px Kruis','†');document.querySelectorAll('#kn text').forEach(t=>{const m=+t.dataset.b,w=t.getBBox().width;if(w>m)t.setAttribute('font-size',t.getAttribute('font-size')*Math.max(.6,m/w))});
 const buiten=[...document.querySelectorAll('#kader text')].filter(t=>{const b=t.getBBox();return t.textContent&&( b.x<40||b.x+b.width>W-40||b.y<30||b.y+b.height>H-30)}).map(t=>t.textContent);
 return {buiten,rijhoogte:h.toFixed(1),acht,ok}},{m:modus,kr:require('fs').readFileSync(__dirname+'/kruis.ttf').toString('base64'),q:{size:qr.size,data:[...qr.data]}}).catch(e=>console.log(e.message));
console.log(info);await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:`rgb-${modus}.pdf`,width:'1201mm',height:'853mm',printBackground:true,preferCSSPageSize:true,pageRanges:'1'});await b.close()})();
