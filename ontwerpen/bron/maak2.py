import json,math,html,sys
sys.setrecursionlimit(9000)
H=json.load(open('../heel.json')); N,W=H['N'],H['W']
OU={}
for i,x in enumerate(N):
    if x['kind'] is not None: OU.setdefault(x['kind'],[]).append(i)
NR={x['nr']:i for i,x in enumerate(N) if x['nr']}
fam=lambda i:[p for p in OU.get(i,[]) if not N[p]['a']]; adl=lambda i:[p for p in OU.get(i,[]) if N[p]['a']]
def telt(i): return sum(1+telt(p) for p in OU.get(i,[]))
def bladorde(roots,ch):
    pos={}; t=[0]
    def f(i):
        c=ch(i)
        if not c: pos[i]=t[0]; t[0]+=1
        else:
            for p in c: f(p)
            pos[i]=(pos[c[0]]+pos[c[-1]])/2
    for r in roots: f(r)
    return pos,max(1,t[0]-1)
FP,FL=bladorde([0],fam)
AR=[p for w in W for p in adl(w)]; AP,AL=bladorde(AR,adl)
esc=html.escape
def kort(x):
    v=x['v'].split(' (')[0].split(' ')[0]; return v,x['n']
def data(x,pl=True):
    s=[]
    if x['gb']: s.append('° '+x['gb'][-4:]+(' '+x['pl'].split(' of ')[0] if pl and x['pl'] else ''))
    if x['ov']: s.append('+ '+(x['ov'] if len(x['ov'])<8 else x['ov'][-4:]))
    return '  '.join(s)
TAK=[(16,'Caerels'),(17,'Verheecke'),(18,'Vande Walle'),(19,'Brouckaert'),(20,'Dumolin'),(21,'Steyaert'),(22,'Neutens'),(23,'Vande Woestyne')]
def zoek(n,b): return next(i for i,x in enumerate(N) if x['a'] and x['n'].startswith(n) and x['b']==b)
BEK=[(zoek('Charlemagne',742),'Karel de Grote, 742'),(zoek('Clovis',466),'Clovis, 466'),(zoek('Boudewijn V van',1010),'Boudewijn V van Vlaanderen, 1010'),(zoek('Marcomir de toxandrie',220),'Marcomir, 220')]
FT=lambda *a:''.join(f'<link rel="stylesheet" href="node_modules/@fontsource/{f}/{w}.css">' for f,ws in a for w in ws)
BASE='*{box-sizing:border-box;margin:0}body{width:1720px;height:940px;display:flex;gap:56px;align-items:center;justify-content:center;background:#dcdcd8;-webkit-font-smoothing:antialiased}.pc{width:1230px;height:820px;overflow:hidden;position:relative;background:var(--bg)}.gsm{width:366px;height:792px;border-radius:34px;overflow:hidden;position:relative;background:var(--bg)}svg{position:absolute;left:0;top:0;overflow:visible}body{color:var(--ink)}header{position:absolute;left:0;right:0;top:0;height:62px;display:flex;align-items:baseline;gap:26px;padding:21px 34px 0;font-size:15px;z-index:2;background:var(--bg)}header h1{font-size:21px;font-weight:600;margin-right:22px}header .st{margin-left:auto}header u{text-underline-offset:6px;text-decoration-thickness:2px}header span{color:var(--gr)}.gsm header{padding:36px 22px 0;height:74px;gap:16px;font-size:14px}.gsm header h1{font-size:18px;margin-right:auto}'
def pag(naam,ft,css,pc,gsm,k='pc'): open(naam+'.html','w').write(f'<!doctype html><html lang="nl"><meta charset="utf-8">{ft}<style>{BASE}{css}</style><body><div class="pc">{pc}</div><div class="gsm">{gsm}</div></body></html>')
def kop(a): return '<header><h1>Stamboom Caerels</h1>'+''.join(f'<u>{t}</u>' if t==a else f'<span>{t}</span>' for t in('Stap voor stap','Hele boom','Eenvoudig'))+'<span class="st">Uitleg</span><span>Zoeken</span></header>'
def gkop(a): return f'<header><h1>Stamboom</h1><u>{a}</u></header>'
KZ={'A':0,'B':0,'C':1,'D':1,'-':1,'E':2}
def tekst(x,y,s,c='',a='start',extra=''): return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" class="{c}" {extra}>{s}</text>'

# ============ D: stamtafel met haken, van links naar rechts
FD=FT(('spectral',(400,500,600)),('spectral-sc',(400,500,600)))
CD='.halo5{paint-order:stroke;stroke:#fff;stroke-width:5px}:root{--bg:#fff;--ink:#191714;--gr:#6b655c}body{font-family:Spectral}path{fill:none;stroke:#191714;stroke-width:1}path.o{stroke-dasharray:3 3}path.r{stroke:#7a1f1f;stroke-width:2}path.a{stroke:#8d7440}.n{font-size:15.5px;font-weight:500}.sc{font-family:"Spectral SC"}.d{font-size:12.8px;fill:#6b655c}.g{font-size:13px;fill:#6b655c}.v{font-size:12.5px;fill:#7a1f1f}.halo{paint-order:stroke;stroke:#fff;stroke-width:14px;stroke-linejoin:round}header h1{font-family:Spectral}'
def naamD(x,i,y,cl=''):
    v,n=kort(x); return tekst(i,y,f'{esc(v)} <tspan class="sc">{esc(n)}</tspan>','n '+cl)
kx=[34,170,344,540,748,966]; rh=38.4; P0={}; t=[0]
def lay(n,g=0):
    c=[2*n,2*n+1] if g<5 and 2*n in NR else []
    if not c: P0[n]=100+t[0]*rh; t[0]+=1
    else:
        for m in c: lay(m,g+1)
        P0[n]=(P0[c[0]]+P0[c[1]])/2
lay(1)
s=[];L_=[]
for n,y in P0.items():
    g=n.bit_length()-1; x=N[NR[n]]; s.append(naamD(x,kx[g],y,'halo')); s.append(naamD(x,kx[g],y)); s.append(tekst(kx[g],y+15,data(x) or ('ouders onbekend' if n==3 else ''),'d'))
    if 2*n in P0:
        a,b=P0[2*n],P0[2*n+1]; X=kx[g+1]-16; o=KZ[x['z']]; 
        L_.append(f'<path d="M{kx[g]} {y-5}H{X}M{X} {a-5}V{b-5}M{X} {b-5}H{X+10}" {"class=o" if o and n>2 else ""}/><path d="M{X} {y-5}V{a-5}H{X+10}" class="{"r" if n in(1,2,4,8,16) else ""}"/>')
    if g==5:
        k=telt(NR[n])
        if k: s.append(tekst(1196,y,str(k),'g','end'))
gl=['Opa','Ouders','Grootouders','Overgrootouders','Betovergrootouders','Hun ouders, met het aantal voorouders']
s=L_+s+[tekst(x,78,t_,'g') for x,t_ in zip(kx,gl)]
onder='<div class="on"><b>Joannes Caerels</b> gedoopt in Wingene op 27-06-1766, overleden rond 1834. Trouwde met Victoria Cogghe. <i>Bewezen met een akte.</i> <u>Toon zijn ouders</u></div>'
pc=kop('Stap voor stap')+f'<svg width="1230" height="820">{"".join(s)}</svg>'+onder
# gsm: lijst met haken
def gsmlijn(n,x,y): p=N[NR[n]]; return naamD(p,x,y)+tekst(x,y+16,data(p),'d')
g=[tekst(22,104,'Opa, Aimé, Adolphus, Isidorus','g')]; yy=150; G_=[(16,22,390),(32,150,236),(33,150,540),(64,150,170),(65,150,302)]
g=[tekst(22,100,'Terug naar Isidorus Caerels','g','start','text-decoration="underline"'),gsmlijn(16,22,400),gsmlijn(32,84,250),gsmlijn(33,84,560),gsmlijn(64,146,170),gsmlijn(65,146,330),gsmlijn(66,146,480),gsmlijn(67,146,640)]
g.append('<path d="M48 384V245H78" class="r"/><path d="M48 422V555H78"/><path d="M110 234V165H140" class="r"/><path d="M110 272V325H140"/><path d="M110 544V475H140"/><path d="M110 582V635H140"/>')
g+= [tekst(146,y,f'nog {telt(NR[n])} voorouders','v') for n,y in((64,203),(65,363),(66,513),(67,673))]
pag('d1',FD,CD+'.on{position:absolute;left:34px;right:34px;bottom:20px;border-top:1px solid #191714;padding-top:9px;font-size:14.5px;line-height:1.45}.on b{font-weight:600}.on i{color:#7a1f1f;font-style:normal}',pc,gkop('Stap voor stap')+f'<svg width="366" height="792">{"".join(g)}</svg>')
# hele boom D
def heelD(X,Y,YA,lw,la):
    s={0:[],1:[],2:[]}; rl=[]
    for i,x in enumerate(N):
        for ps,Yf in((fam(i),Y),(adl(i),YA)):
            if not ps: continue
            y0=(YA if x['a'] else Y)(i); X0,X1=X(x['g']),X(x['g']+1); Xm=X1-(X1-X0)*.32; ys=[Yf(p) for p in ps]; k=2 if N[ps[0]]['a'] else KZ[x['z']]
            s[k].append(f'M{X0:.1f} {y0:.2f}H{Xm:.1f}M{Xm:.1f} {min(ys+[y0]):.2f}V{max(ys+[y0]):.2f}'+''.join(f'M{Xm:.1f} {y:.2f}H{X1:.1f}' for y in ys))
            if x['nr'] and (x['nr']&(x['nr']-1))==0 and 2*x['nr'] in NR: rl.append(f'M{X0:.1f} {y0:.2f}H{Xm:.1f}V{ys[0]:.2f}H{X1:.1f}')
    return f'<path d="{"".join(s[2])}" class="a" style="stroke-width:{la}"/><path d="{"".join(s[1])}" style="stroke-width:{lw};stroke:#9b958b"/><path d="{"".join(s[0])}" style="stroke-width:{lw}"/><path d="{"".join(rl)}" class="r" style="stroke-width:1.6"/>'
X=lambda g:(34+(g-1)*31) if g<=16 else 499+(g-16)*17.4
Y=lambda i:86+FP[i]/FL*650; YA=lambda i:86+AP[i]/AL*650
CD=CD.replace('stroke-width:14px','stroke-width:5px')
s=[heelD(X,Y,YA,.75,.45)]
for n,t_ in TAK: s.append(tekst(X(5)+4,Y(NR[n])-4,t_,'n halo sc'))
s.append(tekst(34,Y(0)-6,'Roger','n halo')); s.append(tekst(X(2)+4,Y(NR[3])+14,'Maria Bosmans, ouders onbekend','d halo'))
for i,t_ in BEK: s.append(f'<circle cx="{X(N[i]["g"]):.1f}" cy="{YA(i):.1f}" r="3.2" fill="#8d7440"/>'+tekst(X(N[i]['g'])+(7 if N[i]['g']<45 else 4),YA(i)+(4 if N[i]['g']<45 else 24 if N[i]['g']<52 else -12),t_,'n halo5','start' if N[i]['g']<45 else 'middle' if N[i]['g']<52 else 'end'))
j=NR[759]; s.append(f'<circle cx="{X(10):.1f}" cy="{Y(j):.1f}" r="3.2" fill="#7a1f1f"/>'+tekst(X(10)-6,Y(j)+22,'Joanna van Haveskercke, onzekere schakel naar de adel','v halo','middle'))
s.append(f'<rect x="{X(9)-6:.0f}" y="{Y(j)-26:.0f}" width="96" height="52" fill="none" stroke="#7a1f1f"/>')
s+=[tekst(34,770,'Familie, 1500 tot nu: 741 mensen','g'),tekst(1196,770,'Adel en oudheid: 2.305 mensen, enkel volgens opa','g','end'),'<path d="M34 789h26"/><path d="M190 789h26" style="stroke:#9b958b"/><path d="M330 789h26" class="a"/>',tekst(66,793,'akte of stamboom','g'),tekst(222,793,'enkel opa','g'),tekst(362,793,'adel, onzeker','g'),tekst(1196,793,'Scrol om in te zoomen, sleep om te bewegen','g','end')]
def zoomD():
    s=['<path d="M20 385H172M172 215V555M172 215H184M172 555H184" class="o" style="stroke:#7a1f1f"/><path d="M190 215H352M352 150V280M352 150H366M352 280H366M190 555H352M352 500V610M352 500H366M352 610H366" class="a"/>']
    for n,x_,y in((759,20,390),(1518,190,220),(1519,190,560)):
        x=N[NR[n]]; v,a=kort(x); s.append(tekst(x_,y,esc(v),'n halo5')+tekst(x_,y+17,esc(a),'n sc halo5')+tekst(x_,y+34,data(x,False),'d'))
    return ''.join(s)+''.join(tekst(20,y,t_,'v') for y,t_ in((452,'Onzekere schakel:'),(469,'één bron noemt'),(486,'haar ouders')))+tekst(190,275,'hierachter 2.300 mensen','g')
pag('d2',FD,CD,kop('Hele boom')+f'<svg width="1230" height="820">{"".join(s)}</svg>',gkop('Hele boom')+f'<svg width="366" height="792">{zoomD()}{tekst(20,100,"Ingezoomd op het kader","g")}</svg>')

# ============ E: opstaande boom met getekende takken
FE=FT(('libre-franklin',(400,500,600)))
CE='.s.n{font-size:12.8px}.s.d{font-size:11.5px}:root{--bg:#f4f5f1;--ink:#1c2b22;--gr:#5d6a62}body{font-family:"Libre Franklin"}path{fill:none;stroke:#1c2b22;stroke-linecap:round}path.l{stroke:#8a968d}path.a{stroke:#8f8a6d}.n{font-size:14px;font-weight:600}.d{font-size:12px;fill:#5d6a62}.g{font-size:13px;fill:#5d6a62}.h{paint-order:stroke;stroke:#f4f5f1;stroke-width:6px;stroke-linejoin:round}'
CNT={i:telt(i)+1 for i in range(len(N))}
CF={}
def cf(i):
    CF[i]=1+sum(cf(p) for p in fam(i)); return CF[i]
cf(0)
dik=lambda c,k:max(.45,k*math.sqrt(c))
yl=[752,668,566,446,302,138]; P1={}; t=[0]
def lay1(n,g=0):
    c=[2*n,2*n+1] if g<5 and 2*n in NR else []
    if not c: P1[n]=(62+t[0]*69.5 if n!=3 else 1150); t[0]+=n!=3
    else:
        for m in c: lay1(m,g+1)
        P1[n]=(P1[c[0]]+P1[c[1]])/2 if n>1 else P1[2]+50
lay1(1); s=[];s2=[]
def blok(n,x,y,klein,fs=''):
    q=N[NR[n]]; v,a=kort(q)
    if klein:
        w=[v]+a.rsplit(' ',1); s2.append(tekst(x,y,''.join(f'<tspan x="{x:.0f}" dy="{0 if k==0 else 15}">{esc(z)}</tspan>' for k,z in enumerate(w)),'n '+fs,'middle')+tekst(x,y+15*len(w),(q['gb'][-4:] or '?')+'-'+(q['ov'][-4:] or '?'),'d '+fs,'middle')); return y-18,y+15*len(w)+9
    s2.append(tekst(x,y,esc(v+' '+a),'n','middle')+tekst(x,y+17,data(q) or ('ouders onbekend' if n==3 else ''),'d','middle')); return y-19,y+(26 if data(q) or n==3 else 10)
B1={n:blok(n,x,yl[n.bit_length()-1],n>=16,'s' if n>=32 else '') for n,x in P1.items()}
for n,x in P1.items():
    g=n.bit_length()-1; q=N[NR[n]]
    if 2*n in P1:
        for m in(2*n,2*n+1):
            x1=P1[m]; y0,y1=B1[n][0],B1[m][1]; k=.6; s.append(f'<path d="M{x:.0f} {y0}C{x:.0f} {y0-(y0-y1)*k:.0f} {x1:.0f} {y1+(y0-y1)*k:.0f} {x1:.0f} {y1}" class="{"" if KZ[q["z"]]==0 or n<4 else "l"}" style="stroke-width:{dik(CF[NR[m]],.5):.1f}"/>')
    elif n!=3 and telt(NR[n]): s.append(f'<path d="M{x:.0f} {B1[n][0]}V108" style="stroke-width:{dik(CF[NR[n]],.5):.1f}"/>'); s2.append(tekst(x,98,str(telt(NR[n])),'g','middle'))
s.append(f'<path d="M{P1[1]:.0f} 768V830" style="stroke-width:{dik(741,.5):.1f}"/>')
pc=kop('Stap voor stap')+f'<svg width="1230" height="820">{"".join(s)}{"".join(s2)}{tekst(34,788,"Cijfers bovenaan: zoveel voorouders zitten nog hoger. Tik op een naam om verder te klimmen.","g")}</svg>'
def mini(top,labels,wd):
    pass
KS,KL=s,s2; s=[];s2=[]; pt={16:(183,700),32:(98,520),33:(268,520),64:(52,300),65:(140,300),66:(226,300),67:(314,300)}
Bg={n:blok(n,x,y,True,'s' if n>=64 else '') for n,(x,y) in pt.items()}
for n in(16,32,33):
    for m in(2*n,2*n+1):
        x,y,x1,y1=pt[n][0],Bg[n][0],pt[m][0],Bg[m][1]; s.append(f'<path d="M{x} {y}C{x} {y-70} {x1} {y1+70} {x1} {y1}" style="stroke-width:{dik(CF[NR[m]],.8):.1f}"/>')
for n in(64,65,66,67): s.append(f'<path d="M{pt[n][0]} {Bg[n][0]}V200" style="stroke-width:{dik(CF[NR[n]],.8):.1f}"/>'+tekst(pt[n][0],186,str(telt(NR[n])),'g','middle'))
s.append(f'<path d="M183 {Bg[16][1]+4}V800" style="stroke-width:{dik(CF[NR[16]],.8):.1f}"/>'); s+=s2
pag('e1',FE,CE,pc,gkop('Stap voor stap')+f'<svg width="366" height="792">{"".join(s)}</svg>')
# hele boom E
def PE(i):
    x=N[i]; g=x['g']
    if x['a']: return 40+AP[i]/AL*1150, 418-((g-17)/39)**.9*318
    return 40+FP[i]/FL*1090, 800-((g-1)/19)**.8*318
def tak(i,p):
    (x0,y0),(x1,y1)=PE(i),PE(p); return f'M{x0:.1f} {y0:.1f}C{x0:.1f} {y0-(y0-y1)*.75:.1f} {x1:.1f} {y1+(y0-y1)*.75:.1f} {x1:.1f} {y1:.1f}'
s=[]; ad=[]
for i in range(len(N)):
    for p in OU.get(i,[]):
        if N[p]['a']: ad.append(f'<path d="{tak(i,p)}" class="a" style="stroke-width:{max(.4,.09*math.sqrt(CNT[p])):.2f}"/>')
        else: s.append(f'<path d="{tak(i,p)}" class="{"" if KZ[N[i]["z"]]==0 or N[i]["g"]<3 else "l"}" style="stroke-width:{dik(CF[p],.36):.2f}"/>')
s.append(f'<path d="M{PE(0)[0]:.0f} 799V824" style="stroke-width:10"/>')
l=[]
for n,t_ in TAK: x,y=PE(NR[n]); l.append(tekst(x+(14 if n==18 else -8 if n==19 else 0),y+4,t_,'n h','end' if n==18 else 'start' if n==19 else 'middle'))
for i,t_ in BEK: x,y=PE(i); e=x>1000 or 'Marcomir' in t_; l.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3.4" fill="#1c2b22"/>'+tekst(x+(-8 if e else 8),y+4,t_,'n h','end' if e else 'start'))
x,y=PE(NR[759]); l.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3.6" fill="#1c2b22"/>'+tekst(1196,y+34,'Joanna van Haveskercke,','n h','end')+tekst(1196,y+50,'onzekere schakel naar de adel','d h','end'))
l.append(tekst(PE(0)[0]+14,806,'Roger Caerels','n')); l+= [tekst(34,786,'Donker: akte of andere stamboom','g'),tekst(34,804,'Lichter: enkel opa','g'),tekst(1196,86,'Bovenste helft: adel en oudheid, 2.305 mensen, enkel volgens opa','g','end'),tekst(34,768,'Onderste helft: familie, 741 mensen','g')]
def zoomE():
    global s2
    s2=[]; pt={759:(183,610),1518:(98,420),1519:(268,420),3036:(62,220),3037:(190,220)}; B={n:blok(n,x,y,False) if 0 else blok2(n,x,y) for n,(x,y) in pt.items()}; s=[]
    for a,b in((759,1518),(759,1519),(1518,3036),(1518,3037)): x,y,x1,y1=pt[a][0],B[a][0],pt[b][0],B[b][1]; s.append(f'<path d="M{x} {y}C{x} {y-70} {x1} {y1+70} {x1} {y1}" class="a" style="stroke-width:3.5"/>')
    s.append('<path d="M183 700V800" style="stroke-width:5"/>'+''.join(f'<path d="M{x} {y}V120" class="a" style="stroke-width:2.5"/>' for x,y in((62,B[3036][0]),(190,B[3037][0]))))
    return ''.join(s+s2)+tekst(183,664,'Onzekere schakel:','g','middle')+tekst(183,682,'één bron noemt haar ouders','g','middle')
def blok2(n,x,y):
    q=N[NR[n]]; v,a=kort(q); s2.append(tekst(x,y,f'<tspan x="{x}">{esc(v)}</tspan><tspan x="{x}" dy="16">{esc(a)}</tspan>','n s','middle')+tekst(x,y+32,(q['gb'][-4:] or '?')+'-'+(q['ov'][-4:] or '?'),'d s','middle')); return y-18,y+41
pag('e2',FE,CE,kop('Hele boom')+f'<svg width="1230" height="820">{"".join(ad)}{"".join(s)}{"".join(l)}</svg>',gkop('Hele boom')+f'<svg width="366" height="792">{zoomE()}</svg>')

# ============ F: takken op een jaartallenlijn
FF=FT(('ibm-plex-sans-condensed',(400,500,600)))
CF_=':root{--bg:#fff;--ink:#111c2e;--gr:#59647a}body{font-family:"IBM Plex Sans Condensed"}path{fill:none;stroke:#111c2e}.k{stroke:#e3e6eb;stroke-width:1}.n{font-size:14.5px;font-weight:500}.d,.g{font-size:13px;fill:#59647a}.h{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}.t{stroke:#8d97a8;stroke-width:1}.o{stroke-dasharray:4 3}.b{stroke:#1d4f8c}.v{font-size:13px;fill:#1d4f8c}'
VOL=[]
def inorde(n,g=0):
    if g<5 and 2*n in NR: inorde(2*n,g+1)
    VOL.append(n)
    if g<5 and 2*n+1 in NR: inorde(2*n+1,g+1)
inorde(1); JX=lambda j:50+(j-1760)/(1960-1760)*1130
s=[f'<path d="M{JX(j):.0f} 92V778" class="k"/>'+tekst(JX(j),84,str(j),'g','middle') for j in range(1760,1961,20)]
Yv={n:112+k*20.6 for k,n in enumerate(VOL)}
for n in VOL:
    q=N[NR[n]]; y=Yv[n]; j=q['j']; d=q['d']
    if n==1: j=1930
    if n in(2,3): j=1898
    x0=JX(j); x1=JX(d if d else min(j+60,1958)); w=3.4 if n in(1,2,4,8,16,32) else 2; e=n<4 or not q['b']
    if 2*n in Yv: s.append(f'<path d="M{x0:.0f} {Yv[2*n]}V{Yv[2*n+1]}" class="t"/><circle cx="{x0:.0f}" cy="{Yv[2*n]}" r="2" fill="#8d97a8"/><circle cx="{x0:.0f}" cy="{Yv[2*n+1]}" r="2" fill="#8d97a8"/>')
    s.append(f'<path d="M{x0:.0f} {y}H{x1:.0f}" class="{"o" if e or not d else ""}{" b" if w>3 else ""}" style="stroke-width:{w}"/>')
    v,a=kort(q); s.append(tekst(x0+4,y-5,f'{esc(v)} {esc(a)}'+(f'<tspan class="d" dx="6">{q["gb"][-4:]}{" - "+q["ov"][-4:] if q["ov"] else ""}</tspan>' if q['gb'] else ''),'n h'))
pc=kop('Stap voor stap')+f'<svg width="1230" height="820">{"".join(s)}{tekst(60,804,"Elke streep is een leven, van geboorte tot overlijden. Stippel: jaren niet bekend. Blauw: de lijn Caerels.","g")}</svg>'
JG=lambda j:40+(j-1690)/(1910-1690)*300
s=[f'<path d="M{JG(j):.0f} 116V752" class="k"/>'+tekst(JG(j),108,str(j),'g','middle') for j in range(1700,1901,50)]
Yg={n:156+k*90 for k,n in enumerate((64,32,65,16,66,33,67))}
for n,y in Yg.items():
    q=N[NR[n]]; x0=JG(max(q['j'],1700)); x1=JG(q['d'] or q['j']+60)
    if 2*n in Yg: s.append(f'<path d="M{x0:.0f} {Yg[2*n]}V{Yg[2*n+1]}" class="t"/>')
    s.append(f'<path d="M{x0:.0f} {y}H{x1:.0f}" class="{"b" if n in(16,32,64) else ""}" style="stroke-width:4"/>'); v,a=kort(q); r=x0>200
    s.append(tekst(340 if r else x0,y-22,esc(v+' '+a),'n h','end' if r else 'start')+tekst(340 if r else x0,y-7,(q['gb'][-4:] or '?')+' - '+(q['ov'][-4:] or '?'),'d h','end' if r else 'start'))
pag('f1',FF,CF_,pc,gkop('Stap voor stap')+f'<svg width="366" height="792">{"".join(s)}</svg>')
JH=lambda j:40+(j-100)/(1960-100)*1150 if False else (40+(j-100)/1300*560 if j<1400 else 600+(j-1400)/560*592)
Y=lambda i:96+FP[i]/FL*650; YA=lambda i:96+AP[i]/AL*650
s=[f'<path d="M{JH(j):.0f} 92V752" class="k"/>'+tekst(JH(j),84,str(j),'g','middle') for j in (200,400,600,800,1000,1200,1400,1500,1600,1700,1800,1900)]
A_={0:[],1:[],2:[]}; T_=[]; TA=[]
for i,x in enumerate(N):
    y=(YA if x['a'] else Y)(i); j=x['j']; d=x['d'] if x['d'] and j<x['d']<j+98 else j+50
    if not x['nr'] or x['nr']>3: A_[2 if x['a'] else KZ[x['z']]].append(f'M{JH(j):.1f} {y:.2f}H{JH(min(d,1960)):.1f}')
    for ps,Yf in((fam(i),Y),(adl(i),YA)):
        if ps: ys=[Yf(p) for p in ps]+[y]; (TA if N[ps[0]]['a'] else T_).append(f'M{JH(j):.1f} {min(ys):.2f}V{max(ys):.2f}')
s.append(f'<path d="{"".join(TA)}" style="stroke:#c9b58a;stroke-width:.35"/><path d="{"".join(A_[2])}" style="stroke:#a2843f;stroke-width:.7"/><path d="{"".join(T_)}" style="stroke:#b3bac6;stroke-width:.6"/><path d="{"".join(A_[1])}" style="stroke:#8d97a8;stroke-width:1.1"/><path d="{"".join(A_[0])}" style="stroke-width:1.3"/>')
rl=''.join(f'M{JH(N[NR[n]]["j"]):.1f} {Y(NR[n]):.1f}H{JH(N[NR[n]]["d"] or N[NR[n]]["j"]+60):.1f}' for n in(4,8,16,32,64,128)); s.append(f'<path d="{rl}" class="b" style="stroke-width:3"/>')
for n,t_ in TAK: i=NR[n]; s.append(tekst(1192,Y(i)+4,t_,'n h','end'))
for i,t_ in BEK: x,y=JH(N[i]['j']),YA(i); s.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3.2" fill="#111c2e"/>'+tekst(x+7,y+4,t_,'n h'))
i=NR[759]; s.append(f'<circle cx="{JH(N[i]["j"]):.0f}" cy="{Y(i):.0f}" r="3.6" fill="#1d4f8c"/>'+tekst(JH(N[i]['j'])+8,Y(i)+18,'Joanna van Haveskercke, onzekere schakel','v h'))
s+=[tekst(40,778,'Adel en oudheid: 2.305 mensen, enkel volgens opa','g'),tekst(1192,778,'Familie: 741 mensen','g','end'),tekst(40,800,'Donker: akte of andere stamboom. Grijs: enkel opa. Oker: adel, onzeker. Blauw: de lijn Caerels.','g')]
JZ=lambda j:30+(j-1470)/(1750-1470)*310
z=[f'<path d="M{JZ(j):.0f} 116V752" class="k"/>'+tekst(JZ(j),108,str(j),'g','middle') for j in(1500,1550,1600,1650,1700)]
L=[6072,3036,6074,1518,3037,759,1519]; Yz={n:160+k*88 for k,n in enumerate(L)}
for n in L:
    q=N[NR[n]]; y=Yz[n]; x0=JZ(q['j']); x1=JZ(q['d'] or q['j']+50)
    if 2*n in Yz: z.append(f'<path d="M{x0:.0f} {Yz[2*n]}V{Yz.get(2*n+1,Yz[2*n])}" class="t" />')
    z.append(f'<path d="M{x0:.0f} {y}H{x1:.0f}" class="{"" if q["b"] and q["d"] else "o"}" style="stroke-width:4;stroke:{"#111c2e" if n==759 else "#a2843f"}"/>'); v,a=kort(q); r=x0>170
    z.append(tekst(344 if r else x0,y-22,esc(v+' '+a),'n h','end' if r else 'start')+tekst(344 if r else x0,y-7,(q['gb'][-4:] or '?')+' - '+(q['ov'][-4:] or '?')+(', onzekere schakel' if n==759 else ''),'d h','end' if r else 'start'))
pag('f2',FF,CF_,kop('Hele boom')+f'<svg width="1230" height="820">{"".join(s)}</svg>',gkop('Hele boom')+f'<svg width="366" height="792">{"".join(z)}</svg>')

# ============ opa-versie en uitleg, in de stijl van D
o=[]; T=lambda x,y,z,c,a='start':o.append(tekst(x,y,z,c,a))
o.append('<path d="M258 379H275M275 217V542H290M582 217V292H598" style="stroke-width:2"/><path d="M275 379V217H290M512 217H582V142H598" class="r" style="stroke-width:3"/>')
for x,y,k,n_,j in((40,390,'Dit ben jij','Roger Caerels',''),(300,228,'Je vader','Aimé Caerels',''),(300,553,'Je moeder','Maria Bosmans',''),(610,153,'Je grootvader','Adolphus Caerels','geboren in 1863, Ruddervoorde'),(610,303,'Je grootmoeder','Octavia Dumolin','geboren in 1867, Ruddervoorde')):
    T(x,y-34,k,'k'); T(x,y,n_,'N halo'); j and T(x,y+36,j,'k')
o.append('<rect x="610" y="640" width="290" height="68" fill="#191714"/>'); T(755,683,'Verder terug','W','middle'); T(40,683,'Gewone versie','U')
uit=[('Franciscus Caerels','Gedoopt in Ruiselede op 1 oktober 1654. De familie heette toen nog Carels. Hij trouwde drie keer.'),('Joanna van Haveskercke','Rond 1663 geboren. Via haar loopt de boom naar de adel. Eén bron noemt haar ouders, dus die schakel blijft onzeker.'),('Augustinus Caerels','Geboren in 1805, overleden in 1903. Hij werd 97, de hoogste leeftijd in de rechte lijn.'),('Isabelle Berton','Haar ouders kennen we dankzij een wezenakte uit 1777.')]
U_='<h1>Uitleg</h1><p class="leg">° geboren &nbsp; + overleden &nbsp; x gehuwd</p><h2>Wie je moet kennen</h2>'+''.join(f'<h3>{a}</h3><p>{b}</p><p><u>Toon in de boom</u></p>' for a,b in uit)+'<h2>Hoe zeker is het?</h2><p>Een volle lijn staat in een akte of een andere stamboom. Een grijze lijn komt enkel van opa.</p>'
open('g.html','w').write(f'<!doctype html><html lang="nl"><meta charset="utf-8">{FD}<style>{BASE}{CD}.pc{{width:1010px;height:760px}}.uit{{width:520px;height:820px;background:#fff;padding:36px 40px;overflow:hidden;font-size:16.5px;line-height:1.45}}.uit h1{{font-size:26px;font-weight:600}}.uit h2{{font:600 19px Spectral;margin:22px 0 4px;border-top:1px solid #191714;padding-top:14px}}.uit h3{{font:500 18px "Spectral SC";margin-top:12px}}.uit u{{color:#7a1f1f}}.leg{{margin-top:10px}}.k{{font-size:21px;fill:#4d483f}}.N{{font-size:33px;font-weight:600}}.W{{font-size:25px;fill:#fff;font-weight:500}}.U{{font-size:21px;text-decoration:underline}}</style><body><div class="pc"><svg width="1010" height="760">{"".join(o)}</svg></div><div class="uit">{U_}</div></body></html>')
