// De hele boom op een canvas: op de startpagina als beeld, bij "Alles" om in te slepen en te zoomen.
const LABEL_VAST=new Map([[0,'Roger'],...TAKKEN.map(i=>[i,N[i][NM]])]);
{for(const n of ['Karel de Grote','Clovis I','Boudewijn V van Vlaanderen','Margaretha II van Vlaanderen']){const i=N.findIndex(p=>p[TK]==ADEL&&p[NM]==n);if(i>=0)LABEL_VAST.set(i,n+', '+N[i][J])}
 LABEL_VAST.set(IX.get('759'),'Joanna van Haveskercke')}
// Roger, zijn vader en zijn moeder dichter bij het midden: zijn moeder heeft (nog) geen voorouders
const YB={0:.5,1:.47,2:.6}, yv=i=>YB[i]??N[i][Y];
// op de startpagina staat de titel linksboven: de stam vertrekt daar lager en de eerste stappen zijn breder
const YS=new Map([[0,.66],[1,.64],[2,.78],[IX.get('4'),.5],[IX.get('5'),.74],[IX.get('8'),.33],[IX.get('9'),.43],[IX.get('10'),.63],[IX.get('11'),.815]]), XS=[0,.03,.11,.22,.315,.4];

// de boom als takken: wie hangt achter wie, van boven naar onder, en hoeveel mensen telt elke tak
const KINDEREN=N.map(()=>[]),TAKMAAT=N.map(()=>1);N.forEach((p,i)=>{if(p[K]>=0)KINDEREN[p[K]].push(i)});KINDEREN.forEach(k=>k.sort((a,b)=>N[a][Y]-N[b][Y]));
[...N.keys()].sort((a,b)=>N[b][G]-N[a][G]).forEach(i=>{if(N[i][K]>=0)TAKMAAT[N[i][K]]+=TAKMAAT[i]});
// wie staat er vlak naast in de boom? Staan ze dicht op elkaar, dan worden hun stippen kleiner
const BUREN=N.map(p=>p[K]>=0?[p[K]]:[]);{const g=[];N.forEach((p,i)=>(g[p[G]]??=[]).push(i));for(const q of g)if(q){q.sort((a,b)=>yv(a)-yv(b));q.forEach((i,n)=>{if(n){BUREN[i].push(q[n-1]);BUREN[q[n-1]].push(i)}})}}

function veld(c,o={}){
  const x=c.getContext('2d'),start=!!o.start;const HEEL={k:1,ky:1,x:0,y:0};let W,H,dpr,z={...HEEL},hov=-1,vastP=-1,plan=0,groei=1,PX=[],PY=[],kl={},doel=null,mini=null,focus=null;
  const s={tijd:false,tak:-1,jaar:0,zeker:false,loep:lees('loep','groot')};
  const liggend=()=>!(start&&innerWidth<=900);
  function kleuren(){const g=getComputedStyle(c),e=document.createElement('i'),k=v=>{e.style.color='var('+v+')';return getComputedStyle(e).color};c.parentNode.append(e);kl={bg:k('--bg'),ink:k('--ink'),dim:k('--dim'),lijn:k('--lijn')};e.remove();for(const t of [0,1,2,3,4,5,6,7,8,'x'])kl['t'+t]=g.getPropertyValue('--t'+t).trim()}
  function maat(){W=c.clientWidth;H=c.clientHeight;dpr=Math.min(2,devicePixelRatio||1);c.width=W*dpr;c.height=H*dpr;leg()}
  const xg=g=>.015+GX[g]*.97, xj=j=>j<1330?.015+(j-100)/1230*.42:.45+(j-1330)/680*.54;
  function leg(){const l=liggend(),bov=start?10:s.tijd?54:34,ond=start?10:o.onder?o.onder():90;
    N.forEach((p,i)=>{const u=s.tijd?xj(p[J]):xg(p[G]);
      if(start&&l){PX[i]=W*(XS[p[G]]??.4+(GX[p[G]]-GX[5])/(1-GX[5])*.585);PY[i]=bov+(YS.get(i)??N[i][Y])*(H-bov-ond)}
      else if(start){PX[i]=14+yv(i)*(W-28);PY[i]=H-16-Math.pow(GX[p[G]],.9)*(H-40)}
      else{PX[i]=u*W;PY[i]=bov+yv(i)*(H-bov-ond)}})}
  const sx=v=>v*z.k+z.x, sy=v=>v*z.ky+z.y, zk=()=>Math.sqrt(z.k*z.ky);
  const leeft=i=>N[i][J]<=s.jaar&&eind(i)>=s.jaar;
  const fel=i=>(s.tak<0||N[i][TK]==s.tak||(s.tak>=0&&N[i][G]<5&&pad(TAKKEN[s.tak]??IX.get('759')).includes(i)))&&(!s.zeker||i==0||!los(N[i][K],i));
  const ax=i=>VX?VX[i]:sx(PX[i]), ay=i=>VY?VY[i]:sy(PY[i]);
  function takje(q,a,b){const px=ax(a),py=ay(a),bx=ax(b),by=ay(b);
    if(Math.max(px,bx)<-20||Math.min(px,bx)>W+20||Math.max(py,by)<-20||Math.min(py,by)>H+20)return;
    q.moveTo(px,py);if(s.tijd){q.lineTo(px,by);return}
    if(liggend()){const m=(px+bx)/2;q.bezierCurveTo(m,py,m,by,bx,by)}else{const m=(py+by)/2;q.bezierCurveTo(px,m,bx,m,bx,by)}}
  const breed=i=>{const g=N[i][G];return (g<=2?4:g<=3?3.2:g<=4?2.6:g<=5?2.2:g<=7?1.6:1.05)*(zk()>2?1.25:1)*(start?1.1:1)};
  function teken(){plan=0;if(!W)return;
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
    if(s.tijd)as();
    x.save();if(groei<1){x.beginPath();liggend()?x.rect(0,0,W*groei,H):x.rect(0,H*(1-groei),W,H*groei);x.clip()}
    const licht=hov>=0?hov:vastP;if(VX)tekenUit(licht);else lijnen(licht);
    x.restore();if(!VX)letters(glas.aan?-1:licht);if(glas.aan)loep();if(mini)miniTeken();o.na?.()}
  function lijnen(licht){const Q=new Map;
    N.forEach((p,i)=>{if(i){const f=fel(i)&&(!s.jaar||leeft(i))&&(!focus||focus.has(i)),d=!start&&los(p[K],i),w=breed(i),key=[p[TK],w,d?1:0,f?1:0].join();
      if(!Q.has(key))Q.set(key,[new Path2D,p[TK],w,d,f]);const q=Q.get(key)[0];takje(q,p[K],i);
      if(s.tijd){const a=sx(PX[i]),y=sy(PY[i]);q.moveTo(a,y);q.lineTo(sx(xj(eind(i))*W),y)}}});
    if(s.tijd){const q=new Path2D;q.moveTo(sx(PX[0]),sy(PY[0]));q.lineTo(sx(xj(eind(0))*W),sy(PY[0]));Q.set('r',[q,0,4,0,1])}
    for(const [q,t,w,d,f] of Q.values()){x.strokeStyle=kl['t'+(t<0?'x':t)];x.lineWidth=t==ADEL&&zk()<3?(start?.9:focus?1.1:.8):w;x.globalAlpha=(f?(d&&zk()<2.5?.55:.92):.1)*(licht>=0&&!focus?.28:1);x.setLineDash(d&&zk()>=2.5?[5,5]:[]);x.stroke(q)}
    x.setLineDash([]);x.globalAlpha=1;
    if(s.jaar){for(const i of N.keys())if(leeft(i)&&fel(i)){stip(i,4.5)}}
    if(licht>=0){const r=pad(licht);x.strokeStyle=kl.ink;x.lineWidth=start?2.6:3;const q=new Path2D;for(let n=0;n<r.length-1;n++)takje(q,r[n+1],r[n]);x.stroke(q);for(const i of r)stip(i,i==licht?6:3.5,i==licht?null:kl.ink)}
    if(focus){for(const i of focus)stip(i,i==licht?6:2.6)}else if(licht<0&&zk()>=2)for(const i of N.keys())if(fel(i))stip(i,2.6)}
  const stip=(i,r,k)=>{const a=ax(i),b=ay(i);if(a<-9||a>W+9||b<-9||b>H+9)return;x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=k||kl['t'+(N[i][TK]<0?'x':N[i][TK])];x.fill();if(r>4){x.strokeStyle=kl.bg;x.lineWidth=2;x.stroke()}};
  function as(){x.font='500 13px "Familjen Grotesk"';x.fillStyle=kl.dim;x.strokeStyle=kl.lijn;x.lineWidth=1;x.textAlign='center';const px=(xj(1700)-xj(1600))*W*z.k/100,st=[10,20,50,100,200].find(n=>n*px>62)||200;
    for(let j=st*Math.ceil(100/st);j<=2000;j+=st){const v=sx(xj(j)*W);if(v<14||v>W-14)continue;x.beginPath();x.moveTo(v,30);x.lineTo(v,H);x.stroke();x.fillText(j,v,20)}}
  function letters(licht){if(groei<1)return;const vak=[],vrij=(l,t,r,b)=>{for(const v of vak)if(l<v[2]&&r>v[0]&&t<v[3]&&b>v[1])return 0;vak.push([l,t,r,b]);return 1};x.lineJoin='round';
    const zet=(i,t,vet,kleurtje)=>{const l=liggend();let a=sx(PX[i])+(l?8:0),b=sy(PY[i])+(!i&&!start&&zk()<2?-18:l?-7:TAKKEN.indexOf(i)%2?10:-9);if(a<-160||a>W||b<6||b>H+4)return;const gr=vet>1?17:vet&&l?15:l?14:13;x.font=(vet?600:500)+' '+gr+'px "Familjen Grotesk"';const w=x.measureText(t).width;
      if(!l)a-=w/2;a=Math.max(4,Math.min(a,W-w-4));if(!vrij(a-3,b-gr,a+w+3,b+4))return;x.textAlign='left';x.strokeStyle=kl.bg;x.lineWidth=5;x.strokeText(t,a,b);x.fillStyle=kleurtje||kl.ink;x.fillText(t,a,b)};
    if(licht>=0&&!start){const r=pad(licht);zet(licht,naam(licht)+' '+jaren(licht),2);if(zk()>=1.5&&!focus)for(const i of r)zet(i,kortNaam(i),1)}
    if(focus)for(const i of focus){if(vak.length>240)break;zet(i,naam(i)+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''))}
    if(zk()<4&&!focus)for(const [i,t] of LABEL_VAST)if((!start||innerWidth>900||i&&i!=IX.get('759')))zet(i,t,1);
    if(!start&&!focus&&zk()>=2.2){const lim=vak.length+260;for(const i of N.keys())if((N[i][TK]!=ADEL||zk()>=4)&&fel(i)&&(!s.jaar||leeft(i))){if(vak.length>lim)break;zet(i,(zk()>6?naam(i):kortNaam(i))+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''))}}}
  // overzichtje rechtsonder, om te weten waar je bent
  function miniTeken(){const m=mini.getContext('2d'),w=mini.clientWidth,h=mini.clientHeight;mini.width=w*dpr;mini.height=h*dpr;mini.hidden=zk()<1.3;if(mini.hidden)return;m.scale(dpr*w/W,dpr*h/H);m.lineWidth=2.5;m.globalAlpha=.6;const Q={};N.forEach((p,i)=>{if(i){const q=Q[p[TK]]??=new Path2D;q.moveTo(PX[p[K]],PY[p[K]]);q.lineTo(PX[i],PY[i])}});for(const t in Q){m.strokeStyle=kl['t'+(t<0?'x':t)];m.stroke(Q[t])}
    m.globalAlpha=1;m.strokeStyle=kl.ink;m.lineWidth=2*W/w;m.strokeRect(-z.x/z.k,-z.y/z.ky,W/z.k,H/z.ky)}
  const nu=()=>{if(VX)go();else plan||=requestAnimationFrame(teken)};
  const perk=k=>Math.max(1,Math.min(70,k));
  const klem=()=>{z.k=perk(z.k);z.ky=perk(z.ky);z.x=Math.min(W*.3,Math.max(W*.7-W*z.k,z.x));z.y=Math.min(H*.4,Math.max(H*.6-H*z.ky,z.y));if(z.k==1)z.x=0;if(z.ky==1)z.y=0;if(zk()<1.15)focus=null};
  const zoom=(f,mx=W/2,my=H/2)=>{const k=perk(z.k*f),ky=perk(z.ky*f);z={k,ky,x:mx-(mx-z.x)*k/z.k,y:my-(my-z.y)*ky/z.ky};klem();nu()};
  function vlieg(t,ms=650){if(stil()){z={...t};klem();nu();return}const a={...z},t0=performance.now();cancelAnimationFrame(doel);const f=n=>{const u=Math.min(1,(n-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;for(const [k,v] of [['k','x'],['ky','y']]){z[k]=a[k]*(t[k]/a[k])**e;const q=t[k]==a[k]?e:(z[k]-a[k])/(t[k]-a[k]);z[v]=a[v]+(t[v]-a[v])*q}VX?go():teken();if(u<1)doel=requestAnimationFrame(f)};doel=requestAnimationFrame(f)}
  const naar=(i,k=Math.max(z.k,9),ky=Math.max(z.ky,13))=>vlieg({k,ky,x:W*.42-PX[i]*k,y:H*.45-PY[i]*ky});
  // vult het scherm met één tak: wie je kiest en al zijn voorouders
  function naarTak(i){if(!ouders(i).length&&i)i=N[i][K];const r=[i,...voorouders(i)].sort((a,b)=>N[a][G]-N[b][G]);focus=new Set(r);const xs=r.map(q=>PX[q]),ys=r.map(q=>PY[q]),a=Math.min(...xs),b=Math.max(...xs),c_=Math.min(...ys),d=Math.max(...ys),
    br=W>900?W-360:W,ho=W>900?H-60:H*.6,k=Math.min(24,perk(br*.74/Math.max(b-a,1))),ky=Math.min(40,perk(ho*.86/Math.max(d-c_,1)));vlieg({k,ky,x:br*.46-(a+b)/2*k,y:ho/2+(W>900?30:10)-(c_+d)/2*ky},900)}
  /* Wat je aanwijst springt eruit, terwijl de rest van de boom zichtbaar blijft. Twee manieren:
     'groot' maakt plaats rond wie je aanwijst, zoals de apps op een Apple Watch;
     'tak' klapt de tak open van wie je aanwijst, zodat al die namen leesbaar zijn.
     VX en VY zijn de plaatsen op het scherm, E zegt hoe sterk iemand eruit springt. Elke persoon glijdt naar zijn
     doel (DX, DY, DE) als aan een veer: zacht vertrekken, zacht aankomen (UX, UY en UE zijn de snelheden).
     Wie veel ziet bewegen, wordt er misselijk van. Dus: wie je aanwijst, blijft staan waar hij staat, enkel de buurt
     schuift op, de rest van het scherm staat stil, en er gebeurt niets zolang de muis onderweg is. */
  const V=N.length;let VX=null,VY=null,E=null,op=0,lus=0,laatst=0,A=null,verlegd=0,vaart=0,muis=null,open=null,blad=null,wacht=0;
  const DX=new Float32Array(V),DY=new Float32Array(V),DE=new Float32Array(V),UX=new Float32Array(V),UY=new Float32Array(V),UE=new Float32Array(V),BU=[0,0,0,0];
  // de zwarte lijn naar wie je aanwijst vloeit in, die naar de vorige vloeit uit
  const SPOOR=new Map;
  // NT is de naam zoals hij getekend wordt [tekst,maat,dikte,dx,dy,breedte], NA hoe zichtbaar hij is: namen vloeien in en uit
  const NT=[],NA=new Float32Array(V),BR=new Map;let deel=0,bezig=false,kopWie=-1,kopVak=null,kopStand={};
  const letter=(gr,dik)=>`${dik} ${gr}px "Familjen Grotesk"`, meet=(t,gr,dik)=>{const k=dik+' '+gr+t;let w=BR.get(k);if(w==null){x.font=letter(gr,dik);BR.set(k,w=x.measureText(t).width)}return w};
  const metJaar=(i,t)=>t+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''), past=(t,max,gr,dik)=>{if(meet(t,gr,dik)<=max)return t;while(t.length>4&&meet(t+'…',gr,dik)>max)t=t.slice(0,-1);return t.trim()+'…'};
  const tussen=(v,a,b)=>Math.max(a,Math.min(b,v));
  // de randen waartussen de boom oprekt: wat buiten beeld ligt, blijft waar het is
  const rand=()=>[z.k==1?6:0,z.k==1?W-6:W,z.ky==1?(s.tijd?36:14):0,z.ky==1?H-(o.onder?o.onder():90)+24:H];
  // rekt a..b op rond één punt: wat op 'van' staat, komt op 'op' en de randen blijven waar ze zijn
  const bol=(v,van,op_,a,b,m)=>{if(v<=a||v>=b)return v;const l=v<van,q=l?(van-v)/(van-a):(v-van)/(b-van),u=m*q/((m-1)*q+1);return l?op_-(op_-a)*u:op_+(b-op_)*u};
  // hoe ver de buurt reikt: daarbuiten beweegt er niets
  const reik=()=>[Math.min(540,W*.5),Math.min(320,H*.45)], val=(q,vol)=>{const u=tussen((1-q)/(1-vol),0,1);return u*u*(3-2*u)};
  // hoe sterk rekt het op? zo dat er rond de muis plaats is voor een twintigtal namen, dicht of dun bezaaid
  const sterkte=(v,wil,r)=>{wil=Math.min(wil,r*.6);return v>=wil?1:wil*(1-v/r)/(v*(1-wil/r))};
  function maten({i,bx,by}){const g=N[i][G],[Rx,Ry]=reik(),mx=s.tijd?1:Math.min(9,sterkte(W*.97*z.k*(GX[Math.min(GENS,g+1)]-GX[Math.min(GENS-1,g)]),Math.min(108,W*.24),Rx)),br=Math.min(210,W*.4)/mx,bij=[];
    for(let j=0;j<V;j++)if(Math.abs(sx(PX[j])-bx)<(s.tijd?120:br))bij.push(Math.abs(sy(PY[j])-by));bij.sort((a,b)=>a-b);
    return [mx,Math.min(26,sterkte(Math.max(.5,bij[Math.min(15,bij.length-1)]??60),165,Ry))]}
  // de buurt gaat open rond wie je aanwijst: die blijft staan waar hij nu op het scherm staat
  function leguit(i){A={i,x:s.tijd?muis[0]:ax(i),y:ay(i),bx:s.tijd?muis[0]:sx(PX[i]),by:sy(PY[i])};A.m=maten(A);A.muis=[muis[0],muis[1]];verlegd=performance.now()}
  function doelen(){const [l,r,t,b]=rand();
    if(A){const [mx,my]=A.m,[Rx,Ry]=reik();if(!s.tijd)A.bx=sx(PX[A.i]);A.by=sy(PY[A.i]);
      const px=tussen(A.x,l+1,r-1),py=tussen(A.y,t+1,b-1),qx=tussen(A.bx,l+1,r-1),qy=tussen(A.by,t+1,b-1),xa=Math.max(l,Math.min(px-Rx,qx-40)),xb=Math.min(r,Math.max(px+Rx,qx+40)),ya=Math.max(t,Math.min(py-Ry,qy-40)),yb=Math.min(b,Math.max(py+Ry,qy+40)),R=Math.min(260,H*.42,W*.44);
      for(let i=0;i<V;i++){const a=sx(PX[i]),y=sy(PY[i]),X=bol(a,qx,px,xa,xb,mx),Y=bol(y,qy,py,ya,yb,my);DX[i]=a+(X-a)*val(Math.abs(Y-py)/(Ry*1.3),.45);DY[i]=y+(Y-y)*(s.tijd?1:val(Math.abs(X-px)/Rx,.45));
        const dx=s.tijd?1.5*Math.max(0,a-A.x,A.x-sx(xj(eind(i))*W)):(DX[i]-A.x)/1.3,e=tussen(1.2-Math.hypot(dx,DY[i]-A.y)/R,0,1);DE[i]=e*e*(3-2*e)}}
    else if(open){const {wie,van,naar}=open,lijn=(v,a,b_,p,q,lo,hi)=>v<=lo||v>=hi?v:v<a?lo+(v-lo)*(p-lo)/(a-lo||1):v>b_?hi-(hi-v)*(hi-q)/(hi-b_||1):p+(v-a)/(b_-a||1)*(q-p);
      for(let i=0;i<V;i++){const w=wie.get(i),a=sx(PX[i]),y=sy(PY[i]);DE[i]=w?1:0;DX[i]=w?w[0]:s.tijd?a:lijn(a,van[0],van[1],naar[0],naar[1],l,r);DY[i]=w?w[1]:lijn(y,van[2],van[3],naar[2],naar[3],t,b)}}
    else for(let i=0;i<V;i++){DX[i]=sx(PX[i]);DY[i]=sy(PY[i]);DE[i]=0}}
  // de tak rond iemand: naar het kind toe tot er genoeg mensen in zitten, en dan zoveel generaties als er plaats is
  function klapOpen(i){const [l,r,t,b]=rand(),smal=W<600;let w=i;for(let n=0;n<3&&w&&N[w][K]>=0&&TAKMAAT[w]<14;n++)w=N[w][K];
    const wie=new Map,trap=[[w]],plaats=Math.max(6,Math.floor((b-t-34)/(smal&&!s.tijd?42:22))),diep=s.tijd?9:smal?4:Math.min(9,Math.floor((W-130)/96)+1),maat_=smal?13:14;let rijen=1;
    while(trap.length<diep){const v=trap.at(-1).flatMap(q=>KINDEREN[q]);if(!v.length)break;const alle=[...trap.flat(),...v],in_=new Set(alle),bl=s.tijd?alle.length:alle.filter(q=>!KINDEREN[q].some(k=>in_.has(k))).length;if((bl>plaats||alle.length>46)&&trap.flat().includes(i))break;trap.push(v);rijen=bl}
    const lijst=trap.flat(),in_=new Set(lijst),trede=q=>N[q][G]-N[w][G],kol=s.tijd?0:smal?(W-186)/3:tussen((W*.72-90)/Math.max(1,trap.length-1),90,164),rij=tussen((b-t)*.86/Math.max(1,rijen),20,s.tijd?30:46),h=rij*Math.max(0,rijen-1);
    const eindigt=lijst.filter(q=>!KINDEREN[q].some(k=>in_.has(k))),lang=Math.max(...eindigt.map(q=>trede(q)*kol+Math.min(smal?150:230,meet(metJaar(q,kortNaam(q)),maat_,500))))+30;
    const X0=tussen(ax(i)-trede(i)*kol,l+30,Math.max(l+30,r-lang));let n=0;
    const leg_=q=>{const k=KINDEREN[q].filter(v=>in_.has(v));let y;if(s.tijd){k.slice(0,1).forEach(leg_);y=rij*n++;k.slice(1).forEach(leg_)}else{const ys=k.map(leg_);y=ys.length?(ys[0]+ys.at(-1))/2:rij*n++}wie.set(q,[s.tijd?sx(PX[q]):X0+trede(q)*kol,y]);return y};leg_(w);
    const Y0=tussen(ay(i)-wie.get(i)[1],t+30,Math.max(t+30,b-h-14));for(const v of wie.values())v[1]+=Y0;
    // elke naam krijgt de plaats tot aan de volgende stip op die hoogte: eerst met het jaartal, dan zonder
    for(const [q,p] of wie){let max=r-p[0]-14;if(!s.tijd)for(const v of wie.values())if(v[0]>p[0]+4&&v[1]-p[1]>-21&&v[1]-p[1]<14)max=Math.min(max,v[0]-p[0]-18);
      const kn=kortNaam(q),t_=[metJaar(q,kn),kn].find(u=>meet(u,maat_,500)<=max)??past(max<110?kn.split(' ')[0]:kn,max,maat_,500);p.push(t_,max);NT[q]=[t_,maat_,500,8,-6,meet(t_,maat_,500)]}
    const q=[...wie.keys()],xs=q.map(j=>sx(PX[j])),ys=q.map(j=>sy(PY[j])),xa=s.tijd?Math.min(...xs):X0,X1=Math.max(...q.map(j=>Math.max(wie.get(j)[0]+NT[j][5]+24,s.tijd?sx(xj(eind(j))*W)+14:0)));
    open={wie,van:[Math.min(...xs)-3,Math.max(...xs)+3,Math.min(...ys)-2,Math.max(...ys)+2],naar:[xa-24,Math.min(r-4,X1),Math.max(t+4,Y0-30),Math.min(b-2,Y0+h+16)]};
    open.blad=[Math.max(l,xa-22),open.naar[2],Math.min(r,X1),open.naar[3]];go()}
  const inBlad=(x_,y_)=>open&&x_>open.blad[0]&&x_<open.blad[2]&&y_>open.blad[1]&&y_<open.blad[3];
  // wie is het dichtst bij de muis? Een ander moet duidelijk dichter zijn, en even wachten: anders springt de zwarte lijn heen en weer
  let sinds=0;function dichtst(streng){if(!muis)return -1;let eigen=1e9;const [mx,my]=muis;
    // terwijl de buurt opengaat, komen anderen dichterbij: dat telt pas als de muis weer beweegt
    if(A&&hov==A.i&&A.muis&&Math.hypot(mx-A.muis[0],my-A.muis[1])<6)return hov;if(A)A.muis=null;const bin=inBlad(mx,my);let d=90**2,b=-1;for(const i of bin?open.wie.keys():N.keys()){let a=ax(i)-mx;const e=ay(i)-my;if(s.tijd)a=a>0?a:Math.min(0,sx(xj(eind(i))*W)-mx);
      // ook de naam zelf telt, met de stip als eerste keuze
      const t_=E&&(i==kopWie?kopVak:E[i]>.3&&(bin||NA[i]>.5)&&NT[i]);if(t_&&e>-4&&e<22){const u=mx-ax(i)-Math.min(0,t_[3]),w=t_[5]+Math.abs(t_[3]);if(u>=0&&u<=w)a=Math.min(Math.abs(a),3+Math.abs(mx-ax(i))*.06)}
      const q=a*a+e*e;if(i==hov)eigen=q;if(q<d){d=q;b=i}}
    if(b!=hov&&!streng){const t=performance.now();if(hov>=0&&eigen<90**2&&(Math.sqrt(eigen)<Math.sqrt(d)*1.3+4||t-sinds<110&&eigen<40**2))return hov;sinds=t}return b}
  function wijs(mx,my,echt){const t=performance.now();if(muis){const v=Math.hypot(mx-muis[0],my-muis[1])/Math.max(4,t-muis[2])*1000;vaart+=(v-vaart)*.4}muis=[mx,my,t];
    hov=vaart>700?-1:dichtst();
    klapStraks();
    if(echt)c.style.cursor=hov>=0?'pointer':'grab';go()}
  // de tak klapt pas open als je even bij iemand blijft
  let straks=-1;const klapStraks=()=>{if(s.loep!='tak'||hov==straks)return;clearTimeout(wacht);straks=hov;const i=hov;if(i>=0&&!open?.wie.has(i))wacht=setTimeout(()=>{if(muis&&hov==i)klapOpen(i)},open?190:90)};
  const klapDicht=()=>{clearTimeout(wacht);straks=-1;muis=null;if(A||open){A=null;open=null;go()}};
  // meteen terug naar de gewone boom, als het venster of de ordening verandert
  const plat=()=>{clearTimeout(wacht);cancelAnimationFrame(lus);lus=0;bezig=false;kopWie=-1;NA.fill(0);A=open=muis=blad=VX=VY=E=null;SPOOR.clear();for(const u of [UX,UY,UE,BU])u.fill(0);op=vaart=0};
  const go=()=>{if(!lus){laatst=performance.now();lus=requestAnimationFrame(stap)}};
  function stap(n){lus=0;if(!c.isConnected)return;const dt=tussen(n-laatst,4,48),kort=stil();laatst=n;vaart*=Math.exp(-dt/90);
    // Pas als de muis tot rust komt, gaat er een andere buurt open: één beweging per keer dat je ergens gaat kijken.
    // Staat de naam van wie je aanwijst er al leesbaar, dan blijft alles liggen
    if(muis&&s.loep=='groot'&&vaart<200&&n-verlegd>320){const i=dichtst(1);if(i>=0&&i!=A?.i&&!(A&&E&&E[i]>.42)){hov=i;leguit(i)}}
    doelen();if(!VX){VX=Float32Array.from(N,(_,i)=>sx(PX[i]));VY=Float32Array.from(N,(_,i)=>sy(PY[i]));E=new Float32Array(V)}
    // een kritisch gedempte veer: ongeveer een halve seconde, zonder schok aan het begin en zonder terugveren
    const w=8.5,d=dt/1000,ek=Math.exp(-w*d),veer=(P_,U,D)=>{let m=0;for(let i=0;i<P_.length;i++){if(kort){P_[i]=D[i];U[i]=0;continue}const a=P_[i]-D[i],j=(U[i]+w*a)*d;P_[i]=D[i]+(a+j)*ek;U[i]=(U[i]-w*j)*ek;m=Math.max(m,Math.abs(P_[i]-D[i]),Math.abs(U[i])*.03)}return m};
    const f=kort?1:1-Math.exp(-dt/110);let m=Math.max(veer(VX,UX,DX),veer(VY,UY,DY),veer(E,UE,DE)*40);
    const wil=A||open?1:0;op+=(wil-op)*f;if(open){if(blad&&op>.05)m=Math.max(m,veer(blad,BU,open.blad)*.3);else blad=[...open.blad]}
    const licht=hov>=0?hov:vastP;let vloeit=false;if(licht>=0&&!SPOOR.has(licht))SPOOR.set(licht,0);
    for(const [i,al] of SPOOR){const u=i==licht?1:0,v=Math.abs(u-al)<.04||kort?u:al+(u-al)*f;v||i==licht?SPOOR.set(i,v):SPOOR.delete(i);if(v!=u)vloeit=true}
    const rust=m<.3&&!vloeit&&!(muis&&n-Math.max(sinds,verlegd)<340)&&Math.abs(wil-op)<.01&&vaart<60;
    if(muis&&vaart<700){hov=dichtst();klapStraks()}
    if(rust){op=wil;if(!wil){VX=VY=E=blad=null;bezig=false;NA.fill(0);SPOOR.clear()}}
    deel=f;teken();deel=0;if((!rust||bezig)&&!lus)lus=requestAnimationFrame(stap)}
  // tekent de opgerekte boom: eerst de rest, dan wat eruit springt
  function tekenUit(licht){const Q=new Map,klap=!!blad;
    for(let i=1;i<V;i++){const p=N[i],e=E[i],l=Math.round(e*8),f=fel(i)&&(!s.jaar||leeft(i))&&(!focus||focus.has(i)),d=l>1&&los(p[K],i),w=breed(i),key=[p[TK],w,l,d?1:0,f?1:0].join();
      if(!Q.has(key))Q.set(key,[new Path2D,p[TK],w,l,d,f]);const q=Q.get(key)[0];takje(q,p[K],i);
      if(s.tijd){const y=ay(i);q.moveTo(ax(i),y);q.lineTo(sx(xj(eind(i))*W),y)}}
    const rijen=[...Q.values()].sort((a,b)=>a[3]-b[3]),streep=([q,t,w,l,d,f])=>{const e=l/8;x.strokeStyle=kl['t'+(t<0?'x':t)];x.lineWidth=(t==ADEL&&!l?.8:w)+e*.9;x.globalAlpha=(f?.92:.12)*(1-(klap?.72:.5)*op*(1-e));x.setLineDash(d?[5,5]:[]);x.stroke(q)};
    for(const r of rijen)if(!klap||r[3]<4)streep(r);x.setLineDash([]);x.globalAlpha=1;
    // de stippen: kleiner waar ze anders tegen elkaar plakken
    const pad_=licht>=0?pad(licht):[],weg=new Set(pad_),ST=new Map;for(let i=0;i<V;i++)if(E[i]>.1||weg.has(i)){let d=99;for(const j of BUREN[i])d=Math.min(d,Math.hypot(VX[i]-VX[j],VY[i]-VY[j]));ST.set(i,Math.max(weg.has(i)?2.1:.8,Math.min(2+E[i]*3.2,d*.42)))}
    const vak=[],punt=[];for(const [i,r] of ST)if(r>2)punt.push([ax(i)-r,ay(i)-r,ax(i)+r,ay(i)+r,i]);
    const botst=(l,i,a,b,e,d)=>l.some(q=>q[4]!==i&&a<q[2]&&e>q[0]&&b<q[3]&&d>q[1]);
    // zoekt een vrije plek: eerst rechts van de stip, anders links, met en zonder jaartal
    const plek=(i,ts,gr,dik,m=1,links=1)=>{for(const kant of links?[1,-1]:[1])for(const t of ts){const w=meet(t,gr,dik)*m,dx=kant>0?6+E[i]*3:-6-E[i]*3-w,a=ax(i)+dx,b=ay(i)-6-E[i]*2,g=gr*m*.8;if(a<4||a+w>W-4||b<g||b>H)continue;
        if(!botst(vak,-1,a,b-g,a+w+4,b+2)&&!botst(punt,i,a,b-g,a+w,b-1)){vak.push([a-3,b-g,a+w+5,b+2]);return [t,gr,dik,dx,b-ay(i),w]}}};
    const schrijf=(i,[t,gr,dik,dx,dy,w],al)=>{if(al<.02)return;const m=w/meet(t,gr,dik);x.save();x.translate(ax(i)+dx,ay(i)+dy);x.scale(m,m);x.font=letter(gr,dik);x.globalAlpha=al;x.lineWidth=5;x.strokeStyle=kl.bg;x.strokeText(t,0,0);x.fillStyle=kl.ink;x.fillText(t,0,0);x.restore()};
    // een naam vliegt niet mee: hij verdwijnt als zijn plaats verandert en verschijnt waar hij aankomt
    const thuis=i=>tussen(1-(Math.hypot(DX[i]-VX[i],DY[i]-VY[i])-3)/18,0,1);
    x.lineJoin='round';x.textAlign='left';bezig=false;let kop=null;const al=SPOOR.get(licht)??1;const vol=licht>=0?(naam(licht)+' '+jaren(licht)).trim():'';
    const stippen_=()=>{for(const [i,r] of ST)if(i!=licht)stip(i,r);for(const [h,u] of SPOOR){x.globalAlpha=u;for(const i of pad(h))if(i!=licht)stip(i,ST.get(i)??2.1,kl.ink)}x.globalAlpha=1;if(licht>=0)stip(licht,(klap?4:5)+3*al)};
    const lijnWeg=()=>{x.strokeStyle=kl.ink;x.lineWidth=2.6;for(const [h,u] of SPOOR){const r=pad(h),q=new Path2D;for(let n=0;n<r.length-1;n++)takje(q,r[n+1],r[n]);x.globalAlpha=u;x.stroke(q)}x.globalAlpha=1;if(!klap)stippen_()};
    if(klap){for(const [i,t] of LABEL_VAST)if(E[i]<.3){const p=plek(i,[t],15,600,1,0);if(p)schrijf(i,p,1)}
      x.save();x.globalAlpha=op;x.shadowColor='rgb(0 0 0/.22)';x.shadowBlur=28;x.shadowOffsetY=10;x.fillStyle=kl.bg;x.beginPath();x.roundRect(blad[0],blad[1],blad[2]-blad[0],blad[3]-blad[1],12);x.fill();x.restore();x.globalAlpha=op;x.strokeStyle=kl.lijn;x.lineWidth=1;x.stroke();x.globalAlpha=1;
      for(const r of rijen)if(r[3]>=4)streep(r);x.setLineDash([]);x.globalAlpha=1;lijnWeg();
      for(let i=0;i<V;i++)if(E[i]>.2&&NT[i]&&i!=licht)schrijf(i,NT[i],(E[i]-.2)/.8*thuis(i)*(fel(i)?1:.3));stippen_();
      if(licht>=0){const m=open?.wie.get(licht)?.[3]??W,t=[vol,naam(licht)].find(u=>meet(u,17,600)<=m)??naam(licht),w=meet(t,17,600);kop=[t,17,600,Math.min(10,W-w-4-ax(licht)),-9,w]}}
    else{if(licht>=0){// links of rechts van de stip: gekozen op wat er straks staat, zodat de naam onderweg niet van kant wisselt
        const w=meet(vol,17,600);if(kopStand.i!=licht||kopStand.A!=A){const vrij=k=>{const a=DX[licht]+(k>0?10:-10-w),b=DY[licht]-9;if(a<4||a+w>W-4)return false;for(let j=0;j<V;j++)if(j!=licht&&DE[j]>.25&&DX[j]+4>a&&DX[j]-4<a+w&&DY[j]>b-17&&DY[j]<b+3)return false;return true};kopStand={i:licht,A,k:vrij(1)||!vrij(-1)?1:-1}}
        const a=tussen(ax(licht)+(kopStand.k>0?10:-10-w),4,W-w-4),b=ay(licht)-9;kop=[vol,17,600,a-ax(licht),-9,w];vak.push([a-3,b-14,a+w+5,b+2])}
      // wie al een naam heeft, houdt die: anders flikkeren de namen bij elke beweging
      const uit=[],na=[];for(let i=0;i<V;i++)if(i!=licht&&(E[i]>(NA[i]>.5?.26:.34)&&fel(i)&&ST.get(i)>2.3||LABEL_VAST.has(i)&&E[i]<=.2))uit.push([E[i]>.2?E[i]+(NA[i]>.5?.15:0):.3,i]);else if(i!=licht&&NA[i]>.02&&NT[i]&&E[i]>.05){NA[i]*=1-deel;na.push(i);bezig=true}else NA[i]=0;
      uit.sort((a,b)=>b[0]-a[0]);let n=0;for(const [,i] of uit){const groot=E[i]>.2,p=n>90?null:groot?plek(i,[metJaar(i,kortNaam(i)),kortNaam(i)],14,500,.84+E[i]*.2):plek(i,[LABEL_VAST.get(i)],15,600,1,0);if(p){NT[i]=p;n++}
        const wil=p?thuis(i):0;NA[i]+=(wil-NA[i])*deel;if(Math.abs(wil-NA[i])<.03)NA[i]=wil;else bezig=true}
      lijnWeg();for(const [,i] of uit)if(NT[i])schrijf(i,NT[i],NA[i]*(E[i]>.2?Math.min(1,.64+E[i]*.5):1));for(const i of na)schrijf(i,NT[i],NA[i]*.7)}
    // wie je aanwijst, groeit zacht tot de grootste naam
    if(kop)schrijf(licht,[...kop.slice(0,5),kop[5]*(.86+.14*al)],.35+.65*al);kopWie=kop?licht:-1;kopVak=kop;
    // onderaan, altijd op dezelfde plek: wie het is
    if(licht>=0&&hov>=0){const rel=relatie(licht),t=(W>640?naam(licht)+', '+rel[0].toLowerCase()+rel.slice(1):rel)+(jaren(licht)?', '+jaren(licht):'');x.font='600 15px "Familjen Grotesk"';const w=x.measureText(t).width/2+16,y=H-(o.onder?o.onder():90)+(W>640?34:44),z=o.rechts?.()??W,a=tussen(W/2,w+4,Math.max(w+4,(z-w>w+12?z-8:W-4)-w));x.globalAlpha=op;x.beginPath();x.roundRect(a-w,y-18,2*w,36,6);x.fillStyle=kl.ink;x.fill();x.textAlign='center';x.fillStyle=kl.bg;x.fillText(t,a,y+5);x.textAlign='left';x.globalAlpha=1}}
  /* Vergrootglas: zolang de namen te klein zijn, toont het de plek onder de muis groot. Het klikt vast op de
     dichtstbijzijnde persoon en rekt de hoogte meer uit dan de breedte, zodat elke naam een eigen regel krijgt. */
  const glas={aan:false,mx:0,my:0,x:0,y:0,k:8,ky:12,r:0};let glasLoop=0;
  const kanGlas=()=>!start&&s.loep&&zk()<(focus?2.4:4);
  function glasNaar(mx,my,i,mis){const nieuw=!glas.aan;Object.assign(glas,{aan:true,mx,my,i,r:Math.min(210,W*.34,H*.32)});const ho=H-150,g=i>=0?N[i][G]:9,st=s.tijd?W/60:W*.97*(GX[Math.min(GENS,g+1)]-GX[Math.min(GENS-1,g)]);
    const d=i>=0?[PX[i],PY[i]]:mis,k=Math.max(z.k*2,Math.min(16,(glas.r*.62)/st));
    // de hoogte rekt zo ver uit dat er telkens zo'n achttien mensen in het glas passen, dicht of dun bezaaid
    const bij=[];for(const j of N.keys())if(Math.abs(PX[j]-d[0])*k<glas.r)bij.push(Math.abs(PY[j]-d[1]));bij.sort((a,b)=>a-b);const v18=bij[Math.min(18,bij.length-1)]||1;
    glas.doel={x:d[0],y:d[1],k,ky:Math.max(z.ky*2,Math.min(17*525/ho,glas.r*.92/v18))};if(nieuw||stil())Object.assign(glas,glas.doel);
    if(!glasLoop){let toen=performance.now();const f=nu_=>{glasLoop=0;if(!glas.aan||!c.isConnected)return;let m=0;const dt=tussen(nu_-toen,4,48);toen=nu_;for(const q of ['x','y','k','ky']){const v=glas.doel[q]-glas[q];glas[q]+=v*(1-Math.exp(-dt/(q[0]=='k'?260:120)));m=Math.max(m,Math.abs(v)*(q=='x'?glas.k:q=='y'?glas.ky:10))}teken();if(m>.4)glasLoop=requestAnimationFrame(f)};glasLoop=requestAnimationFrame(f)}}
  const glasWeg=()=>{if(glas.aan){glas.aan=false;nu()}};
  function loep(){const was=z,{mx,my,r,i}=glas;z={k:glas.k,ky:glas.ky,x:mx-glas.x*glas.k,y:my-glas.y*glas.ky};x.save();x.beginPath();x.arc(mx,my,r,0,7);x.shadowColor='rgb(0 0 0/.38)';x.shadowBlur=32;x.shadowOffsetY=12;x.fillStyle=kl.bg;x.fill();x.shadowColor='transparent';x.clip();
    const fo=focus;focus=null;lijnen(-1);focus=fo;const weg=i>=0?pad(i):[];if(weg.length){x.strokeStyle=kl.ink;x.lineWidth=2.6;const q=new Path2D;for(let n=0;n<weg.length-1;n++)takje(q,weg[n+1],weg[n]);x.stroke(q)}
    const vak=[],zet=(j,t,vet)=>{const gr=vet?17:14,b=sy(PY[j])-(vet?9:6);x.font=`${vet?600:500} ${gr}px "Familjen Grotesk"`;const w=x.measureText(t).width,a=vet?Math.min(sx(PX[j])+8,mx+r-20-w):sx(PX[j])+8;if(a>mx+r||a+w<mx-r||b<my-r||b>my+r)return;if(vak.some(v=>a<v[2]&&a+w>v[0]&&b-gr<v[3]&&b+3>v[1]))return;vak.push([a,b-gr,a+w,b+3]);x.textAlign='left';x.lineWidth=5;x.strokeStyle=kl.bg;x.strokeText(t,a,b);x.fillStyle=kl.ink;x.fillText(t,a,b);return [t,a,b]};
    const er=[];for(const j of N.keys()){const dx=sx(PX[j])-mx,dy=sy(PY[j])-my;if(dx*dx+dy*dy<(r+60)**2)er.push([dx*dx+dy*dy,j])}er.sort((a,b)=>a[0]-b[0]);
    const kop=i>=0&&zet(i,naam(i),1);for(const [,j] of er)if(j!=i&&fel(j))zet(j,naam(j)+(jaar(N[j][GB])?' '+jaar(N[j][GB]):''));for(const [,j] of er)stip(j,j==i?6:3,weg.includes(j)&&j!=i?kl.ink:null);
    // de naam van wie je aanwijst komt boven de stippen van zijn buren
    if(kop){x.font='600 17px "Familjen Grotesk"';x.lineWidth=6;x.strokeStyle=kl.bg;x.strokeText(...kop);x.fillStyle=kl.ink;x.fillText(...kop)}
    x.restore();z=was;x.beginPath();x.arc(mx,my,r,0,7);x.strokeStyle=kl.ink;x.lineWidth=2;x.stroke();
    // het bijschrift op de rand van het glas
    if(i>=0){const t=[relatie(i),jaren(i)].filter(Boolean).join(', ');x.font='600 14px "Familjen Grotesk"';const w=x.measureText(t).width/2+14,y=my+r+20>H-4?my-r:my+r,a=Math.max(w+4,Math.min(W-w-4,mx));x.beginPath();x.roundRect(a-w,y-16,2*w,32,6);x.fillStyle=kl.ink;x.fill();x.textAlign='center';x.fillStyle=kl.bg;x.fillText(t,a,y+5);x.textAlign='left'}}
  function raak(mx,my,r=start?26:22){let b=-1,d=r*r;for(let i=0;i<N.length;i++){let a=sx(PX[i])-mx;const e=sy(PY[i])-my;if(s.tijd){const l=sx(xj(eind(i))*W)-sx(PX[i]);a=a>0?a:Math.min(0,a+l)}const q=a*a+e*e;if(q<d){d=q;b=i}}return b}
  // het glas zoekt de dichtste persoon bij de muis, of met een vinger bij het punt erboven
  function loepHier(mx,my,muis){const r=Math.min(210,W*.34,H*.32),wie=raak(mx,my,muis?90:46),ver=j=>Math.hypot(sx(PX[j])-mx,sy(PY[j])-my),i=glas.aan&&hov>=0&&wie>=0&&!s.tijd&&ver(hov)<ver(wie)+5?hov:wie,mis=[(mx-z.x)/z.k,(my-z.y)/z.ky];if(i!=hov){hov=i}c.style.cursor=muis?'none':'';glasNaar(muis?mx:Math.max(r*.8,Math.min(W-r*.8,mx)),muis?my:Math.max(r+8,my-r-28),i,mis);nu()}
  // muis, vinger, wiel
  const P=new Map;let weg=0,lang=0,druk=false;
  // met een vinger gaat het over de plek erboven, anders ligt je vinger op de naam
  const vinger=(mx,my)=>s.loep=='glas'?loepHier(mx,my):wijs(mx,Math.max(20,my-56));
  c.addEventListener('pointermove',e=>{const n=[e.offsetX,e.offsetY],v=P.get(e.pointerId);
    if(druk){e.preventDefault();P.set(e.pointerId,n);vinger(...n);return}
    if(v&&!start){if(Math.hypot(n[0]-v[0],n[1]-v[1])>3||weg>8){clearTimeout(lang);glasWeg();klapDicht()}P.set(e.pointerId,n);if(P.size==2){const a=[...P].find(q=>q[0]!=e.pointerId)[1],r=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1;zoom(r(n)/r(v),(n[0]+a[0])/2,(n[1]+a[1])/2);weg=99}else{z.x+=n[0]-v[0];z.y+=n[1]-v[1];hov=-1;weg+=Math.abs(n[0]-v[0])+Math.abs(n[1]-v[1]);klem();nu()}tip();return}
    if(e.pointerType!='mouse')return;if(kanGlas()){s.loep=='glas'?loepHier(...n,1):wijs(...n,1);return}glasWeg();klapDicht();const i=raak(...n);if(i!=hov){hov=i;c.style.cursor=i>=0?'pointer':start?'default':'grab';nu()}tip(i>=0?tipPersoon(i):'',e.clientX,e.clientY)});
  c.addEventListener('pointerleave',()=>{glasWeg();klapDicht();if(hov>=0){hov=-1;nu()}tip()});
  c.addEventListener('pointerdown',e=>{cancelAnimationFrame(doel);if(!start){c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'}P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size==1)weg=0;
    // op een aanraakscherm komt het vergrootglas na even ingedrukt houden, boven de vinger
    clearTimeout(lang);if(e.pointerType!='mouse'&&P.size==1&&kanGlas())lang=setTimeout(()=>{if(P.size==1&&weg<8){druk=true;navigator.vibrate?.(8);vinger(...P.get(e.pointerId))}},320)});
  c.addEventListener('pointercancel',e=>{P.delete(e.pointerId);clearTimeout(lang);druk=false;glasWeg();klapDicht();hov=-1});
  c.addEventListener('pointerup',e=>{const was=P.delete(e.pointerId);c.style.cursor='';clearTimeout(lang);if(druk){druk=false;const i=hov;hov=-1;glasWeg();klapDicht();if(i>=0)o.kies?.(i);return}if(!was||weg>8||P.size)return;const i=glas.aan||VX&&muis?hov:raak(e.offsetX,e.offsetY,e.pointerType=='mouse'?24:34);glasWeg();tip();
    // in het overzicht blijft de boom staan na een klik; wie tikt of zonder hulp kijkt, vliegt erheen
    if(i>=0)o.kies?.(i,!(e.pointerType=='mouse'&&kanGlas()));else if(!start){if(vastP>=0)o.kies?.(-1);else zoom(2,e.offsetX,e.offsetY)}});
  if(!start)c.addEventListener('wheel',e=>{e.preventDefault();hov=-1;glasWeg();klapDicht();cancelAnimationFrame(doel);zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(e.ctrlKey?.01:.0028)),e.offsetX,e.offsetY)},{passive:false});
  kleuren();maat();
  if(start&&!stil()){groei=0;const t0=performance.now(),f=n=>{groei=Math.min(1,(n-t0)/950);groei=1-Math.pow(1-groei,2.2);if(n-t0>=950)groei=1;if(!c.isConnected)return;teken();if(groei<1)requestAnimationFrame(f)};requestAnimationFrame(f)}else nu();
  document.fonts.ready.then(()=>{BR.clear();nu()});
  return {s,glas,zk,get uit(){return {op,open,hov,rust:!lus,X:VX,Y:VY,E}},zet(q){const l='tijd' in q;Object.assign(s,q);if('loep' in q||l)plat();if(l){z={...HEEL};focus=null;leg()}if('tak' in q)focus=null;if(s.loep!='glas')glasWeg();nu()},kies(i,vl){vastP=i;hov=-1;if(focus&&!focus.has(i))focus=null;if(i>=0&&vl)naar(i);nu()},zoom,alles(){focus=null;vlieg({...HEEL})},tak:naarTak,maat(){plat();maat();klem();nu()},kleuren(){kleuren();nu()},mini(m){mini=m;const g=e=>{const r=m.getBoundingClientRect();z.x=W/2-(e.clientX-r.left)/r.width*W*z.k;z.y=H/2-(e.clientY-r.top)/r.height*H*z.ky;klem();nu()};m.onpointerdown=e=>{m.setPointerCapture(e.pointerId);g(e)};m.onpointermove=e=>e.buttons&&g(e)}};
}
