// De hele boom op een canvas: op de startpagina als beeld, bij "Alles" om in te slepen en te zoomen.
const LABEL_VAST=new Map([[0,'Roger'],...TAKKEN.map(i=>[i,N[i][NM]])]);
{for(const n of ['Karel de Grote','Clovis I','Boudewijn V van Vlaanderen','Margaretha II van Vlaanderen']){const i=N.findIndex(p=>p[TK]==ADEL&&p[NM]==n);if(i>=0)LABEL_VAST.set(i,n+', '+N[i][J])}
 LABEL_VAST.set(IX.get('759'),'Joanna van Haveskercke')}
// op de startpagina staat de titel linksboven: de stam vertrekt daar lager en de eerste stappen zijn breder
const YS=new Map([[0,.72],[1,.62],[IX.get('4'),.5],[IX.get('5'),.74],[IX.get('8'),.33],[IX.get('9'),.43],[IX.get('10'),.63],[IX.get('11'),.815]]), XS=[0,.03,.11,.22,.315,.4];

// de boom als takken: wie hangt achter wie, van boven naar onder, en hoeveel mensen telt elke tak
const KINDEREN=N.map(()=>[]),TAKMAAT=N.map(()=>1);N.forEach((p,i)=>{if(p[K]>=0)KINDEREN[p[K]].push(i)});KINDEREN.forEach(k=>k.sort((a,b)=>N[a][Y]-N[b][Y]));
[...N.keys()].sort((a,b)=>N[b][G]-N[a][G]).forEach(i=>{if(N[i][K]>=0)TAKMAAT[N[i][K]]+=TAKMAAT[i]});
// wie staat er vlak naast in de boom? Staan ze dicht op elkaar, dan worden hun stippen kleiner
const BUREN=N.map(p=>p[K]>=0?[p[K]]:[]);{const g=[];N.forEach((p,i)=>(g[p[G]]??=[]).push(i));for(const q of g)if(q){q.sort((a,b)=>yv(a)-yv(b));q.forEach((i,n)=>{if(n){BUREN[i].push(q[n-1]);BUREN[q[n-1]].push(i)}})}}

// de jaren op de tijdas, en de volgorde van de rijen bij Jaren: de vader en zijn tak boven het kind, de moeder en haar tak eronder
const JAREN=[200,2000], RIJORDE=[];{const f=i=>{const k=KINDEREN[i];if(k[0]!=null)f(k[0]);RIJORDE.push(i);for(const q of k.slice(1))f(q)};f(0)}

function veld(c,o={}){
  const x=c.getContext('2d'),start=!!o.start;const HEEL={k:1,ky:1,x:0,y:0};let W,H,dpr,z={...HEEL},hov=-1,vastP=-1,plan=0,groei=2,PX=[],PY=[],kl={},doel=null,mini=null,focus=null,focusWie=-1;
  const s={tijd:false,tak:-1,jaar:0,zeker:false,loep:lees('loep','groot').replace('glas','groot')};
  const liggend=()=>!(start&&innerWidth<=900);
  // omgedraaid staan de oudste links en Roger rechts. Bij Jaren is dat altijd zo, en rechtop staat Roger onderaan
  const spiegel=()=>om&&!s.tijd&&liggend(), kantK=()=>spiegel()?-1:1;
  function kleuren(){const g=getComputedStyle(c),e=document.createElement('i'),k=v=>{e.style.color='var('+v+')';return getComputedStyle(e).color};c.parentNode.append(e);kl={bg:k('--bg'),ink:k('--ink'),dim:k('--dim'),lijn:k('--lijn')};e.remove();for(const t of [0,1,2,3,4,5,6,7,8,9])kl['t'+t]=g.getPropertyValue('--t'+t).trim()}
  function maat(){W=c.clientWidth;H=c.clientHeight;dpr=Math.min(2,devicePixelRatio||1);c.width=W*dpr;c.height=H*dpr;leg()}
  const xg=g=>.015+GX[g]*.97;
  /* Bij Jaren kies je welke jaren je ziet. xj zegt waar een jaar op de hele tijdas ligt (voor 1330 dichter op elkaar), en jx het
     omgekeerde. BER is wat je koos, NU wat er te zien is terwijl het beeld daarheen glijdt: allebei als plaats op die tijdas.
     Wie in die jaren leefde (ZIE), krijgt een eigen rij: hoe minder mensen, hoe meer plaats. RY zijn de rijen waar iedereen
     naartoe glijdt, RIJ is hoe hoog een rij is. */
  const xj=j=>j<1330?.015+(j-JAREN[0])/(1330-JAREN[0])*.42:.435+(j-1330)/670*.55, jx=u=>u<.435?JAREN[0]+(u-.015)/.42*(1330-JAREN[0]):1330+(u-.435)/.55*670;
  const VOL=JAREN.map(xj);let BER=[...VOL],NU=[...VOL],RIJ=1,inJaren=0,glijdt=0,glijdtT=0,rust_=0;
  const xt=j=>W*(.015+.97*(xj(j)-NU[0])/(NU[1]-NU[0])), xe=i=>xt(eind(i)), ZIE=new Uint8Array(N.length).fill(1), RY=new Float32Array(N.length), UR=new Float32Array(N.length);
  const top=()=>s.tijd&&o.boven?o.boven():0;
  function zichtbaar(){const a=jx(Math.min(NU[0],BER[0])),b=jx(Math.max(NU[1],BER[1]));for(let i=0;i<N.length;i++)ZIE[i]=N[i][J]<=b&&eind(i)>=a&&(!focus||focus.has(i))?1:0}
  function rijen(){const [a,b]=BER.map(jx),mag=i=>N[i][J]<=b&&eind(i)>=a&&(!focus||focus.has(i)),bov=top()+54,vak=H-bov-(o.onder?o.onder():90);let n=0,lo=1,hi=0;
    for(const i of RIJORDE)if(mag(i)){n++;lo=Math.min(lo,yv(i));hi=Math.max(hi,yv(i))}inJaren=n;
    const hoog=Math.min(vak,Math.max(1,n)*44),y0=bov+(vak-hoog)/2,deel_=Math.max(0,Math.min(1,(1-n/N.length)*2.5));RIJ=hoog/Math.max(1,n);let k=0;
    for(const i of RIJORDE){const m=mag(i),r=(m?k+++.5:k)/Math.max(1,n),l=hi>lo?Math.max(0,Math.min(1,(yv(i)-lo)/(hi-lo))):.5;RY[i]=y0+hoog*(r*deel_+l*(1-deel_))}}
  const zetX=()=>{for(let i=0;i<N.length;i++)PX[i]=xt(N[i][J])};
  // naar andere jaren: het beeld glijdt erheen. Zolang je sleept (sleept=1) blijven de rijen staan, anders beweegt alles tegelijk
  function naarJaren(sleept,meteen){clearTimeout(rust_);if(sleept){rust_=setTimeout(()=>naarJaren(),170);const [a,b]=BER.map(jx);inJaren=N.reduce((n,p,i)=>n+(p[J]<=b&&eind(i)>=a&&(!focus||focus.has(i))?1:0),0)}else rijen();
    if(meteen||stil()){if(sleept)rijen();clearTimeout(rust_);NU=[...BER];for(let i=0;i<N.length;i++)PY[i]=RY[i];UR.fill(0);zichtbaar();zetX();nu()}
    else if(!glijdt){glijdtT=performance.now();glijdt=requestAnimationFrame(glijJaren)}o.jaren?.()}
  function glijJaren(n){glijdt=0;if(!c.isConnected||!s.tijd)return;const dt=Math.max(4,Math.min(48,n-glijdtT)),f=1-Math.exp(-dt/90);glijdtT=n;let m=0;
    for(const k of [0,1]){const d=BER[k]-NU[k];NU[k]+=d*f;m=Math.max(m,Math.abs(d)/(BER[1]-BER[0])*W)}
    m=Math.max(m,veer(PY,UR,RY,dt/1000,8));if(m<.3)NU=[...BER];zichtbaar();zetX();if(VX)go();else teken();if(m>=.3)glijdt=requestAnimationFrame(glijJaren)}
  // de jaren in beeld, a en b als plaats op de tijdas: nooit buiten de tijdas, en minstens vijftig jaar
  function zetBereik(a,b,sleept,meteen){a=Math.max(VOL[0],a);b=Math.min(VOL[1],b);if(jx(b)-jx(a)<49.9)return;BER=[a,b];naarJaren(sleept,meteen)}
  const schuifJaren=d=>{const [a,b]=BER;d=Math.max(VOL[0]-a,Math.min(VOL[1]-b,d));return [a+d,b+d]};
  // een kritisch gedempte veer: ongeveer een halve seconde, zonder schok aan het begin en zonder terugveren
  function veer(P_,U,D,d,w=7.5,kort){const ek=Math.exp(-w*d);let m=0;for(let i=0;i<P_.length;i++){if(kort){P_[i]=D[i];U[i]=0;continue}const a=P_[i]-D[i],j=(U[i]+w*a)*d;P_[i]=D[i]+(a+j)*ek;U[i]=(U[i]-w*j)*ek;m=Math.max(m,Math.abs(P_[i]-D[i]),Math.abs(U[i])*.03)}return m}
  /* Op de startpagina krijgt elke familie een recht stuk stengel, met de naam erbovenop: zo staan de namen onder elkaar
     en raken ze geen enkele tak. klein: op een smal of laag scherm. */
  let stengel=0;const klein=()=>W<1100||H<470, opStam=i=>stengel&&TAKKEN.includes(i), stam=i=>opStam(i)?i==2?92:stengel:0;
  function leg(){if(s.tijd){naarJaren(0,1);return}const l=liggend(),sp=spiegel();stengel=start&&l?klein()?120:142:0;const bov=start?10:34,ond=start?10:o.onder?o.onder():90;
    N.forEach((p,i)=>{const u=xg(p[G]);
      if(start&&l){PX[i]=p[G]<6?W*XS[p[G]]:W*.4+stengel+(GX[p[G]]-GX[5])/(1-GX[5])*(W*.585-stengel);PY[i]=bov+(YS.get(i)??N[i][Y])*(H-bov-ond)}
      else if(start){PX[i]=14+yv(i)*(W-28);PY[i]=H-16-Math.pow(GX[p[G]],.9)*(H-40)}
      else{PX[i]=u*W;PY[i]=bov+yv(i)*(H-bov-ond)}
      if(sp)PX[i]=W-PX[i]})}
  const sx=v=>v*z.k+z.x, sy=v=>v*z.ky+z.y, zk=()=>Math.sqrt(z.k*z.ky);
  const leeft=i=>N[i][J]<=s.jaar&&eind(i)>=s.jaar;
  const fel=i=>(!s.tijd||ZIE[i])&&(s.tak<0||N[i][TK]==s.tak||(s.tak>=0&&N[i][G]<5&&pad(s.tak==ADEL?IX.get('759'):TAKKEN.find(q=>N[q][TK]==s.tak)).includes(i)))&&(!s.zeker||i==0||!los(N[i][K],i));
  const ax=i=>VX?VX[i]:sx(PX[i]), ay=i=>VY?VY[i]:sy(PY[i]);
  // u zegt hoeveel van het takje er al staat, van 0 tot 1: enkel tijdens de opening is dat minder dan alles
  function takje(q,a,b,u=1){const px=ax(a)+stam(a)*kantK(),py=ay(a),bx=ax(b),by=ay(b);
    if(Math.max(px,bx)<-20||Math.min(px,bx)>W+20||Math.max(py,by)<-20||Math.min(py,by)>H+20)return;
    q.moveTo(px,py);if(s.tijd){q.lineTo(px,by);return}
    const l=liggend(),m=l?(px+bx)/2:(py+by)/2,st=stam(b)*kantK(),v=st?Math.min(1,u*1.6):u;
    if(v<1){const g=(p0,p1,p2,p3)=>{const a_=p0+(p1-p0)*v,b_=p1+(p2-p1)*v,c_=p2+(p3-p2)*v,d=a_+(b_-a_)*v,e=b_+(c_-b_)*v;return [a_,d,d+(e-d)*v]},X=l?g(px,m,m,bx):g(px,px,bx,bx),Y_=l?g(py,py,by,by):g(py,m,m,by);q.bezierCurveTo(X[0],Y_[0],X[1],Y_[1],X[2],Y_[2])}
    else l?q.bezierCurveTo(m,py,m,by,bx,by):q.bezierCurveTo(px,m,bx,m,bx,by);
    if(st&&u>.625)q.lineTo(bx+st*(u-.625)/.375,by)}
  const breed=i=>{const g=N[i][G];return (g<=2?4:g<=3?3.2:g<=4?2.6:g<=5?2.2:g<=7?1.6:1.05)*(zk()>2?1.25:1)*(start?1.1:1)};
  function teken(){plan=0;if(!W)return;
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
    if(s.tijd)as();
    x.save();
    const licht=hov>=0?hov:vastP;if(VX)tekenUit(licht);else lijnen(licht);
    x.restore();if(!VX)letters(licht);if(mini)miniTeken();o.na?.()}
  // is er plaats voor namen?
  const ruim=()=>s.tijd?RIJ>=3.2:zk()>=2.2;
  /* De opening van de startpagina: de boom groeit vanuit Roger, tak per tak. Elke tak begint waar de vorige ophoudt en heeft een eigen
     tempo, zodat de toppen niet als één front opschuiven. OP zegt wanneer iemand er staat (0 tot 1), groei loopt daar net voorbij. */
  const OP=new Float32Array(N.length), er=i=>groei>1.1?1:tussen((groei-OP[N[i][K]])/(OP[i]-OP[N[i][K]]),0,1);
  function plant(){let m=0;const van=[...N.keys()].sort((a,b)=>N[a][G]-N[b][G]);for(const i of van)if(i){const k=N[i][K],l=Math.hypot(PX[i]-PX[k],(PY[i]-PY[k])*.6);OP[i]=OP[k]+(l+6)*(.72+.56*((i*7919%101)/101));m=Math.max(m,OP[i])}for(const i of van)OP[i]/=m}
  function lijnen(licht){const Q=new Map;
    N.forEach((p,i)=>{if(i&&(!s.tijd||ZIE[i])){const f=fel(i)&&(!s.jaar||leeft(i))&&(!focus||focus.has(i)),d=!start&&los(p[K],i),w=breed(i),key=[p[TK],w,d?1:0,f?1:0].join();
      if(!Q.has(key))Q.set(key,[new Path2D,p[TK],w,d,f]);const q=Q.get(key)[0];const u=er(i);if(u&&(!s.tijd||ZIE[p[K]]))takje(q,p[K],i,u);
      if(s.tijd){q.moveTo(PX[i],PY[i]);q.lineTo(xe(i),PY[i])}}});
    if(s.tijd&&ZIE[0]){const q=new Path2D;q.moveTo(PX[0],PY[0]);q.lineTo(xe(0),PY[0]);Q.set('r',[q,0,4,0,1])}
    for(const [q,t,w,d,f] of Q.values()){x.strokeStyle=kl['t'+t];x.lineWidth=t==ADEL&&(s.tijd?RIJ<4:zk()<3)?(start?.9:focus?1.1:.8):w;x.globalAlpha=(f?(d&&!ruim()?.55:.92):.1)*(licht>=0&&!focus?.28:1);x.setLineDash(d&&ruim()?[5,5]:[]);x.stroke(q)}
    x.setLineDash([]);x.globalAlpha=1;
    if(s.jaar){for(const i of N.keys())if(leeft(i)&&fel(i)){stip(i,4.5)}}
    if(licht>=0){const r=pad(licht);x.strokeStyle=kl.ink;x.lineWidth=start?2.6:3;const q=new Path2D;for(let n=0;n<r.length-1;n++)takje(q,r[n+1],r[n]);x.stroke(q);for(const i of r)stip(i,i==licht?6:3.5,i==licht?null:kl.ink)}
    if(focus){for(const i of focus)stip(i,i==licht?6:2.6)}else if(licht<0&&(s.tijd?RIJ>=3.2:zk()>=2))for(const i of N.keys())if(fel(i))stip(i,2.6)}
  const stip=(i,r,k)=>{const a=ax(i),b=ay(i);if(a<-9||a>W+9||b<-9||b>H+9)return;x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=k||kl['t'+N[i][TK]];x.fill();if(r>4){x.strokeStyle=kl.bg;x.lineWidth=2;x.stroke()}};
  function as(){const T=top(),[a,b]=NU.map(jx);x.font='500 13px "Familjen Grotesk"';x.fillStyle=kl.dim;x.strokeStyle=kl.lijn;x.lineWidth=1;x.textAlign='center';let vorig=-99;
    for(const [lo,hi] of [[a,Math.min(b,1330)],[Math.max(a,1330),b]]){if(hi-lo<1)continue;const px=(xt(hi)-xt(lo))/(hi-lo),st=[10,20,50,100,200].find(n=>n*px>(W<600?46:62))||400;
      for(let j=st*Math.ceil((lo-.5)/st);j<=hi+.5;j+=st){const v=xt(j);if(v<14||v>W-14||v-vorig<44)continue;vorig=v;x.beginPath();x.moveTo(v,T+30);x.lineTo(v,H);x.stroke();x.fillText(j,Math.max(18,Math.min(W-18,v)),T+20)}}}
  /* Een naam op de boom krijgt geen omlijning: de lijnen vervagen zacht waar hij staat. MIST is een vlekje met zachte randen, dat
     als gom dient. Het midden wordt uitgerekt tot de breedte van de naam. Eerst komen alle vlekjes en pas daarna alle letters (LAAT):
     anders gomt de ene naam een stuk van de andere weg. */
  const LAAT=[], zetLetters=()=>{for(const [i,t,gr,dik,a,b,m,al] of LAAT){x.font=letter(gr,dik);x.globalAlpha=al;x.fillStyle=inkt(i,dik);if(m==1)x.fillText(t,a,b);else{x.save();x.translate(a,b);x.scale(m,m);x.fillText(t,0,0);x.restore()}}x.globalAlpha=1;LAAT.length=0};
  const MIST=document.createElement('canvas');MIST.width=MIST.height=64;{const m=MIST.getContext('2d'),d=m.createImageData(64,64);for(let i=0;i<4096;i++){const u=Math.max(0,Math.abs(i%64-31.5)-4)/27.5,v=Math.max(0,Math.abs((i>>6)-31.5)-9)/22.5,q=Math.max(0,1-Math.hypot(u,v));d.data[i*4+3]=255*q*q*(3-2*q)}m.putImageData(d,0,0)}
  const mist=(a,b,w,gr,al=1)=>{const r=gr*1.15,y=b-gr*1.42,h=gr*2.1,l=a-r*.8,e=a+w+r*.8,k=x.globalAlpha;x.globalAlpha=al;x.globalCompositeOperation='destination-out';for(let n=0;n<(gr>17?2:1);n++){x.drawImage(MIST,0,0,28,64,l,y,r,h);x.drawImage(MIST,28,0,8,64,l+r,y,e-l-2*r,h);x.drawImage(MIST,36,0,28,64,e-r,y,r,h)}x.globalCompositeOperation='source-over';x.globalAlpha=k};
  // de naam van een familie staat in de titelletter (800) en in de kleur van zijn tak, die van een persoon in de gewone letter
  const inkt=(i,dik)=>dik==800&&i?kl['t'+N[i][TK]]:kl.ink;
  /* Stopt het bereik van Jaren voor de families beginnen (rond 1800, bij Bosmans rond 1900), dan valt de plek van hun naam buiten beeld.
     Dan staan ze samen aan de rechterrand, elk op de hoogte van hun eigen lijnen: [familie,naam,maat,x,y,breedte] */
  const buiten=()=>{const w=TAKKEN.filter(i=>!ZIE[i]);return w.length>1?TAKKEN:w};
  const randNamen=()=>{if(!s.tijd||start||focus)return [];const som=[...Array(10)].map(()=>[0,0]),gr=W<600?17:21,uit=[],T=top()+34+gr;
    N.forEach((p,i)=>{const q=som[p[TK]];if(q&&ZIE[i]&&eind(i)>=jx(NU[0])){q[0]++;q[1]+=sy(PY[i])}});
    buiten().forEach(i=>{const [n,y]=som[N[i][TK]];if(n<10)return;const naam=N[i][NM].toUpperCase(),w=meet(naam,gr,800);uit.push([i,naam,gr,W-w-6,Math.max(T,y/n+gr*.36),w])});
    // staan twee families dicht bij elkaar, dan schuift de onderste op
    uit.sort((a,b)=>a[4]-b[4]);for(let n=1;n<uit.length;n++)uit[n][4]=Math.max(uit[n][4],uit[n-1][4]+gr+3);return uit};
  // RN: de namen die er staan als niemand aangewezen is [tekst,maat,dikte,dx,dy,breedte]. Ze blijven staan rond wie je aanwijst
  const RN=new Map;
  function letters(licht){RN.clear();const T=top(),vak=[],vrij=(l,t,r,b)=>{for(const v of vak)if(l<v[2]&&r>v[0]&&t<v[3]&&b>v[1])return 0;vak.push([l,t,r,b]);return 1};x.lineJoin='round';
    const zet=(i,t,vet)=>{const l=liggend(),links=spiegel();if(s.tijd&&(!ZIE[i]||xe(i)<24))return;const al=groei>1.1?1:zacht(groei-OP[i],i?.02:0,.12);if(!al)return;const px=sx(PX[i]),py=sy(PY[i]);let a=px,b=py+(!i&&!start&&!s.tijd&&zk()<2?-18:l?-6:TAKKEN.indexOf(i)%2?13:-9);if(s.tijd&&a<0)a=-6;if(a<(links?0:-160)||a>W+(links?160:0)||b<(T?T+44:6)||b>H+4)return;const fam=vet==1&&(!i||TAKKEN.includes(i))&&LABEL_VAST.get(i)==t;if(fam)t=t.toUpperCase();const gr=fam?!l?Math.min(15,W/27.5):W<600?17:start&&klein()?18:21:vet>1?17:vet&&l?15:l?14:13,dik=fam?800:vet?600:500,w=meet(t,gr,dik);x.font=letter(gr,dik);
      const stam=opStam(i);if(stam)b=py-7;
      a+=!l?-w/2:links?-6-w:6;a=Math.max(4,Math.min(a,W-w-4));
      // op een smal scherm mag een familienaam wat opschuiven, zodat ze er allemaal staan
      const n=(start&&!l&&fam?[0,6,-6,12,-12,18,-18]:[0]).find(n=>a+n>=4&&a+n+w<=W-4&&vrij(a+n-3,b-gr,a+n+w+3,b+4));if(n==null)return;a+=n;RN.set(i,[t,gr,dik,a-px,b-py,w]);if(!stam)mist(a,b,w,gr,al);LAAT.push([i,t,gr,dik,a,b,1,al])};x.textAlign='left';
    const rand=randNamen();for(const [i,t,gr,a,b,w] of rand){vrij(a-4,b-gr,W,b+4);mist(a,b,w,gr,1);LAAT.push([i,t,gr,800,a,b,1,1])}
    if(licht>=0&&!start){const r=pad(licht);zet(licht,naam(licht)+'\u2002'+jaren(licht),2);if((s.tijd?ruim():zk()>=1.5)&&!focus)for(const i of r)zet(i,kortNaam(i),1)}
    if(focus)for(const i of focus){if(vak.length>240)break;zet(i,naam(i)+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''))}
    if(zk()<4&&!focus)for(const [i,t] of LABEL_VAST)if(!rand.some(q=>q[0]==i)&&!(rand.length>1&&TAKKEN.includes(i))&&(!start||innerWidth>900||i&&i!=IX.get('759')))zet(i,t,1);
    if(!start&&!focus&&ruim()){const lim=vak.length+260;for(const i of N.keys())if((N[i][TK]!=ADEL||s.tijd||zk()>=4)&&fel(i)&&(!s.jaar||leeft(i))){if(vak.length>lim)break;zet(i,((s.tijd?RIJ>18:zk()>6)?naam(i):kortNaam(i))+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''))}}
    zetLetters()}
  // overzichtje rechtsonder, om te weten waar je bent
  function miniTeken(){const m=mini.getContext('2d'),w=mini.clientWidth,h=mini.clientHeight;mini.width=w*dpr;mini.height=h*dpr;mini.hidden=zk()<1.3;if(mini.hidden)return;m.scale(dpr*w/W,dpr*h/H);m.lineWidth=2.5;m.globalAlpha=.6;const Q={};N.forEach((p,i)=>{if(i){const q=Q[p[TK]]??=new Path2D;q.moveTo(PX[p[K]],PY[p[K]]);q.lineTo(PX[i],PY[i])}});for(const t in Q){m.strokeStyle=kl['t'+t];m.stroke(Q[t])}
    m.globalAlpha=1;m.strokeStyle=kl.ink;m.lineWidth=2*W/w;m.strokeRect(-z.x/z.k,-z.y/z.ky,W/z.k,H/z.ky)}
  const nu=()=>{if(VX)go();else plan||=requestAnimationFrame(teken)};
  const perk=k=>Math.max(1,Math.min(70,k)),weg_van=()=>{focus=null;focusWie=-1};
  const klem=()=>{z.k=perk(z.k);z.ky=perk(z.ky);z.x=Math.min(W*.3,Math.max(W*.7-W*z.k,z.x));z.y=Math.min(H*.4,Math.max(H*.6-H*z.ky,z.y));if(z.k==1)z.x=0;if(z.ky==1)z.y=0;if(zk()<1.15)weg_van()};
  const zoom=(f,mx=W/2,my=H/2)=>{if(s.tijd){const [a,b]=BER,m=a+(b-a)*tussen((mx/W-.015)/.97,0,1);let u=m-(m-a)/f,v=m+(b-m)/f;if(jx(v)-jx(u)<50)return;if(v-u>=VOL[1]-VOL[0])[u,v]=VOL;zetBereik(u,v);return}const k=perk(z.k*f),ky=perk(z.ky*f);z={k,ky,x:mx-(mx-z.x)*k/z.k,y:my-(my-z.y)*ky/z.ky};klem();nu()};
  function vlieg(t,ms=650){if(s.tijd){z={...HEEL};nu();return}if(stil()||!ms){z={...t};klem();nu();return}const a={...z},t0=performance.now();cancelAnimationFrame(doel);const f=n=>{const u=Math.min(1,(n-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;for(const [k,v] of [['k','x'],['ky','y']]){z[k]=a[k]*(t[k]/a[k])**e;const q=t[k]==a[k]?e:(z[k]-a[k])/(t[k]-a[k]);z[v]=a[v]+(t[v]-a[v])*q}if(u==1)z={...t};/* exact, want 0,9999 telt anders nog als ingezoomd */VX?go():teken();if(u<1)doel=requestAnimationFrame(f)};doel=requestAnimationFrame(f)}
  // vult het scherm met één tak: wie je kiest en al zijn voorouders
  function naarTak(i,ms=900){if(!ouders(i).length&&i)i=N[i][K];focusWie=i;const r=[i,...voorouders(i)].sort((a,b)=>N[a][G]-N[b][G]);focus=new Set(r);
    // bij Jaren blijft links plaats voor het kaartje
    if(s.tijd){const a=xj(Math.floor(Math.min(...r.map(q=>N[q][J]))/10)*10-10),b=xj(Math.ceil(Math.max(...r.map(eind))/10)*10);zetBereik(xj(Math.round(jx(Math.max(VOL[0],a-(b-a)*(W>900?.36:0)))/10)*10),b,0,!ms);return}const xs=r.map(q=>PX[q]),ys=r.map(q=>PY[q]),a=Math.min(...xs),b=Math.max(...xs),c_=Math.min(...ys),d=Math.max(...ys),
    br=W>900?W-360:W,ho=W>900?H-60:H*.6,k=Math.min(24,perk(br*.74/Math.max(b-a,1))),ky=Math.min(40,perk(ho*.86/Math.max(d-c_,1)));const sp=spiegel();vlieg({k,ky,x:(sp?W-br*.46:br*.46)-(a+b)/2*k,y:ho/2+(W>900?30:10)-(c_+d)/2*ky},ms)}
  /* Wat je aanwijst springt eruit, terwijl de rest van de boom zichtbaar blijft. Twee manieren:
     'groot' maakt plaats rond de muis, zoals de apps op een Apple Watch;
     'tak' klapt de tak open van wie je aanwijst, zodat al die namen leesbaar zijn.
     VX en VY zijn de plaatsen op het scherm, E zegt hoe sterk iemand eruit springt.
     Elke persoon glijdt naar zijn doel (DX, DY, DE) als aan een veer (UX, UY en UE zijn de snelheden).
     Bij 'groot' is er één lens (A) die met de muis meegaat, zie hieronder. OX en OY zijn de doelen van het vorige beeld. */
  const V=N.length;let VX=null,VY=null,E=null,op=0,lus=0,laatst=0,A=null,vaart=0,muis=null,open=null,blad=null,wacht=0;
  const DX=new Float32Array(V),DY=new Float32Array(V),DE=new Float32Array(V),OX=new Float32Array(V),OY=new Float32Array(V),UX=new Float32Array(V),UY=new Float32Array(V),UE=new Float32Array(V),BU=[0,0,0,0];
  // de zwarte lijn naar wie je aanwijst vloeit in, die naar de vorige vloeit uit
  const SPOOR=new Map;
  // NT is de naam zoals hij getekend wordt [tekst,maat,dikte,dx,dy,breedte], NA hoe zichtbaar hij is: namen vloeien in en uit
  const NT=[],NA=new Float32Array(V),BR=new Map;let deel=0,bezig=false,kopWie=-1,kopVak=null,kopStand={};
  // KOP is de grote naam bij wie je aanwijst of net aanwees: de ene krimpt terwijl de andere groeit
  const KOP=new Map;
  const letter=(gr,dik)=>`${dik} ${gr}px "${dik==800?'Big Shoulders Display':'Familjen Grotesk'}"`, meet=(t,gr,dik)=>{const k=dik+' '+gr+t;let w=BR.get(k);if(w==null){x.font=letter(gr,dik);BR.set(k,w=x.measureText(t).width)}return w};
  const metJaar=(i,t)=>t+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''), past=(t,max,gr,dik)=>{if(meet(t,gr,dik)<=max)return t;while(t.length>4&&meet(t+'…',gr,dik)>max)t=t.slice(0,-1);return t.trim()+'…'};
  const tussen=(v,a,b)=>Math.max(a,Math.min(b,v));
  // de randen waartussen de boom oprekt: wat buiten beeld ligt, blijft waar het is
  const rand=()=>[z.k==1?6:0,z.k==1?W-6:W,z.ky==1?(s.tijd?top()+52:14):0,z.ky==1?H-(o.onder?o.onder():90)+24:H];
  /* De lens van 'groot'. Wie veel ziet bewegen, wordt er misselijk van, en wie namen ziet verspringen, raakt de draad kwijt.
     De regel is telkens dezelfde: wat er onder de muis staat, blijft daar staan en wordt groot.
     - Beweegt de muis rustig, dan gaat de lens mee. Je gaat van naam naar naam alsof de boom echt zo groot is; enkel aan de
       rand van de lens komen er namen bij en gaan er weg.
     - Beweegt de muis snel, dan staat alles stil, zodat je kan mikken. Vertraagt ze ver van de vorige plek, dan komt daar een
       nieuwe lens, en glijdt iedereen in één keer van zijn oude naar zijn nieuwe plaats.
     - Ligt de muis stil, dan ligt alles stil. Staat ze in een leeg stuk, dan wordt de boom weer gewoon.
     c is het midden op het scherm, d de plek in de gewone boom die daar te zien is en m hoe sterk ze vergroot. */
  const reik=()=>[Math.min(540,W*.5),Math.min(320,H*.45)], zacht=(v,a,b)=>{const u=tussen((v-a)/(b-a),0,1);return u*u*(3-2*u)}, val=(q,vol)=>1-zacht(q,vol,1);
  // één richting van de lens: d komt op c, daar rond is alles m keer groter, en vanaf a en b blijft alles waar het is
  const as1=(c_,d,m,R,lo,hi)=>{const a=Math.max(lo,Math.min(c_-R,d-40)),b=Math.min(hi,Math.max(c_+R,d+40));return {c:c_,d,a,b,l:m*(d-a)/(c_-a),r:m*(b-d)/(b-c_)}};
  const heen=(q,v)=>{if(v<=q.a||v>=q.b)return v;const l=v<q.d,k=l?q.l:q.r,t=l?(q.d-v)/(q.d-q.a):(v-q.d)/(q.b-q.d),u=k*t/((k-1)*t+1);return l?q.c-(q.c-q.a)*u:q.c+(q.b-q.c)*u};
  const terug=(q,p)=>{if(p<=q.a||p>=q.b)return p;const l=p<q.c,k=l?q.l:q.r,u=l?(q.c-p)/(q.c-q.a):(p-q.c)/(q.b-q.c),t=u/(k-(k-1)*u);return l?q.d-t*(q.d-q.a):q.d+t*(q.b-q.d)};
  // Hoe sterk vergroot de lens? Zo dat er rond de muis plaats is voor een twintigtal namen, dicht of dun bezaaid, en dat ook
  // een echtpaar dat vlak bij elkaar staat uit elkaar gaat
  const sterkte=(v,wil,r)=>{wil=Math.min(wil,r*.6);return v>=wil?1:wil*(1-v/r)/(v*(1-wil/r))};
  function maten([bx,by]){let i=0,d=1e9;for(let j=0;j<V;j++)if(!s.tijd||ZIE[j]){const q=(sx(PX[j])-bx)**2+(sy(PY[j])-by)**2;if(q<d){d=q;i=j}}
    const g=N[i][G],[Rx,Ry]=reik(),mx=s.tijd?1:Math.min(9,sterkte(W*.97*z.k*(GX[Math.min(GENS,g+1)]-GX[Math.min(GENS-1,g)]),Math.min(108,W*.24),Rx)),br=Math.min(210,W*.4)/mx,bij=[],hier=[];
    for(let j=0;j<V;j++)if((!s.tijd||ZIE[j])&&Math.abs(sx(PX[j])-bx)<(s.tijd?120:br)){const y=sy(PY[j]),h=Math.abs(y-by);bij.push(h);if(h<150)hier.push([N[j][G],y,h])}bij.sort((a,b)=>a-b);
    const my=sterkte(Math.max(.5,bij[Math.min(15,bij.length-1)]??60),165,Ry),kier=[];hier.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(let j=1;j<hier.length;j++)if(hier[j][0]==hier[j-1][0]&&hier[j][2]<170/my)kier.push(hier[j][1]-hier[j-1][1]);kier.sort((a,b)=>a-b);
    return [mx,Math.min(26,Math.max(my,Math.min(my*2.6,11/Math.max(.3,kier[kier.length>>2]??99))))]}
  // De randen per richting [lo, hi, eerste, laatste, van, tot]: tussen lo en hi rekt de boom op, van eerste tot laatste staan
  // er mensen, en die mogen op het scherm tussen van en tot komen. Loopt de boom voorbij het scherm door, dan is er geen rand
  let randen=null;const zoekRanden=()=>{const [l,r,t,b]=rand(),ver=1e5,uit=(P_,f,G_,a,b_,va,tb)=>{const e=f(Math.min(...P_)),n=f(Math.max(...P_));return [e<0?-ver:a,n>G_?ver:b_,e,n,e<0?-ver:a+va,n>G_?ver:b_-tb]};
    const naam_=Math.min(170,W*.3),sp=spiegel();return [uit(PX,sx,W,l,r,sp?naam_:18,s.tijd?20:sp?18:naam_),uit(PY,sy,H,t,b,24,12)]};
  const lensAs=n=>as1(A.c[n],A.d[n],A.m[n],reik()[n],randen[n][0],randen[n][1]);
  const binnen=(p,n)=>tussen(p,randen[n][4],n?randen[n][5]:randen[n][1]-16);
  // de dichtste persoon bij een plek, met X en Y als plaatsen
  const bijWie=(mx,my,X,Y)=>{let d=1e9,b=-1;for(let i=0;i<V;i++)if(fel(i)){let a=X(i)-mx;const e=Y(i)-my;if(s.tijd)a=a>0?a:Math.min(0,xe(i)-mx);const q=a*a+e*e;if(q<d){d=q;b=i}}return [b,Math.sqrt(d)]};
  function lensOpen(){randen=zoekRanden();const c_=[binnen(muis[0],0),binnen(muis[1],1)],[i,ver]=bijWie(...c_,VX?ax:j=>sx(PX[j]),VY?ay:j=>sy(PY[j]));if(i<0)return;
    if(ver>(A?110:90)){A=null;return}
    // wie je aanwijst, blijft staan waar hij staat
    const m=maten([sx(PX[i]),sy(PY[i])]),d=[sx(PX[i])+(c_[0]-(VX?ax(i):sx(PX[i])))/m[0],sy(PY[i])+(c_[1]-(VY?ay(i):sy(PY[i])))/m[1]];let wie=ver<90?i:-1;const d0=[...d];
    // Dicht bij een rand is er weinig plaats om uit te vergroten. Zolang je nog geen namen kan lezen, mag de boom wat naar
    // binnen schuiven, en helemaal tegen de rand sta je bij de eerste of de laatste
    if(!(E&&E[i]>.35)){let mee=false;for(const n of s.tijd?[1]:[0,1]){const [,,eerste,laatste,van,tot]=randen[n],begin=c_[n]<(van+tot)/2,rest=Math.max(0,begin?c_[n]-van:tot-c_[n]),u=(n?14:24)+1e4*(1-zacht(rest,6,40)),w=begin?Math.min(d[n],Math.max(d[n]-u,eerste+rest/m[n])):Math.max(d[n],Math.min(d[n]+u,laatste-rest/m[n]));if(Math.abs(w-d[n])>.5){d[n]=w;mee=true}}
      if(mee){const [j,q]=bijWie(...d,k=>sx(PX[k]),k=>sy(PY[k]));if(q<45){wie=j;d[0]=sx(PX[j]);d[1]=sy(PY[j])}else[d[0],d[1]]=d0}}
    if(s.tijd)d[0]=c_[0];A={c:c_,d,m,nieuw:true};if(wie>=0){hov=wie;sinds=performance.now()}}
  // één stap van de lens. Geeft terug of ze stilligt
  function lensStap(dt,kort){const naar=[binnen(muis[0],0),binnen(muis[1],1)],ver=Math.hypot(naar[0]-A.c[0],naar[1]-A.c[1]);
    if(ver>Math.min(200,W*.35)){if(vaart<240)lensOpen();return false}
    // naast de boom gaat de lens niet mee: daar valt niets te vergroten
    if(hov<0&&!kort){if(vaart>=140)return false;if(bijWie(muis[0],muis[1],ax,ay)[1]>110)A=null;return true}
    const f=kort?1:(1-Math.exp(-dt/55))*(1-zacht(vaart,450,800));let weg_=0;
    for(const n of [0,1]){const [,,eerste,laatste,van,tot]=randen[n],p=A.c[n]+(naar[n]-A.c[n])*f,w=p-A.c[n],m=A.m[n],vooruit=w>0;
      // wat onder de muis ligt, blijft daar liggen. Is er in de richting van de muis meer boom dan scherm, dan schuift hij wat
      // tegemoet, en dicht bij een rand meer: zo krijgen ook de laatste namen plaats
      let d=terug(lensAs(n),p);const rest=Math.max(1,vooruit?tot-p:p-van),boom_=Math.max(0,vooruit?laatste-d:d-eerste);d+=Math.sign(w)*Math.min(boom_,Math.abs(w)*tussen(boom_*m/rest-1,0,.35+1.4*(1-zacht(rest,20,160)))/m);
      A.c[n]=p;A.d[n]=d;weg_+=Math.abs(w)}
    if(weg_>.05){const m=maten(A.d),k=1-Math.exp(-weg_/260);for(const n of [0,1])A.m[n]+=(m[n]-A.m[n])*k}
    return ver<.3}
  function doelen(){const [l,r,t,b]=rand();
    if(A){const [qx,qy]=[lensAs(0),lensAs(1)],[Rx,Ry]=reik(),[cx,cy]=A.c,R=Math.min(260,H*.42,W*.44);
      for(let i=0;i<V;i++){const a=sx(PX[i]),y=sy(PY[i]),X=s.tijd?a:heen(qx,a),Y=heen(qy,y);DX[i]=a+(X-a)*val(Math.abs(Y-cy)/(Ry*1.3),.45);DY[i]=y+(Y-y)*(s.tijd?1:val(Math.abs(X-cx)/Rx,.45));
        const dx=s.tijd?1.5*Math.max(0,a-cx,cx-xe(i)):(DX[i]-cx)/1.3,e=tussen(1.2-Math.hypot(dx,DY[i]-cy)/R,0,1);DE[i]=e*e*(3-2*e)}}
    else if(open){const {wie,van,naar}=open,lijn=(v,a,b_,p,q,lo,hi)=>v<=lo||v>=hi?v:v<a?lo+(v-lo)*(p-lo)/(a-lo||1):v>b_?hi-(hi-v)*(hi-q)/(hi-b_||1):p+(v-a)/(b_-a||1)*(q-p);
      for(let i=0;i<V;i++){const w=wie.get(i),a=sx(PX[i]),y=sy(PY[i]);DE[i]=w?1:0;DX[i]=w?w[0]:s.tijd?a:lijn(a,van[0],van[1],naar[0],naar[1],l,r);DY[i]=w?w[1]:lijn(y,van[2],van[3],naar[2],naar[3],t,b)}}
    else for(let i=0;i<V;i++){DX[i]=sx(PX[i]);DY[i]=sy(PY[i]);DE[i]=0}}
  // de tak rond iemand: naar het kind toe tot er genoeg mensen in zitten, en dan zoveel generaties als er plaats is
  function klapOpen(i){const [l_,r_,t,b]=rand(),sp=spiegel(),M_=v=>sp?W-v:v,[l,r]=sp?[W-r_,W-l_]:[l_,r_],smal=W<600,kan=q=>!s.tijd||ZIE[q];let w=i;for(let n=0;n<3&&w&&N[w][K]>=0&&kan(N[w][K])&&TAKMAAT[w]<14;n++)w=N[w][K];
    const wie=new Map,trap=[[w]],plaats=Math.max(6,Math.floor((b-t-34)/(smal&&!s.tijd?42:22))),diep=s.tijd?9:smal?4:Math.min(9,Math.floor((W-130)/96)+1),maat_=smal?13:14;let rijen=1;
    while(trap.length<diep){const v=trap.at(-1).flatMap(q=>KINDEREN[q]).filter(kan);if(!v.length)break;const alle=[...trap.flat(),...v],in_=new Set(alle),bl=s.tijd?alle.length:alle.filter(q=>!KINDEREN[q].some(k=>in_.has(k))).length;if((bl>plaats||alle.length>46)&&trap.flat().includes(i))break;trap.push(v);rijen=bl}
    const lijst=trap.flat(),in_=new Set(lijst),trede=q=>N[q][G]-N[w][G],kol=s.tijd?0:smal?(W-186)/3:tussen((W*.72-90)/Math.max(1,trap.length-1),90,164),rij=tussen((b-t)*.86/Math.max(1,rijen),20,s.tijd?30:46),h=rij*Math.max(0,rijen-1);
    const eindigt=lijst.filter(q=>!KINDEREN[q].some(k=>in_.has(k))),lang=Math.max(...eindigt.map(q=>trede(q)*kol+Math.min(smal?150:230,meet(metJaar(q,kortNaam(q)),maat_,500))))+30;
    const X0=tussen(M_(ax(i))-trede(i)*kol,l+30,Math.max(l+30,r-lang));let n=0;
    const leg_=q=>{const k=KINDEREN[q].filter(v=>in_.has(v));let y;if(s.tijd){k.slice(0,1).forEach(leg_);y=rij*n++;k.slice(1).forEach(leg_)}else{const ys=k.map(leg_);y=ys.length?(ys[0]+ys.at(-1))/2:rij*n++}wie.set(q,[s.tijd?sx(PX[q]):X0+trede(q)*kol,y]);return y};leg_(w);
    const Y0=tussen(ay(i)-wie.get(i)[1],t+30,Math.max(t+30,b-h-14));for(const v of wie.values())v[1]+=Y0;
    // elke naam krijgt de plaats tot aan de volgende stip op die hoogte: eerst met het jaartal, dan zonder
    for(const [q,p] of wie){let max=r-p[0]-14;if(!s.tijd)for(const v of wie.values())if(v[0]>p[0]+4&&v[1]-p[1]>-21&&v[1]-p[1]<14)max=Math.min(max,v[0]-p[0]-18);
      const kn=kortNaam(q),t_=[metJaar(q,kn),kn].find(u=>meet(u,maat_,500)<=max)??past(max<110?kn.split(' ')[0]:kn,max,maat_,500);p.push(t_,max);NT[q]=[t_,maat_,500,8,-6,meet(t_,maat_,500)]}
    const q=[...wie.keys()],xs=q.map(j=>sx(PX[j])),ys=q.map(j=>sy(PY[j])),xa=s.tijd?Math.min(...xs):X0,X1=Math.max(...q.map(j=>Math.max(wie.get(j)[0]+NT[j][5]+24,s.tijd?xe(j)+14:0)));
    open={wie,van:[Math.min(...xs)-3,Math.max(...xs)+3,Math.min(...ys)-2,Math.max(...ys)+2],naar:[xa-24,Math.min(r-4,X1),Math.max(t+4,Y0-30),Math.min(b-2,Y0+h+16)]};
    open.blad=[Math.max(l,xa-22),open.naar[2],Math.min(r,X1),open.naar[3]];
    if(sp){for(const [j,p] of wie){p[0]=W-p[0];NT[j][3]=-8-NT[j][5]}for(const [v,q] of [[open.naar,1],[open.blad,2]])[v[0],v[q]]=[W-v[q],W-v[0]]}go()}
  const inBlad=(x_,y_)=>open&&x_>open.blad[0]&&x_<open.blad[2]&&y_>open.blad[1]&&y_<open.blad[3];
  // wie is het dichtst bij de muis? Een ander moet duidelijk dichter zijn, en even wachten: anders springt de zwarte lijn heen en weer
  let sinds=0;function dichtst(){if(!muis)return -1;let eigen=1e9;const [mx,my]=muis,bin=inBlad(mx,my);let d=90**2,b=-1;for(const i of bin?open.wie.keys():N.keys()){let a=(A?DX[i]:ax(i))-mx;const e=(A?DY[i]:ay(i))-my;if(s.tijd){if(!ZIE[i])continue;a=a>0?a:Math.min(0,xe(i)-mx)}
      // ook de naam zelf telt, met de stip als eerste keuze
      const t_=E&&(i==kopWie?kopVak:E[i]>.3&&(bin||NA[i]>.5)&&NT[i]);if(t_&&e>-4&&e<22){const u=mx-ax(i)-Math.min(0,t_[3]),w=t_[5]+Math.abs(t_[3]);if(u>=0&&u<=w)a=Math.min(Math.abs(a),3+Math.abs(mx-ax(i))*.06)}
      const q=a*a+e*e;if(i==hov)eigen=q;if(q<d){d=q;b=i}}
    if(b!=hov){const t=performance.now();if(hov>=0&&eigen<90**2&&(Math.sqrt(eigen)<Math.sqrt(d)*1.3+4||t-sinds<110&&eigen<40**2))return hov;sinds=t}return b}
  function wijs(mx,my,echt){const t=performance.now();if(muis){const v=Math.hypot(mx-muis[0],my-muis[1])/Math.max(4,t-muis[2])*1000;vaart+=(v-vaart)*.4}muis=[mx,my,t];
    hov=vaart>700?-1:dichtst();
    klapStraks();
    if(echt)c.style.cursor=hov>=0?'pointer':'grab';go()}
  // de tak klapt pas open als je even bij iemand blijft
  let straks=-1;const klapStraks=()=>{if(s.loep!='tak'||hov==straks)return;clearTimeout(wacht);straks=hov;const i=hov;if(i>=0&&!open?.wie.has(i))wacht=setTimeout(()=>{if(muis&&hov==i)klapOpen(i)},open?190:90)};
  // na het schuiven met een vinger blijft staan wat je zag, tot je iets anders doet. Wie erbij hoort, meldt meld() aan de pagina
  let blijft=false,gemeld=-1;const meld=i=>{if(i!=gemeld)o.los?.(gemeld=i)}, nietMeer=()=>{if(blijft){blijft=false;meld(-1)}};
  const klapDicht=()=>{nietMeer();clearTimeout(wacht);straks=-1;muis=null;if(A||open){A=open=null;go()}};
  // meteen terug naar de gewone boom, als het venster of de ordening verandert
  const plat=()=>{nietMeer();clearTimeout(wacht);cancelAnimationFrame(lus);lus=0;bezig=false;kopWie=-1;NA.fill(0);A=open=muis=blad=VX=VY=E=null;SPOOR.clear();KOP.clear();for(const u of [UX,UY,UE,BU])u.fill(0);op=vaart=0};
  const go=()=>{if(!lus){laatst=performance.now();lus=requestAnimationFrame(stap)}};
  function stap(n){lus=0;if(!c.isConnected)return;const dt=tussen(n-laatst,4,48),kort=stil();laatst=n;vaart*=Math.exp(-dt/90);
    if(muis&&s.loep=='groot'&&!A&&vaart<240&&!glijdt)lensOpen();
    const stil_=A?A.nieuw||lensStap(dt,kort):true,mee=A&&!A.nieuw&&VX;OX.set(DX);OY.set(DY);doelen();
    // wat de lens zelf verschuift, volgt meteen; enkel naar een nieuwe lens is het een glijdende beweging
    if(mee)for(let i=0;i<V;i++){VX[i]+=DX[i]-OX[i];VY[i]+=DY[i]-OY[i]}if(A)A.nieuw=false;if(!VX){VX=Float32Array.from(N,(_,i)=>sx(PX[i]));VY=Float32Array.from(N,(_,i)=>sy(PY[i]));E=new Float32Array(V);for(const [i,n] of RN){NT[i]=[...n];NA[i]=1}}
    const d=dt/1000,vr=(P_,U,D)=>veer(P_,U,D,d,7.5,kort);
    const f=kort?1:1-Math.exp(-dt/110);let m=Math.max(vr(VX,UX,DX),vr(VY,UY,DY),vr(E,UE,DE)*40);
    const wil=A||open?1:0;op+=(wil-op)*f;if(open){if(blad&&op>.05)m=Math.max(m,vr(blad,BU,open.blad)*.3);else blad=[...open.blad]}
    const licht=hov>=0?hov:vastP;let vloeit=false;if(licht>=0&&!SPOOR.has(licht))SPOOR.set(licht,0);
    for(const [i,al] of SPOOR){const u=i==licht?1:0,v=Math.abs(u-al)<.04||kort?u:al+(u-al)*f;v||i==licht?SPOOR.set(i,v):SPOOR.delete(i);if(v!=u)vloeit=true}
    const rust=stil_&&m<.3&&!vloeit&&!(muis&&n-sinds<340)&&Math.abs(wil-op)<.01&&vaart<60;
    if(muis&&vaart<700){hov=dichtst();klapStraks()}if(blijft)meld(hov);
    if(rust){op=wil;if(!wil){VX=VY=E=blad=null;bezig=false;NA.fill(0);SPOOR.clear()}}
    deel=f;teken();deel=0;if((!rust||bezig)&&!lus)lus=requestAnimationFrame(stap)}
  // tekent de opgerekte boom: eerst de rest, dan wat eruit springt
  function tekenUit(licht){const Q=new Map,klap=!!blad,K_=kantK();
    for(let i=1;i<V;i++){if(s.tijd&&!ZIE[i])continue;const p=N[i],e=E[i],l=Math.round(e*8),f=fel(i)&&(!s.jaar||leeft(i))&&(!focus||focus.has(i)),d=l>1&&los(p[K],i),w=breed(i),key=[p[TK],w,l,d?1:0,f?1:0].join();
      if(!Q.has(key))Q.set(key,[new Path2D,p[TK],w,l,d,f]);const q=Q.get(key)[0];if(!s.tijd||ZIE[p[K]])takje(q,p[K],i);
      if(s.tijd){const y=ay(i);q.moveTo(ax(i),y);q.lineTo(xe(i),y)}}
    const rijen=[...Q.values()].sort((a,b)=>a[3]-b[3]),streep=([q,t,w,l,d,f])=>{const e=l/8;x.strokeStyle=kl['t'+t];x.lineWidth=(t==ADEL&&!l&&!(s.tijd&&RIJ>=4)?.8:w)+e*.9;x.globalAlpha=(f?.92:.12)*(1-(klap?.72:.5)*op*(1-e));x.setLineDash(d?[5,5]:[]);x.stroke(q)};
    for(const r of rijen)if(!klap||r[3]<4)streep(r);x.setLineDash([]);x.globalAlpha=1;
    // de stippen: kleiner waar ze anders tegen elkaar plakken
    const pad_=licht>=0?pad(licht):[],weg=new Set(pad_),ST=new Map;for(let i=0;i<V;i++)if(E[i]>.1||weg.has(i)){let d=99;for(const j of BUREN[i])d=Math.min(d,Math.hypot(VX[i]-VX[j],VY[i]-VY[j]));ST.set(i,Math.max(weg.has(i)?2.1:.8,Math.min(2+E[i]*3.2,d*.42)))}
    // rechts onderaan staan de knoppen om te zoomen
    const rechts=(o.rechts?.()??W)-8,onderaan=H-(o.onder?o.onder():90)+14,boven=s.tijd?top()+28:0;
    const vak=[],punt=[];for(const [i,r] of ST)if(r>2)punt.push([ax(i)-r,ay(i)-r,ax(i)+r,ay(i)+r,i]);
    const botst=(l,i,a,b,e,d)=>l.some(q=>q[4]!==i&&a<q[2]&&e>q[0]&&b<q[3]&&d>q[1]);
    // de namen aan de rand vagen weg: als de boom uitrekt, staan ze niet meer naast hun eigen lijnen
    const zetRand=()=>{if(op<.98)for(const [i,t,gr,a,b,w] of randNamen()){mist(a,b,w,gr,1-op);LAAT.push([i,t,gr,800,a,b,1,1-op])}};
    // zoekt een vrije plek: eerst waar de naam al stond, dan aan de kant van de voorouders, anders aan de andere, met en zonder jaartal
    const plek=(i,ts,gr,dik,m=1,links=1)=>{const was=NA[i]>.1&&NT[i],probeer=(kant,t)=>{const w=meet(t,gr,dik)*m,dx=kant>0?6+E[i]*3:-6-E[i]*3-w,a=ax(i)+dx,b=ay(i)-6-E[i]*2,g=gr*m*.8;if(a<4||a+w>W-4||b-g<boven||b>H||b>onderaan&&a+w>rechts)return;
        if(!botst(vak,-1,a,b-g,a+w+4,b+2)&&!botst(punt,i,a,b-g,a+w,b-1)){vak.push([a-3,b-g,a+w+5,b+2]);return [t,gr,dik,dx,b-ay(i),w]}};
      if(was&&ts.includes(was[0])){const p=probeer(was[3]>0?1:-1,was[0]);if(p)return p}
      for(const kant of links?[K_,-K_]:[K_])for(const t of ts){const p=probeer(kant,t);if(p)return p}};
    const schrijf=(i,[t,gr,dik,dx,dy,w],al)=>{if(al<.02)return;const m=w/meet(t,gr,dik),a=ax(i)+dx,b=Math.max(gr,ay(i)+dy);mist(a,b,w,gr*m,al);LAAT.push([i,t,gr,dik,a,b,m,al])};
    // bij een grote verplaatsing vervaagt een naam onderweg, en verschijnt hij waar hij aankomt. Bij een tak verdwijnt hij intussen helemaal
    const thuis=i=>{const w=Math.hypot(DX[i]-VX[i],DY[i]-VY[i]);return klap?tussen(1-(w-3)/18,0,1):1-.7*zacht(w,40,200)};
    x.lineJoin='round';x.textAlign='left';bezig=false;let kop=null;const al=SPOOR.get(licht)??1;const vol=licht>=0?(naam(licht)+'\u2002'+jaren(licht)).trim():'';
    const stippen_=()=>{for(const [i,r] of ST)if(i!=licht)stip(i,r);for(const [h,u] of SPOOR){x.globalAlpha=u;for(const i of pad(h))if(i!=licht)stip(i,ST.get(i)??2.1,kl.ink)}x.globalAlpha=1;if(licht>=0)stip(licht,(klap?4:5)+3*al)};
    const lijnWeg=()=>{x.strokeStyle=kl.ink;x.lineWidth=klap?2.6:3.4;for(const [h,u] of SPOOR){const r=pad(h),q=new Path2D;for(let n=0;n<r.length-1;n++)takje(q,r[n+1],r[n]);x.globalAlpha=u;x.stroke(q)}x.globalAlpha=1;if(!klap)stippen_()};
    if(klap){for(const [i,[t,gr,dik]] of RN)if(E[i]<.3){const p=plek(i,[t],gr,dik,1,0);if(!p)continue;const a=ax(i)+p[3],b=ay(i);schrijf(i,p,a<blad[2]+8&&a+p[5]>blad[0]-8&&b-gr<blad[3]+8&&b>blad[1]-8?1-op:1)}
      zetRand();zetLetters();
      x.save();x.globalAlpha=op;x.shadowColor='rgb(0 0 0/.22)';x.shadowBlur=28;x.shadowOffsetY=10;x.fillStyle=kl.bg;x.beginPath();x.roundRect(blad[0],blad[1],blad[2]-blad[0],blad[3]-blad[1],12);x.fill();x.restore();x.globalAlpha=op;x.strokeStyle=kl.lijn;x.lineWidth=1;x.stroke();x.globalAlpha=1;
      for(const r of rijen)if(r[3]>=4)streep(r);x.setLineDash([]);x.globalAlpha=1;lijnWeg();
      for(let i=0;i<V;i++)if(E[i]>.2&&NT[i]&&i!=licht)schrijf(i,NT[i],(E[i]-.2)/.8*thuis(i)*(fel(i)?1:.3));stippen_();
      if(licht>=0){const m=open?.wie.get(licht)?.[3]??W,t=[vol,naam(licht)].find(u=>meet(u,17,600)<=m)??naam(licht),w=meet(t,17,600);kop=[t,17,600,kantK()<0?Math.max(-10-w,4-ax(licht)):Math.min(10,W-w-4-ax(licht)),-9,w]}}
    else{const tk=h=>{const [t,k]=KOP.get(h),w=meet(t,17,600),a=tussen(ax(h)+(k>0?10:-10-w),4,W-w-4);return [t,17,600,a-ax(h),-9,w]};
      // Er is maar één naam per persoon: wie je aanwijst, diens naam groeit op zijn plaats, en die van de vorige krimpt terug.
      // De kant en de tekst worden één keer gekozen: die van de naam die er al stond, of anders waar er plaats is
      if(kopStand.i!=licht){const oud=kopStand.i,e=KOP.get(oud);if(e&&E[oud]>.3){const w=meet(e[0],14,500);NT[oud]=[e[0],14,500,e[1]>0?6+E[oud]*3:-6-E[oud]*3-w,-6-E[oud]*2,w];NA[oud]=1}
        if(licht>=0&&!KOP.has(licht)){const kort_=kortNaam(licht),er=NA[licht]>.3&&NT[licht],ts=[metJaar(licht,kort_),kort_],links=(k,w)=>ax(licht)+(k>0?10:-10-w),past_=(k,w)=>links(k,w)>=4&&links(k,w)+w<=W-4,
            vrij=(k,w)=>{const a=links(k,w),b=ay(licht)-9;if(!past_(k,w))return false;for(let j=0;j<V;j++)if(j!=licht&&E[j]>.25&&(VX[j]+4>a&&VX[j]-4<a+w&&VY[j]>b-17&&VY[j]<b+3))return false;return true};
          const w=meet(ts[0],17,600);KOP.set(licht,er&&ts.includes(er[0])&&past_(er[3]>0?1:-1,meet(er[0],17,600))?[er[0],er[3]>0?1:-1]:[ts[0],vrij(K_,w)||!vrij(-K_,w)&&past_(K_,w)?K_:-K_])}
        kopStand={i:licht}}
      if(licht>=0){kop=tk(licht);vak.push([ax(licht)+kop[3]-3,ay(licht)-23,ax(licht)+kop[3]+kop[5]+5,ay(licht)-7])}
      for(const h of KOP.keys())if(h!=licht&&!SPOOR.has(h))KOP.delete(h);
      // wie al een naam heeft, houdt die en zijn plaats: anders flikkeren de namen bij elke beweging
      const uit=[],na=[];for(let i=0;i<V;i++)if(i!=licht&&(E[i]>(NA[i]>.5?.2:.3)&&fel(i)&&ST.get(i)>(NA[i]>.5?1.9:2.3)||RN.has(i)&&E[i]<=.2&&fel(i)))uit.push([E[i]>.2?E[i]+(NA[i]>.5?.5:0):.3,i]);else if(i!=licht&&NA[i]>.02&&NT[i]&&E[i]>.05){NA[i]*=1-Math.min(1,deel*1.7);na.push(i);bezig=true}else if(i!=licht)NA[i]=0;
      uit.sort((a,b)=>b[0]-a[0]);let n=0;for(const [,i] of uit){const groot=E[i]>.2,r=RN.get(i),p=groot&&n>90?null:groot?plek(i,[metJaar(i,kortNaam(i)),kortNaam(i)],14,500,.84+E[i]*.2):plek(i,[r[0]],r[1],r[2],1,0);
        // springt een naam naar de andere kant van zijn stip, dan verschijnt hij daar opnieuw
        if(p){if(NT[i]&&NA[i]>.1&&(NT[i][3]>0)!=(p[3]>0))NA[i]=0;NT[i]=p;if(groot)n++}
        const wil=p?thuis(i):0;NA[i]+=(wil-NA[i])*(wil<NA[i]?Math.min(1,deel*1.7):deel);if(Math.abs(wil-NA[i])<.03)NA[i]=wil;else bezig=true}
      const eigen=(h,u)=>{const k=tk(h),n=NT[h],v=zacht(u,0,1);if(!n||NA[h]<.05||n[0]!=k[0]||n[3]>0!=k[3]>0){if(n&&h!=licht)schrijf(h,n,NA[h]*(1-v));schrijf(h,[...k.slice(0,5),k[5]*(.86+.14*v)],v);return}
        const p=[3,4,5].map(q=>n[q]+(k[q]-n[q])*v);if(v<1)schrijf(h,[k[0],14,500,...p],Math.max(NA[h],v));schrijf(h,[k[0],17,600,...p],v)};
      lijnWeg();for(const [,i] of uit)if(NT[i]&&!KOP.has(i))schrijf(i,NT[i],NA[i]*(E[i]>.2?Math.min(1,.64+E[i]*.5):1));for(const i of na)if(!KOP.has(i))schrijf(i,NT[i],NA[i]*.7);
      for(const [h,u] of SPOOR)if(h!=licht&&KOP.has(h))eigen(h,u);if(kop)eigen(licht,al)}
    if(klap&&kop)schrijf(licht,[...kop.slice(0,5),kop[5]*(.86+.14*al)],.35+.65*al);kopWie=kop?licht:-1;kopVak=kop;if(!klap)zetRand();zetLetters();
    // onderaan, altijd op dezelfde plek: wie het is
    if(licht>=0&&hov>=0&&!blijft){const rel=relatie(licht),t=(W>640?naam(licht)+', '+rel[0].toLowerCase()+rel.slice(1):rel)+(jaren(licht)?', '+jaren(licht):'');x.font='600 15px "Familjen Grotesk"';const w=x.measureText(t).width/2+16,y=H-(o.onder?o.onder():90)+(W>640?34:44),z=o.rechts?.()??W,a=tussen(W/2,w+4,Math.max(w+4,(z-w>w+12?z-8:W-4)-w));x.globalAlpha=op;x.beginPath();x.roundRect(a-w,y-18,2*w,36,6);x.fillStyle=kl.ink;x.fill();x.textAlign='center';x.fillStyle=kl.bg;x.fillText(t,a,y+5);x.textAlign='left';x.globalAlpha=1}}
  const kanWijs=()=>!start&&s.loep&&(s.tijd?RIJ<14:zk()<(focus?2.4:4));
  function raak(mx,my,r=start?26:22){let b=-1,d=r*r;for(let i=0;i<N.length;i++){let a=sx(PX[i])-mx;const e=sy(PY[i])-my;if(s.tijd){if(!ZIE[i])continue;a=a>0?a:Math.min(0,xe(i)-mx)}else if(opStam(i)){const e_=a+stam(i)*kantK();if(a*e_<0)a=0;else if(Math.abs(e_)<Math.abs(a))a=e_}const q=a*a+e*e;if(q<d){d=q;b=i}}return b}
  // Wie raak je met een tik? Enkel een naam die er staat, of de stip ervan: wie rondkijkt, mag niemand per ongeluk openen
  function tikNaam(mx,my){let b=-1,d=18;for(let i=0;i<V;i++){if(s.tijd&&!ZIE[i])continue;const n=VX?i==kopWie?kopVak:NA[i]>.5&&NT[i]:RN.get(i);if(!n)continue;
    const px=ax(i),py=ay(i),l=px+n[3],q=Math.min(Math.hypot(px-mx,py-my),1+Math.hypot(Math.max(0,l-mx,mx-l-n[5]),Math.max(0,py+n[4]-n[1]-my,my-py-n[4]-4)));if(q<d){d=q;b=i}}return b}
  // muis, vinger, wiel
  const P=new Map;let weg=0,lang=0,druk=false,snel_=[0,0,0],eerst=[0,0],knijp=false,gleed=0,rem=false;
  // past de hele boom in beeld, dan valt er niets te schuiven: dan wijst één vinger meteen aan, zoals de muis op een pc
  const heel=()=>s.tijd?BER[0]<=VOL[0]&&BER[1]>=VOL[1]:zk()<1.05;
  const schuif=(dx,dy)=>{if(s.tijd){const was=BER[0],q=schuifJaren(-dx/W/.97*(BER[1]-BER[0])),d=q[0]-was;if(d){NU=NU.map(u=>u+d);zetBereik(...q,1)}return d}const a=z.x,b=z.y;z.x+=dx;z.y+=dy;klem();nu();return a!=z.x||b!=z.y};
  // na een veeg glijdt de boom nog even door en komt hij zacht tot stilstand
  const glijUit=([vx,vy,t])=>{if(stil()||performance.now()-t>70||Math.hypot(vx,vy)<.12)return;const top_=Math.min(1,3/Math.hypot(vx,vy));vx*=top_;vy*=top_;let l=performance.now();cancelAnimationFrame(doel);const f=n=>{const d=Math.min(40,n-l);l=n;gleed=performance.now();const m=Math.exp(-d/320);vx*=m;vy*=m;if(schuif(vx*d,vy*d)&&Math.hypot(vx,vy)>.02&&c.isConnected)doel=requestAnimationFrame(f)};doel=requestAnimationFrame(f)};
  // inzoomen met de vingers trekt naar de dichtste persoon, zodat je niet in een leeg stuk belandt
  const trek=(mx,my,f)=>{if(s.tijd||f<=1)return;const i=raak(mx,my,170);if(i<0)return;const u=Math.min(.5,(f-1)*1.6);z.x+=(mx-sx(PX[i]))*u;z.y+=(my-sy(PY[i]))*u;klem()};
  // met een vinger gaat het over de plek erboven, anders ligt je vinger op de naam
  const vinger=(mx,my)=>{druk=true;nietMeer();wijs(mx,Math.max(20,my-56))};
  // lang duwen is op een iPhone ook tekst selecteren: dat mag op de boom niet
  if(!start)c.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  c.addEventListener('pointermove',e=>{const n=[e.offsetX,e.offsetY],v=P.get(e.pointerId);
    if(druk){e.preventDefault();P.set(e.pointerId,n);vinger(...n);return}
    if(v&&!start&&e.pointerType!='mouse'&&P.size==1&&!knijp&&heel()&&kanWijs()&&Math.hypot(n[0]-eerst[0],n[1]-eerst[1])>5){clearTimeout(lang);o.gebaar?.('schuif');P.set(e.pointerId,n);vinger(...n);return}
    if(v&&!start){if(Math.hypot(n[0]-v[0],n[1]-v[1])>3||weg>8){clearTimeout(lang);klapDicht()}P.set(e.pointerId,n);if(P.size==2){o.stap?.(1);const a=[...P].find(q=>q[0]!=e.pointerId)[1],r=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1;const f=r(n)/r(v),m=[(n[0]+a[0])/2,(n[1]+a[1])/2];trek(...m,f);zoom(f,...m);weg=99;if(!knijp){knijp=true;o.gebaar?.('zoom')}}else{hov=-1;weg+=Math.abs(n[0]-v[0])+Math.abs(n[1]-v[1]);
      const t=performance.now(),d=Math.max(1,t-snel_[2]),q=d>90?1:.45;snel_=[snel_[0]*(1-q)+(n[0]-v[0])/d*q,snel_[1]*(1-q)+(n[1]-v[1])/d*q,t];schuif(n[0]-v[0],n[1]-v[1])}tip();return}
    if(e.pointerType!='mouse')return;if(kanWijs()){wijs(...n,1);return}klapDicht();const i=raak(...n);if(i!=hov){hov=i;c.style.cursor=i>=0?'pointer':start?'default':'grab';nu()}tip(i>=0?tipPersoon(i):'',e.clientX,e.clientY)});
  c.addEventListener('pointerleave',e=>{if(e.pointerType!='mouse')return;klapDicht();if(hov>=0){hov=-1;nu()}tip()});
  c.addEventListener('pointerdown',e=>{cancelAnimationFrame(doel);if(!start){c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'}P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size==1){/* wie de boom tegenhoudt terwijl hij uitglijdt, tikt niemand aan */rem=performance.now()-gleed<80;weg=0;knijp=false;eerst=[e.offsetX,e.offsetY];snel_=[0,0,performance.now()]}else if(druk||blijft){druk=false;hov=-1;klapDicht()}
    // op een aanraakscherm wijs je iemand aan door even ingedrukt te houden, en gaat het over de plek erboven
    clearTimeout(lang);if(e.pointerType!='mouse'&&P.size==1&&kanWijs())lang=setTimeout(()=>{if(P.size==1&&weg<8){vinger(...P.get(e.pointerId))}},320)});
  c.addEventListener('pointercancel',e=>{P.delete(e.pointerId);clearTimeout(lang);druk=false;klapDicht();hov=-1});
  c.addEventListener('pointerup',e=>{const was=P.delete(e.pointerId);c.style.cursor='';clearTimeout(lang);if(druk){druk=false;if(hov>=0){blijft=true;meld(hov);go()}else klapDicht();return}if(was&&e.pointerType!='mouse'&&!start&&!P.size&&weg>8&&!knijp)glijUit(snel_);if(!was||weg>8||P.size||rem&&e.pointerType!='mouse')return;const vingers=e.pointerType!='mouse',i=vingers?tikNaam(e.offsetX,e.offsetY):VX&&muis?hov:raak(e.offsetX,e.offsetY,24);tip();
    if(blijft){if(i>=0)o.kies?.(i);else{hov=-1;klapDicht()}return}
    // op een aanraakscherm zijn de namen in de hele boom te klein om er één te kiezen: een tik brengt je er eerst dichterbij
    if(vingers&&!start&&heel()){o.stap?.(1);const j=raak(e.offsetX,e.offsetY,34);if(s.tijd||j<0)zoom(4,e.offsetX,e.offsetY);else vlieg({k:4,ky:4,x:W/2-PX[j]*4,y:H*.42-PY[j]*4});return}
    // in het overzicht blijft de boom staan na een klik; wie tikt of zonder hulp kijkt, vliegt erheen
    if(i>=0)o.kies?.(i,!(e.pointerType=='mouse'&&kanWijs()));else if(!start){if(vastP>=0)o.kies?.(-1);else{o.stap?.(1);zoom(2,e.offsetX,e.offsetY)}}});
  if(!start)c.addEventListener('wheel',e=>{e.preventDefault();o.stap?.(1);hov=-1;klapDicht();cancelAnimationFrame(doel);zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(e.ctrlKey?.01:.0028)),e.offsetX,e.offsetY)},{passive:false});
  kleuren();maat();
  if(o.opening){groei=0;plant();let t0=0;const f=n=>{t0||=n;const t=Math.min(1,(n-t0)/1900);groei=t<1?1.15*(1-(1-t**1.3)**2.1):2;if(!c.isConnected)return;teken();if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)}else nu();
  document.fonts.ready.then(()=>{BR.clear();nu()});
  return {s,zk,get uit(){return {op,open,hov,lens:A,rust:!lus,X:VX,Y:VY,E}},zet(q){const l='tijd' in q&&q.tijd!=s.tijd;Object.assign(s,q);if('loep' in q||l)plat();if(l){z={...HEEL};BER=[...VOL];s.jaar=0;weg_van();leg()}if('tak' in q&&focus){weg_van();if(s.tijd)naarJaren()}nu()},kies(i){if(blijft)klapDicht();vastP=i;hov=-1;if(i>=0&&focus&&!focus.has(i)){weg_van();if(s.tijd)naarJaren()}nu()},zoom(...a){if(blijft){hov=-1;klapDicht()}zoom(...a)},alles(){if(blijft){hov=-1;klapDicht()}weg_van();s.tijd?zetBereik(...VOL):vlieg({...HEEL})},tak:naarTak,
   // de jaren in beeld. x zegt waar een jaar op de hele tijdas ligt en jaar het omgekeerde, telkens van 0 tot 1
   jaren:{get in(){return BER.map(u=>Math.round(jx(u)))},get mensen(){return inJaren},x:j=>.015+.97*(xj(j)-VOL[0])/(VOL[1]-VOL[0]),jaar:v=>Math.max(JAREN[0],Math.min(JAREN[1],jx(VOL[0]+(v-.015)/.97*(VOL[1]-VOL[0])))),
    zet(a,b,sleept){if(focus){weg_van();sleept=0}zetBereik(xj(a),xj(b),sleept)},schuif(d,sleept){zetBereik(...schuifJaren(d/.97*(VOL[1]-VOL[0])),sleept)}},
   // links en rechts wisselen: wie in beeld is, blijft in beeld
   draai(){plat();if(!s.tijd){z.x=W-z.k*W-z.x;leg()}nu()},get focus(){return focusWie},plaats:i=>ax(i)/W,
   maat(glij){const oud=glij&&!stil()&&zk()<2&&!VX?[c.getBoundingClientRect().left,N.map((_,i)=>[sx(PX[i]),sy(PY[i])])]:0;if(oud)return ()=>{maat();klem();const d=oud[0]-c.getBoundingClientRect().left;VX=Float32Array.from(oud[1],q=>q[0]+d);VY=Float32Array.from(oud[1],q=>q[1]);E=new Float32Array(V);teken();go()};plat();maat();klem();nu();return ()=>{plat();maat();klem();nu()}},
   // waar je staat: hoe ver ingezoomd, op welke tak en bij wie. Zo kan Terug je daar opnieuw zetten
   get stand(){const u=spiegel()?1-z.k-z.x/W:z.x/W;return {z:z.k==1&&z.ky==1?0:[z.k,z.ky,u,z.y/H].map(v=>+v.toFixed(3)),t:s.tijd?1:0,f:focusWie,v:vastP,...(s.tijd&&(BER[0]>VOL[0]||BER[1]<VOL[1])?{b:BER.map(v=>+v.toFixed(4))}:{})}},
   herstel(q,ms){vastP=q.v;hov=-1;const zelfde=q.t==(s.tijd?1:0);if(q.f>=0&&zelfde)naarTak(q.f,ms);else{weg_van();if(s.tijd)zetBereik(...(zelfde&&q.b||VOL),0,ms===0);else vlieg(q.z&&zelfde?{k:q.z[0],ky:q.z[1],x:(spiegel()?1-q.z[0]-q.z[2]:q.z[2])*W,y:q.z[3]*H}:{...HEEL},ms)}nu()},kleuren(){kleuren();nu()},mini(m){mini=m;const g=e=>{const r=m.getBoundingClientRect();z.x=W/2-(e.clientX-r.left)/r.width*W*z.k;z.y=H/2-(e.clientY-r.top)/r.height*H*z.ky;klem();nu()};m.onpointerdown=e=>{o.stap?.(1);m.setPointerCapture(e.pointerId);g(e)};m.onpointermove=e=>e.buttons&&g(e)}};
}
