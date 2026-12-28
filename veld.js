// De hele boom op een canvas: op de startpagina als beeld, bij "Alles" om in te slepen en te zoomen.
const LABEL_VAST=new Map([[0,'Roger'],...TAKKEN.map(i=>[i,N[i][NM]])]);
{for(const n of ['Karel de Grote','Clovis I','Boudewijn V van Vlaanderen','Margaretha II van Vlaanderen']){const i=N.findIndex(p=>p[TK]==ADEL&&p[NM]==n);if(i>=0)LABEL_VAST.set(i,n+', '+N[i][J])}
 LABEL_VAST.set(IX.get('759'),'Joanna van Haveskercke')}
// Roger, zijn vader en zijn moeder dichter bij het midden: zijn moeder heeft (nog) geen voorouders
const YB={0:.5,1:.47,2:.6}, yv=i=>YB[i]??N[i][Y];
// op de startpagina staat de titel linksboven: de stam vertrekt daar lager en de eerste stappen zijn breder
const YS=new Map([[0,.66],[1,.64],[2,.78],[IX.get('4'),.5],[IX.get('5'),.74],[IX.get('8'),.33],[IX.get('9'),.43],[IX.get('10'),.63],[IX.get('11'),.815]]), XS=[0,.03,.13,.26,.37,.455];

const VER=.555/(Math.max(...N.map(p=>p[G]))-20);
function veld(c,o={}){
  const x=c.getContext('2d'),start=!!o.start;let W,H,dpr,z={k:1,x:0,y:0},hov=-1,vastP=-1,plan=0,groei=1,PX=[],PY=[],kl={},doel=null,mini=null;
  const s={adel:false,tijd:false,tak:-1,jaar:0,zeker:false};
  const mee=i=>s.adel||N[i][TK]!=ADEL;
  const liggend=()=>!(start&&innerWidth<=760);
  function kleuren(){const g=getComputedStyle(c),e=document.createElement('i'),k=v=>{e.style.color='var('+v+')';return getComputedStyle(e).color};c.parentNode.append(e);kl={bg:k('--bg'),ink:k('--ink'),dim:k('--dim'),lijn:k('--lijn')};e.remove();for(const t of [0,1,2,3,4,5,6,7,8,'x'])kl['t'+t]=g.getPropertyValue('--t'+t).trim()}
  function maat(){W=c.clientWidth;H=c.clientHeight;dpr=Math.min(2,devicePixelRatio||1);c.width=W*dpr;c.height=H*dpr;leg()}
  const xg=g=>s.adel?(g<=20?.015+(g-1)*.0215:.43+(g-20)*VER):.02+(g-1)/19*.93, xj=j=>s.adel?(j<1330?.015+(j-100)/1230*.42:.45+(j-1330)/680*.54):.03+(j-1325)/690*.95;
  function leg(){const l=liggend(),bov=start?10:s.tijd?54:34,ond=start?10:o.onder?o.onder():90;
    N.forEach((p,i)=>{const u=s.tijd?xj(p[J]):xg(p[G]);
      if(start&&l){PX[i]=W*(XS[p[G]]??.455+(p[G]-5)/15*.53);PY[i]=bov+(YS.get(i)??N[i][Y])*(H-bov-ond)}
      else if(start){PX[i]=14+yv(i)*(W-28);PY[i]=H-16-Math.pow((p[G]-1)/19,.9)*(H-40)}
      else{PX[i]=u*W;PY[i]=bov+yv(i)*(H-bov-ond)}})}
  const sx=v=>v*z.k+z.x, sy=v=>v*z.k+z.y;
  const leeft=i=>N[i][J]<=s.jaar&&eind(i)>=s.jaar;
  const fel=i=>(s.tak<0||N[i][TK]==s.tak||(s.tak>=0&&N[i][G]<5&&pad(TAKKEN[s.tak]??IX.get('759')).includes(i)))&&(!s.zeker||!onzeker(N[i][K]>=0?N[i][K]:0)||i==0);
  function takje(q,a,b){const ax=sx(PX[a]),ay=sy(PY[a]),bx=sx(PX[b]),by=sy(PY[b]);
    if(Math.max(ax,bx)<-20||Math.min(ax,bx)>W+20||Math.max(ay,by)<-20||Math.min(ay,by)>H+20)return;
    q.moveTo(ax,ay);if(s.tijd){q.lineTo(ax,by);return}
    if(liggend()){const m=(ax+bx)/2;q.bezierCurveTo(m,ay,m,by,bx,by)}else{const m=(ay+by)/2;q.bezierCurveTo(ax,m,bx,m,bx,by)}}
  const breed=i=>{const g=N[i][G];return (g<=2?4:g<=3?3.2:g<=4?2.6:g<=5?2.2:g<=7?1.6:1.05)*(z.k>2?1.25:1)*(start?1.1:1)};
  function teken(){plan=0;if(!W)return;
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
    if(s.tijd)as();
    x.save();if(groei<1){x.beginPath();liggend()?x.rect(0,0,W*groei,H):x.rect(0,H*(1-groei),W,H*groei);x.clip()}
    const licht=hov>=0?hov:vastP, Q=new Map;
    N.forEach((p,i)=>{if(i&&mee(i)){const f=fel(i)&&(!s.jaar||leeft(i)),d=!start&&onzeker(p[K]),w=breed(i),key=[p[TK],w,d?1:0,f?1:0].join();
      if(!Q.has(key))Q.set(key,[new Path2D,p[TK],w,d,f]);const q=Q.get(key)[0];takje(q,p[K],i);
      if(s.tijd){const a=sx(PX[i]),y=sy(PY[i]);q.moveTo(a,y);q.lineTo(sx(xj(eind(i))*W),y)}}});
    if(s.tijd){const q=new Path2D;q.moveTo(sx(PX[0]),sy(PY[0]));q.lineTo(sx(xj(eind(0))*W),sy(PY[0]));Q.set('r',[q,0,4,0,1])}
    for(const [q,t,w,d,f] of Q.values()){x.strokeStyle=kl['t'+(t<0?'x':t)];x.lineWidth=t==ADEL&&z.k<3?.6:w;x.globalAlpha=(f?(d&&z.k<2.5?.55:.92):.1)*(licht>=0?.28:1);x.setLineDash(d&&z.k>=2.5?[5,5]:[]);x.stroke(q)}
    x.setLineDash([]);x.globalAlpha=1;
    if(s.jaar){for(const i of N.keys())if(mee(i)&&leeft(i)&&fel(i)){stip(i,4.5)}}
    if(licht>=0){const r=pad(licht);x.strokeStyle=kl.ink;x.lineWidth=start?2.6:3;const q=new Path2D;for(let n=0;n<r.length-1;n++)takje(q,r[n+1],r[n]);x.stroke(q);for(const i of r)stip(i,i==licht?6:3.5,i==licht?null:kl.ink)}
    else if(z.k>=2)for(const i of N.keys())if(mee(i)&&fel(i))stip(i,2.6);
    x.restore();letters(licht);if(mini)miniTeken();o.na?.()}
  const stip=(i,r,k)=>{const a=sx(PX[i]),b=sy(PY[i]);if(a<-9||a>W+9||b<-9||b>H+9)return;x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=k||kl['t'+(N[i][TK]<0?'x':N[i][TK])];x.fill();if(r>4){x.strokeStyle=kl.bg;x.lineWidth=2;x.stroke()}};
  function as(){x.font='500 13px "Familjen Grotesk"';x.fillStyle=kl.dim;x.strokeStyle=kl.lijn;x.lineWidth=1;x.textAlign='center';const px=(xj(1700)-xj(1600))*W*z.k/100,st=[10,20,50,100,200].find(n=>n*px>62)||200;
    for(let j=st*Math.ceil(100/st);j<=2000;j+=st){if(!s.adel&&j<1330)continue;const v=sx(xj(j)*W);if(v<14||v>W-14)continue;x.beginPath();x.moveTo(v,30);x.lineTo(v,H);x.stroke();x.fillText(j,v,20)}}
  function letters(licht){if(groei<1)return;const vak=[],vrij=(l,t,r,b)=>{for(const v of vak)if(l<v[2]&&r>v[0]&&t<v[3]&&b>v[1])return 0;vak.push([l,t,r,b]);return 1};x.lineJoin='round';
    const zet=(i,t,vet,kleurtje)=>{const l=liggend();let a=sx(PX[i])+(l?8:0),b=sy(PY[i])+(!i&&!start&&z.k<2?-18:l?-7:TAKKEN.indexOf(i)%2?10:-9);if(a<-160||a>W||b<6||b>H+4)return;const gr=vet>1?17:vet&&l?15:l?14:13;x.font=(vet?600:500)+' '+gr+'px "Familjen Grotesk"';const w=x.measureText(t).width;
      if(!l)a-=w/2;a=Math.max(4,Math.min(a,W-w-4));if(!vrij(a-3,b-gr,a+w+3,b+4))return;x.textAlign='left';x.strokeStyle=kl.bg;x.lineWidth=5;x.strokeText(t,a,b);x.fillStyle=kleurtje||kl.ink;x.fillText(t,a,b)};
    if(licht>=0&&!start){const r=pad(licht);zet(licht,naam(licht)+' '+jaren(licht),2);if(z.k>=1.5)for(const i of r)zet(i,kortNaam(i),1)}
    if(z.k<4)for(const [i,t] of LABEL_VAST)if(mee(i)&&(!start||innerWidth>760||i&&i!=IX.get('759')))zet(i,t,1);
    if(!start&&z.k>=2.2){const lim=vak.length+260;for(const i of N.keys())if(mee(i)&&(N[i][TK]!=ADEL||z.k>=5)&&fel(i)&&(!s.jaar||leeft(i))){if(vak.length>lim)break;zet(i,(z.k>6?naam(i):kortNaam(i))+(jaar(N[i][GB])?' '+jaar(N[i][GB]):''))}}}
  // overzichtje rechtsonder, om te weten waar je bent
  function miniTeken(){const m=mini.getContext('2d'),w=mini.clientWidth,h=mini.clientHeight;mini.width=w*dpr;mini.height=h*dpr;mini.hidden=z.k<1.3;if(mini.hidden)return;m.scale(dpr*w/W,dpr*h/H);m.lineWidth=2.5;m.globalAlpha=.6;const Q={};N.forEach((p,i)=>{if(i&&mee(i)){const q=Q[p[TK]]??=new Path2D;q.moveTo(PX[p[K]],PY[p[K]]);q.lineTo(PX[i],PY[i])}});for(const t in Q){m.strokeStyle=kl['t'+(t<0?'x':t)];m.stroke(Q[t])}
    m.globalAlpha=1;m.strokeStyle=kl.ink;m.lineWidth=2*W/w;m.strokeRect(-z.x/z.k,-z.y/z.k,W/z.k,H/z.k)}
  const nu=()=>{plan||=requestAnimationFrame(teken)};
  const klem=()=>{z.k=Math.max(1,Math.min(70,z.k));z.x=Math.min(W*.3,Math.max(W*.7-W*z.k,z.x));z.y=Math.min(H*.4,Math.max(H*.6-H*z.k,z.y));if(z.k==1)z.x=z.y=0};
  const zoom=(f,mx=W/2,my=H/2)=>{const k=Math.max(1,Math.min(70,z.k*f));f=k/z.k;z={k,x:mx-(mx-z.x)*f,y:my-(my-z.y)*f};klem();nu()};
  function vlieg(t,ms=650){if(stil()){z={...t};klem();nu();return}const a={...z},t0=performance.now();cancelAnimationFrame(doel);const f=n=>{const u=Math.min(1,(n-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;z.k=Math.exp(Math.log(a.k)+(Math.log(t.k)-Math.log(a.k))*e);const q=t.k==a.k?e:(z.k-a.k)/(t.k-a.k);z.x=a.x+(t.x-a.x)*q;z.y=a.y+(t.y-a.y)*q;teken();if(u<1)doel=requestAnimationFrame(f)};doel=requestAnimationFrame(f)}
  const naar=(i,k=Math.max(z.k,s.adel?9:4.5))=>vlieg({k,x:W*.42-PX[i]*k,y:H*.45-PY[i]*k});
  function raak(mx,my,r=start?26:22){let b=-1,d=r*r;for(let i=0;i<N.length;i++){if(!mee(i))continue;let a=sx(PX[i])-mx;const e=sy(PY[i])-my;if(s.tijd){const l=sx(xj(eind(i))*W)-sx(PX[i]);a=a>0?a:Math.min(0,a+l)}const q=a*a+e*e;if(q<d){d=q;b=i}}return b}
  // muis, vinger, wiel
  const P=new Map;let weg=0;
  c.addEventListener('pointermove',e=>{const n=[e.offsetX,e.offsetY],v=P.get(e.pointerId);
    if(v&&!start){P.set(e.pointerId,n);if(P.size==2){const a=[...P].find(q=>q[0]!=e.pointerId)[1],r=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1;zoom(r(n)/r(v),(n[0]+a[0])/2,(n[1]+a[1])/2);weg=99}else{z.x+=n[0]-v[0];z.y+=n[1]-v[1];weg+=Math.abs(n[0]-v[0])+Math.abs(n[1]-v[1]);klem();nu()}tip();return}
    if(e.pointerType!='mouse')return;const i=raak(...n);if(i!=hov){hov=i;c.style.cursor=i>=0?'pointer':start?'default':'grab';nu()}tip(i>=0?tipPersoon(i):'',e.clientX,e.clientY)});
  c.addEventListener('pointerleave',()=>{if(hov>=0){hov=-1;nu()}tip()});
  c.addEventListener('pointerdown',e=>{cancelAnimationFrame(doel);if(!start){c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'}P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size==1)weg=0});
  c.addEventListener('pointercancel',e=>P.delete(e.pointerId));
  c.addEventListener('pointerup',e=>{const was=P.delete(e.pointerId);c.style.cursor='';if(!was||weg>8||P.size)return;const i=raak(e.offsetX,e.offsetY,e.pointerType=='mouse'?24:34);tip();
    if(i>=0)o.kies?.(i,e);else if(!start){if(vastP>=0)o.kies?.(-1);else zoom(2,e.offsetX,e.offsetY)}});
  if(!start)c.addEventListener('wheel',e=>{e.preventDefault();cancelAnimationFrame(doel);zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(e.ctrlKey?.01:.0028)),e.offsetX,e.offsetY)},{passive:false});
  kleuren();maat();
  if(start&&!stil()){groei=0;const t0=performance.now(),f=n=>{groei=Math.min(1,(n-t0)/950);groei=1-Math.pow(1-groei,2.2);if(n-t0>=950)groei=1;if(!c.isConnected)return;teken();if(groei<1)requestAnimationFrame(f)};requestAnimationFrame(f)}else nu();
  document.fonts.ready.then(nu);
  return {s,zet(q){const l=s.adel!=q.adel&&'adel' in q||'tijd' in q;Object.assign(s,q);if(l){z={k:1,x:0,y:0};leg()}nu()},kies(i,vl){vastP=i;hov=-1;if(i>=0&&vl)naar(i);nu()},zoom,alles:()=>vlieg({k:1,x:0,y:0}),maat(){maat();klem();nu()},kleuren(){kleuren();nu()},mini(m){mini=m;const g=e=>{const r=m.getBoundingClientRect();z.x=W/2-(e.clientX-r.left)/r.width*W*z.k;z.y=H/2-(e.clientY-r.top)/r.height*H*z.k;klem();nu()};m.onpointerdown=e=>{m.setPointerCapture(e.pointerId);g(e)};m.onpointermove=e=>e.buttons&&g(e)}};
}
