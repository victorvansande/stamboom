// De hele boom op een canvas: op de startpagina als beeld, bij "Alles" om in te slepen en te zoomen.
const LABEL_VAST=new Map([[0,'Roger'],...TAKKEN.map(i=>[i,N[i][NM]])]);
{for(const n of ['Karel de Grote','Clovis I','Boudewijn V van Vlaanderen','Margaretha II van Vlaanderen']){const i=N.findIndex(p=>p[TK]==ADEL&&p[NM]==n);if(i>=0)LABEL_VAST.set(i,n+', '+N[i][J])}
 LABEL_VAST.set(IX.get('759'),'Joanna van Haveskercke')}
// Roger, zijn vader en zijn moeder dichter bij het midden: zijn moeder heeft (nog) geen voorouders
const YB={0:.5,1:.47,2:.6}, yv=i=>YB[i]??N[i][Y];
// op de startpagina staat de titel linksboven: de stam vertrekt daar lager en de eerste stappen zijn breder
const YS=new Map([[0,.66],[1,.64],[2,.78],[IX.get('4'),.5],[IX.get('5'),.74],[IX.get('8'),.33],[IX.get('9'),.43],[IX.get('10'),.63],[IX.get('11'),.815]]), XS=[0,.03,.11,.22,.315,.4];

function veld(c,o={}){
  const x=c.getContext('2d'),start=!!o.start;const HEEL={k:1,ky:1,x:0,y:0};let W,H,dpr,z={...HEEL},hov=-1,vastP=-1,plan=0,groei=1,PX=[],PY=[],kl={},doel=null,mini=null,focus=null;
  const s={tijd:false,tak:-1,jaar:0,zeker:false,glas:true};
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
  function takje(q,a,b){const ax=sx(PX[a]),ay=sy(PY[a]),bx=sx(PX[b]),by=sy(PY[b]);
    if(Math.max(ax,bx)<-20||Math.min(ax,bx)>W+20||Math.max(ay,by)<-20||Math.min(ay,by)>H+20)return;
    q.moveTo(ax,ay);if(s.tijd){q.lineTo(ax,by);return}
    if(liggend()){const m=(ax+bx)/2;q.bezierCurveTo(m,ay,m,by,bx,by)}else{const m=(ay+by)/2;q.bezierCurveTo(ax,m,bx,m,bx,by)}}
  const breed=i=>{const g=N[i][G];return (g<=2?4:g<=3?3.2:g<=4?2.6:g<=5?2.2:g<=7?1.6:1.05)*(zk()>2?1.25:1)*(start?1.1:1)};
  function teken(){plan=0;if(!W)return;
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
    if(s.tijd)as();
    x.save();if(groei<1){x.beginPath();liggend()?x.rect(0,0,W*groei,H):x.rect(0,H*(1-groei),W,H*groei);x.clip()}
    const licht=hov>=0?hov:vastP;lijnen(licht);
    x.restore();letters(glas.aan?-1:licht);if(glas.aan)loep();if(mini)miniTeken();o.na?.()}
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
  const stip=(i,r,k)=>{const a=sx(PX[i]),b=sy(PY[i]);if(a<-9||a>W+9||b<-9||b>H+9)return;x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=k||kl['t'+(N[i][TK]<0?'x':N[i][TK])];x.fill();if(r>4){x.strokeStyle=kl.bg;x.lineWidth=2;x.stroke()}};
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
  const nu=()=>{plan||=requestAnimationFrame(teken)};
  const perk=k=>Math.max(1,Math.min(70,k));
  const klem=()=>{z.k=perk(z.k);z.ky=perk(z.ky);z.x=Math.min(W*.3,Math.max(W*.7-W*z.k,z.x));z.y=Math.min(H*.4,Math.max(H*.6-H*z.ky,z.y));if(z.k==1)z.x=0;if(z.ky==1)z.y=0;if(zk()<1.15)focus=null};
  const zoom=(f,mx=W/2,my=H/2)=>{const k=perk(z.k*f),ky=perk(z.ky*f);z={k,ky,x:mx-(mx-z.x)*k/z.k,y:my-(my-z.y)*ky/z.ky};klem();nu()};
  function vlieg(t,ms=650){if(stil()){z={...t};klem();nu();return}const a={...z},t0=performance.now();cancelAnimationFrame(doel);const f=n=>{const u=Math.min(1,(n-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;for(const [k,v] of [['k','x'],['ky','y']]){z[k]=a[k]*(t[k]/a[k])**e;const q=t[k]==a[k]?e:(z[k]-a[k])/(t[k]-a[k]);z[v]=a[v]+(t[v]-a[v])*q}teken();if(u<1)doel=requestAnimationFrame(f)};doel=requestAnimationFrame(f)}
  const naar=(i,k=Math.max(z.k,9),ky=Math.max(z.ky,13))=>vlieg({k,ky,x:W*.42-PX[i]*k,y:H*.45-PY[i]*ky});
  // vult het scherm met één tak: wie je kiest en al zijn voorouders
  function naarTak(i){if(!ouders(i).length&&i)i=N[i][K];const r=[i,...voorouders(i)].sort((a,b)=>N[a][G]-N[b][G]);focus=new Set(r);const xs=r.map(q=>PX[q]),ys=r.map(q=>PY[q]),a=Math.min(...xs),b=Math.max(...xs),c_=Math.min(...ys),d=Math.max(...ys),
    br=W>900?W-360:W,ho=W>900?H-60:H*.6,k=Math.min(24,perk(br*.74/Math.max(b-a,1))),ky=Math.min(40,perk(ho*.86/Math.max(d-c_,1)));vlieg({k,ky,x:br*.46-(a+b)/2*k,y:ho/2+(W>900?30:10)-(c_+d)/2*ky},900)}
  /* Vergrootglas: zolang de namen te klein zijn, toont het de plek onder de muis groot. Het klikt vast op de
     dichtstbijzijnde persoon en rekt de hoogte meer uit dan de breedte, zodat elke naam een eigen regel krijgt. */
  const glas={aan:false,mx:0,my:0,x:0,y:0,k:8,ky:12,r:0};let glasLoop=0;
  const kanGlas=()=>!start&&s.glas&&zk()<(focus?2.4:4);
  function glasNaar(mx,my,i,mis){const nieuw=!glas.aan;Object.assign(glas,{aan:true,mx,my,i,r:Math.min(210,W*.34,H*.32)});const ho=H-150,g=i>=0?N[i][G]:9,st=s.tijd?W/60:W*.97*(GX[Math.min(GENS,g+1)]-GX[Math.min(GENS-1,g)]);
    const d=i>=0?[PX[i],PY[i]]:mis,k=Math.max(z.k*2,Math.min(16,(glas.r*.62)/st));
    // de hoogte rekt zo ver uit dat er telkens zo'n achttien mensen in het glas passen, dicht of dun bezaaid
    const bij=[];for(const j of N.keys())if(Math.abs(PX[j]-d[0])*k<glas.r)bij.push(Math.abs(PY[j]-d[1]));bij.sort((a,b)=>a-b);const v18=bij[Math.min(18,bij.length-1)]||1;
    glas.doel={x:d[0],y:d[1],k,ky:Math.max(z.ky*2,Math.min(17*525/ho,glas.r*.92/v18))};if(nieuw||stil())Object.assign(glas,glas.doel);
    if(!glasLoop){const f=()=>{glasLoop=0;if(!glas.aan||!c.isConnected)return;let m=0;for(const q of ['x','y','k','ky']){const v=glas.doel[q]-glas[q];glas[q]+=v*.28;m=Math.max(m,Math.abs(v)*(q=='x'?glas.k:q=='y'?glas.ky:10))}teken();if(m>.4)glasLoop=requestAnimationFrame(f)};glasLoop=requestAnimationFrame(f)}}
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
  function loepHier(mx,my,muis){const r=Math.min(210,W*.34,H*.32),i=raak(mx,my,muis?40:46),mis=[(mx-z.x)/z.k,(my-z.y)/z.ky];if(i!=hov){hov=i}if(i<0&&muis){glasWeg();c.style.cursor='grab';nu();return}c.style.cursor=muis?'none':'';glasNaar(muis?mx:Math.max(r*.8,Math.min(W-r*.8,mx)),muis?my:Math.max(r+8,my-r-28),i,mis);nu()}
  // muis, vinger, wiel
  const P=new Map;let weg=0,lang=0,druk=false;
  c.addEventListener('pointermove',e=>{const n=[e.offsetX,e.offsetY],v=P.get(e.pointerId);
    if(druk){e.preventDefault();P.set(e.pointerId,n);loepHier(n[0],n[1]);return}
    if(v&&!start){if(Math.hypot(n[0]-v[0],n[1]-v[1])>3||weg>8){clearTimeout(lang);glasWeg()}P.set(e.pointerId,n);if(P.size==2){const a=[...P].find(q=>q[0]!=e.pointerId)[1],r=q=>Math.hypot(q[0]-a[0],q[1]-a[1])||1;zoom(r(n)/r(v),(n[0]+a[0])/2,(n[1]+a[1])/2);weg=99}else{z.x+=n[0]-v[0];z.y+=n[1]-v[1];hov=-1;weg+=Math.abs(n[0]-v[0])+Math.abs(n[1]-v[1]);klem();nu()}tip();return}
    if(e.pointerType!='mouse')return;if(kanGlas()){loepHier(...n,1);return}glasWeg();const i=raak(...n);if(i!=hov){hov=i;c.style.cursor=i>=0?'pointer':start?'default':'grab';nu()}tip(i>=0?tipPersoon(i):'',e.clientX,e.clientY)});
  c.addEventListener('pointerleave',()=>{glasWeg();if(hov>=0){hov=-1;nu()}tip()});
  c.addEventListener('pointerdown',e=>{cancelAnimationFrame(doel);if(!start){c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'}P.set(e.pointerId,[e.offsetX,e.offsetY]);if(P.size==1)weg=0;
    // op een aanraakscherm komt het vergrootglas na even ingedrukt houden, boven de vinger
    clearTimeout(lang);if(e.pointerType!='mouse'&&P.size==1&&kanGlas())lang=setTimeout(()=>{if(P.size==1&&weg<8){druk=true;navigator.vibrate?.(8);loepHier(...P.get(e.pointerId))}},320)});
  c.addEventListener('pointercancel',e=>{P.delete(e.pointerId);clearTimeout(lang);druk=false;glasWeg()});
  c.addEventListener('pointerup',e=>{const was=P.delete(e.pointerId);c.style.cursor='';clearTimeout(lang);if(druk){druk=false;const i=hov;hov=-1;glasWeg();if(i>=0)o.kies?.(i,e);return}if(!was||weg>8||P.size)return;const i=glas.aan?hov:raak(e.offsetX,e.offsetY,e.pointerType=='mouse'?24:34);glasWeg();tip();
    if(i>=0)o.kies?.(i,e);else if(!start){if(vastP>=0)o.kies?.(-1);else zoom(2,e.offsetX,e.offsetY)}});
  if(!start)c.addEventListener('wheel',e=>{e.preventDefault();hov=-1;glasWeg();cancelAnimationFrame(doel);zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*(e.ctrlKey?.01:.0028)),e.offsetX,e.offsetY)},{passive:false});
  kleuren();maat();
  if(start&&!stil()){groei=0;const t0=performance.now(),f=n=>{groei=Math.min(1,(n-t0)/950);groei=1-Math.pow(1-groei,2.2);if(n-t0>=950)groei=1;if(!c.isConnected)return;teken();if(groei<1)requestAnimationFrame(f)};requestAnimationFrame(f)}else nu();
  document.fonts.ready.then(nu);
  return {s,glas,zk,zet(q){const l='tijd' in q;Object.assign(s,q);if(l){z={...HEEL};focus=null;leg()}if('tak' in q)focus=null;if(!s.glas)glasWeg();nu()},kies(i,vl){vastP=i;hov=-1;if(focus&&!focus.has(i))focus=null;if(i>=0&&vl)naar(i);nu()},zoom,alles(){focus=null;vlieg({...HEEL})},tak:naarTak,maat(){maat();klem();nu()},kleuren(){kleuren();nu()},mini(m){mini=m;const g=e=>{const r=m.getBoundingClientRect();z.x=W/2-(e.clientX-r.left)/r.width*W*z.k;z.y=H/2-(e.clientY-r.top)/r.height*H*z.ky;klem();nu()};m.onpointerdown=e=>{m.setPointerCapture(e.pointerId);g(e)};m.onpointermove=e=>e.buttons&&g(e)}};
}
