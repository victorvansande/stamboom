# bouwt de adel opnieuw op: opa's lijst naast Wikidata (wd/koppel.json), elke persoon één keer, met per ouder een zekerheid en een nota
import json,re,collections
from adel3 import *
W=json.load(open('wd/koppel.json')); M,SC=W['M'],W['SC']; SI=json.load(open('wd/site.json'))['n']
HL={}; ALT=collections.defaultdict(set)
for r in json.load(open('wd/naam.json')):
    ALT[r['i']].add(r['l'])
    if r['i'] not in HL or r['t']=='nl' and HL[r['i']][0]!='nl': HL[r['i']]=(r['t'],r['l'])
F=collections.defaultdict(lambda:collections.defaultdict(list))
for r in json.load(open('wd/feit.json')):
    if r['o'] not in F[r['i']][r['p']]: F[r['i']][r['p']].append(r['o'])
LAB=json.load(open('wd/lab.json'))
NN=re.compile(r"^(nn\b|n\.? ?n\.?\b|unknown|mother of|wife|daughter|woman|onbekend|bruder|\(?\?|\(|Q\d+$)",re.I)
def lab(q):
    v=LAB.get(q) or {}
    if v.get('nlwiki') and not v['nlwiki'].startswith('Lijst'): return re.sub(r'\s*\(.*?\)','',v['nlwiki']).strip()
    return next((v[t] for t in ('nl','mul','fr','de','en') if v.get(t)),None) or HL.get(q,('',q))[1]
def wiki(q):
    v=LAB.get(q) or {}
    return next(([t,v[t+'wiki']] for t in ('nl','en','fr','de') if v.get(t+'wiki')),None)
okq=lambda q:bool(re.fullmatch(r'Q\d+',q or '')) and not NN.match(lab(q))
OPA={str(u):v for u,v in json.load(open('adelnet.json')).items()}
# met de hand nagekeken (Medieval Lands, Wikipedia): "cel f|m x reden" schrapt, "cel f|m C|B bron nota" bevestigt of betwist
# "+ cel" voegt iemand toe, "* cel" verbetert een naam of jaar, "= cel | doel" zegt dat twee regels één persoon zijn; de uitleg staat bovenaan adelwd.txt
HAND2={}; ERBIJ={}; BETER={}; ZELF=[]
for l in open('kern/adelwd.txt'):
    l=l.split('#')[0].strip()
    if not l: continue
    t=l[0] if l[:2] in('+ ','* ','= ') else ''; r=[x.strip() for x in l[2 if t else 0:].split('|')]+['']*4
    if t=='+': ERBIJ[r[0]]=r[1:4]
    elif t=='*': BETER[r[0]]=r[1:5]
    elif t=='=': ZELF.append(r[:2])
    else: HAND2[r[0],r[1]]=(r[2],r[3],r[4],r[5].lstrip('= '))
jt=lambda x:int(x) if x.lstrip('-').isdigit() else None
for c,(n,b,d) in ERBIJ.items(): OPA['+'+c]=dict(n=n,raw='',b=jt(b),d=jt(d),f=None,m=None,g=99,cel=c)
REGEL={v['cel']:u for u,v in OPA.items()}
goed={u for u in M if (SC[u][0]!='ouder' or SC[u][1]>=1.75) and okq(M[u])}
BIJ=collections.defaultdict(list)
for u in OPA:
    if u in goed: BIJ[M[u]].append(u)
def jr(q,k):
    y=sorted({int(m[1]+m[2]) for x in F[q][k] if (m:=re.match(r'(-?)(\d{4})-',x))})
    return y
def jaren(q):
    b,d=jr(q,'b'),jr(q,'d'); o=[OPA[u] for u in BIJ.get(q,[])]
    ob=next((x['b'] for x in o if x['b'] and x['b']>0),None); b1=(min(b,key=lambda y:abs(y-ob)) if ob else b[len(b)//2]) if b else None; d1=d[-1] if d else None
    if b1 and b1%100==0 and (any(x['b'] for x in o) or d1 and b1>=d1-15): b1=next((x['b'] for x in o if x['b'] and x['b']>0),None) or (b[1] if len(b)>1 else None)
    if not b1: b1=next((x['b'] for x in o if x['b'] and x['b']>0 and (not d1 or 10<d1-x['b']<105)),None)
    if not d1: d1=next((x['d'] for x in o if x['d'] and x['d']>300 and (not b1 or 10<x['d']-b1<105)),None)
    if b1 and d1 and not 0<d1-b1<110: b1=None
    return b1,d1
DEEL="van|de|der|den|von|di|du|des|la|le|les|ten|ter|zu|vande|vander"
def sch(s):
    """leesbare naam uit opa's cel: verwijzingen en losse tekens weg, hoofdletters en spaties recht"""
    s=re.sub(r'\b(ZIE|zie|oke|oker|x|vader|v ader|voorouder|zelfde|dochter|echte)\b.*$','',re.sub(r'\s+',' ',s))
    s=re.sub(r'(\w{4,})van (?=\w)',r'\1 van ',s).replace(' vann ',' van ')
    s=re.sub(r'(?<=\w),(?=\w)',' ',s); s=re.sub(r'\s*-\s*(v|m|en|e)?\s*$','',s.strip(' -.,^'))
    s=re.sub(r'\b([A-Z])([A-Z])(?=[a-z])',lambda m:m[1]+m[2].lower(),s)
    s=re.sub(r"\b(i{1,3}|iv|vi{1,3})\b",lambda m:m[1].upper(),s,flags=re.I)
    s=re.sub(rf"\b((?:{DEEL}) |[dl]')([a-z]{{3,}})",lambda m:m[1]+(m[2] if re.fullmatch(DEEL,m[2]) else m[2].capitalize()),s)
    s=re.sub(rf"\b((?:{DEEL}) |[dl]')([a-z]{{3,}})",lambda m:m[1]+(m[2] if re.fullmatch(DEEL,m[2]) else m[2].capitalize()),s).strip(' -.,^')
    return s[:1].upper()+s[1:]
K={}; O={}
def node(u):
    """sleutel van een persoon uit opa's lijst"""
    u=UNI.get(u,u)
    return u if u[0]=='Q' else M[u] if u in goed else 'c'+u
UNI={}                                  # regel -> andere regel of QID van dezelfde persoon, gevonden via het kind
CEL=collections.defaultdict(list)
def een(u,doel):
    """regel u is dezelfde persoon als doel (een regel of een QID)"""
    global WIJZIG
    van=node(u); naar=doel if doel[0]=='Q' else node(doel)
    if van==naar or van[0]=='Q': return
    w=van[1:]; UNI[w]=naar if naar[0]=='Q' else naar[1:]
    for x in [w]+CEL.pop(w,[]):
        UNI[x]=UNI[w] if x!=naar[1:] else x
        (BIJ[naar] if naar[0]=='Q' else CEL[naar[1:]]).append(x)
    WIJZIG+=1
def gelijk(a,b):
    """twee regels bij opa met dezelfde voornaam, in ongeveer dezelfde tijd"""
    a,b=OPA[a],OPA[b]; v=[next((t for t in re.split(r'[^a-zà-ÿ]+',x['n'].lower()) if len(t)>2 and t not in ('van','der','den','comte','graaf')),'') for x in (a,b)]
    if not all(v) or any(x['b'] and y['b'] and abs(x['b']-y['b'])>45 for x,y in((a,b),)): return False
    return v[0][:4]==v[1][:4] or SequenceMatcher(None,*v).ratio()>=.65 or SYN(v[0],[v[1]])
def maak(k):
    if k in K: return
    if k[0]=='Q':
        b,d=jaren(k); cel=[OPA[u]['cel'] for u in sorted(BIJ.get(k,[]),key=lambda u:OPA[u]['g'])]
        if b and d and d-b>100 and k!='Q11993048': d=None   # Oda, de stammoeder van de Liudolfingen, zou echt 107 geworden zijn
        n=re.sub(r'\s+',' ',lab(k).split(',')[0]).strip(); K[k]=dict(n=n[:1].upper()+n[1:],wp=wiki(k),b=b,d=d,cel=cel,q=k,w=SI.get(k,0),raw=' / '.join(dict.fromkeys(sch(OPA[u]['n']) for u in BIJ.get(k,[]))))
    else:
        v=OPA[k[1:]]; b,d=v['b'],v['d']
        b=b if b and b>250 else None; d=d if d and d>250 else None
        if b and d and not 0<d-b<=95: d=None
        c=[k[1:]]+CEL.get(k[1:],[]); b=b or next((OPA[u]['b'] for u in c if (OPA[u]['b'] or 0)>250),None); K[k]=dict(n=sch(v['n']),b=b,d=d,cel=[OPA[u]['cel'] for u in c],q='',w=0,raw=' / '.join(dict.fromkeys(sch(OPA[u]['n']) for u in c)) if len(c)>1 else '')
def beter(k):
    """naam en jaren die met de hand nagekeken zijn, met een nota over wat opa schreef"""
    for c in [OPA[u]['cel'] for u in (BIJ.get(k,[]) if k[0]=='Q' else [k[1:]]+CEL.get(k[1:],[]))]:
        if c in ERBIJ: K[k]['raw']=''
        if c in BETER:
            n,b,d,no=BETER[c]
            if n: K[k]['raw']=K[k]['raw'] or K[k]['n']; K[k]['n']=n
            for s,v in (('b',b),('d',d)):
                if v: K[k][s]=jt(v)
            if no: K[k]['nota']=no
def lijkt(u,q):
    # is de ouder bij opa dezelfde als die op Wikidata?
    if M.get(u)==q: return True
    a=next((t for t in re.split(r'[^a-zà-ÿ]+',OPA[u]['n'].lower()) if len(t)>2 and t not in ('van','der','den','comte','graaf')),'')
    if not a: return True   # opa had hier enkel "N."
    L=[re.split(r'[^a-zà-ÿ]+',l.lower())[0] for l in ALT[q]]
    if any(a[:4]==l[:4] or SequenceMatcher(None,a,l).ratio()>=.65 or a[:3]==l[:3] for l in L if l): return True
    return SYN(a,L) 
from difflib import SequenceMatcher
GR=[set(x.split()) for x in ('baudouin boudewijn balduin baldwin','guillaume willem wilhelm william guillem','thierry diederik dirk theodoric dietrich theodoricus','gauthier gautier wouter walter walther','eudes odo otto otton','henri hendrik heinrich henry','louis lodewijk ludwig hlodwig','gerard gerhard geraud girard','lothaire lotharius lothar','hugues hugo hugh','rodolphe rudolf raoul ralph radulf','godefroi godfried geoffroy gottfried godfrey geoffry','aelis adelaide adelheid adele adela aleidis alix alice aelips alaide adelais','elstrude aelfryth elfrida elftrud aelfthryth','judith jutta','mathilde machteld mahaut','kunigunde cunegonde','renier reginar reinier regnier reginar','gertrude geertruida','agnes ines','charles karel karl','pepin pepijn pippin','carloman karloman','beuves bivinus bouvin buvin','werner garnier warnerius','sohier zeger siger','jean jan johann johannes','rognvald ragnvald rognwald','itta ida iduberga','hedwige hedwig hawise hawide havide hadewig','erispoe','berthe bertha berta bertrada bertrade','emma imma emme','aubert audebert autbert','ermengarde irmgard ermengard irmingard ermgard','rotrude rothrude chrotrudis hrotrud','anselme anselmus ansel','folquin folkwin','widukind wittekind','arnould arnoul arnulf arnold arnaud')]
def SYN(a,L): return any(a in g and any(l in g for l in L) for g in GR)
T=collections.Counter(); LOG=[]
def ouders2(k):
    """[(ouder,zekerheid,nota)] voor vader en moeder"""
    cel=BIJ.get(k,[]) if k[0]=='Q' else [k[1:]]+CEL.get(k[1:],[])
    uit={}
    for s in 'fm':
        naam='vader' if s=='f' else 'moeder'
        hd=next((HAND2[OPA[u]['cel'],s] for u in cel if (OPA[u]['cel'],s) in HAND2),None)
        op=[OPA[u][s] for u in sorted(cel,key=lambda u:OPA[u]['g']) if OPA[u][s]]
        if hd and hd[0]=='x': uit[s]=(None,'',hd[2] or hd[1]); T['man' if 'is een man' in hd[2]+hd[1] else 'geschrapt']+=1; continue
        if hd and hd[3]: uit[s]=(node(REGEL[hd[3]]),hd[0],hd[2],hd[1]); T['met de hand']+=1; continue
        wp=[q for q in (F[k][s] if k[0]=='Q' else []) if okq(q)]
        if wp and (op or any(q in BIJ for q in wp) or k in VRIJ):
            q=max(wp,key=lambda q:(q in BIJ,SI.get(q,0))); same=[u for u in op if lijkt(u,q)]
            y=jaren(k)[0] or (jaren(k)[1] or 1000)-50; z='B' if y>=700 or y>=480 and min(SI.get(k,0),SI.get(q,0))>=20 else 'C'; nota=''
            if op and not same:
                T['verbeterd']+=1; nota=f"opa noteerde {sch(OPA[op[0]]['n'])} als {naam}, Wikidata geeft {lab(q)}"; LOG.append((OPA[cel[0]]['cel'],lab(k),s,sch(OPA[op[0]]['n']),lab(q),SI.get(q,0),SC.get(op[0],['',0])[1]))
            else: T['bevestigd' if op else 'aangevuld']+=1
            for u in same: een(u,q)
            uit[s]=(q,z,nota,'WD')
        elif op:
            u=next((u for u in op if u in goed),op[0]); z,nota,src='D','',''
            if hd: z,src,nota=hd[0],hd[1],hd[2]
            for w in op:
                if w!=u and gelijk(u,w): een(w,node(u) if node(u)[0]=='Q' else u)
            uit[s]=(node(u),z,nota,src); T['enkel opa' if z=='D' else 'met de hand']+=1
    return uit
VRIJ=set()
# de lijnen die opa niet had: vanaf Leonora van Borselen, Louise Mesdagh en Adriana Luuck verder op Wikidata
WORTEL2={'O265':'Q110640850','O266':'Q110640859','M311':'Q110640828','N260':'Q110640880'}
KIDS=collections.defaultdict(set)
for i in list(F):
    for s in 'fm':
        for p in F[i][s]:
            if okq(p): KIDS[p].add(i)
AF={q:0 for q in BIJ}; r_=list(BIJ)
for q in r_:
    for c in KIDS[q]:
        if c not in AF: AF[c]=AF[q]+1; r_.append(c)
def yq(q,j):
    b,d=jaren(q); return b or (d-55 if d else j)
rij=[(q,1530) for q in WORTEL2.values()]
for q,j in rij:
    if q in VRIJ or q in BIJ: continue
    VRIJ.add(q)
    for s in 'fm':
        for p in F[q][s]:
            if okq(p) and (yq(p,j-32)>=1300 or AF.get(p,99)<=4): rij.append((p,yq(p,j-32)))
# de lijn naar Karel de Grote: Wolfert II van Borselen x Aleid van Henegouwen, Jan II van Avesnes, Margaretha van Vlaanderen, Boudewijn van Constantinopel
LIJN=['Q2377328','Q75491842','Q182028','Q983084']
q='Q467014'
while q not in BIJ:
    LIJN.append(q); q=next((p for p in F[q]['f']+F[q]['m'] if okq(p) and p in BIJ),None) or next(p for p in F[q]['f'] if okq(p))
VRIJ|=set(LIJN)
WT=['P276','P277','P279','P280','P282','P283']
WIJZIG=1
for c,x in ZELF: een(REGEL[c],x if x[0]=='Q' and len(x)>5 else REGEL[x])
while WIJZIG:
    WIJZIG=0; T.clear(); LOG.clear(); K.clear()
    OUD={}; start=[]
    for w in WT:
        u=str(uid(A[w])); o=ouders2('c'+u) if u not in goed else ouders2(M[u]); OUD[w]=o; start+=[v[0] for v in o.values() if v[0]]
    for w,q in WORTEL2.items(): OUD[w]=ouders2(q); start+=[v[0] for v in OUD[w].values() if v[0]]
    OU={}; gezien=set(start); rij=list(dict.fromkeys(start))
    for k in rij:
        maak(k); beter(k); OU[k]=ouders2(k)
        for v in OU[k].values():
            if v[0] and v[0] not in gezien: gezien.add(v[0]); rij.append(v[0])
    # dezelfde naam en hetzelfde geboortejaar: ook dat is één persoon
    pn=lambda k: re.sub(r"[^a-z]+",' ',K[k]['n'].lower()); zelf=collections.defaultdict(list)
    for k in OU:
        if k[0]=='c' and K[k]['b'] and node(k[1:])==k: zelf[K[k]['b']].append(k)
    for l in zelf.values():
        for i,x in enumerate(l):
            for y in l[i+1:]:
                if node(x[1:])==x and node(y[1:])==y and len(pn(x))>9 and SequenceMatcher(None,pn(x),pn(y)).ratio()>=.8: print('zelfde naam en jaar',K[x]['n'],'|',K[y]['n']); een(y[1:],x[1:])
    print('samengevoegd',WIJZIG,len(OU))
# kringen doorknippen
kleur={}
def dfs(st):
    stapel=[(st,iter([v[0] for v in OU[st].values() if v[0]]))]; kleur[st]=1
    while stapel:
        k,it=stapel[-1]
        for p in it:
            if kleur.get(p)==1:
                for s,v in OU[k].items():
                    if v[0]==p: print('kring',K[k]['n'],s,K[p]['n'],v[1]); OU[k][s]=(None,'','volgens opa zou dit een kring geven'); 
            elif p not in kleur: kleur[p]=1; stapel.append((p,iter([v[0] for v in OU[p].values() if v[0]]))); break
        else: kleur[k]=2; stapel.pop()
for k in list(dict.fromkeys(start)):
    if k not in kleur: dfs(k)
bereik=set(); r_=[v[0] for o in OUD.values() for v in o.values() if v[0]]
while r_:
    k=r_.pop()
    if k in bereik: continue
    bereik.add(k); r_+=[v[0] for v in OU[k].values() if v[0]]
# jaartallen die niet samen kunnen
TIJD=0
for k in bereik:
    for s,v in list(OU[k].items()):
        if not v[0]: continue
        a,p=K[k],K[v[0]]
        fout=a['b'] and (p['b'] and not 12<=a['b']-p['b']<=(85 if s=='f' else 60) or p['d'] and p['d']<a['b']-1)
        if fout and v[1]=='D' and not v[2]: OU[k][s]=(v[0],'D','de jaartallen bij opa passen niet samen',v[3]); TIJD+=1
        elif fout and v[1]!='D': OU[k][s]=(v[0],v[1],(v[2]+'. ' if v[2] else '')+'de jaartallen op Wikidata passen niet samen, dus minstens één ervan is een ruwe schatting',v[3]); TIJD+=1
if __name__=='__main__':
    json.dump(dict(K={k:K[k] for k in sorted(bereik)},OU={k:OU[k] for k in sorted(bereik)},OUD=OUD,LIJN=LIJN,TEL=dict(regels=len(OPA)-len(ERBIJ),verbeterd=T['verbeterd'],geschrapt=T['geschrapt'],man=T['man'],weg=len({node(u) for u in OPA}-bereik),nieuw=sum(1 for k in bereik if k in VRIJ or k[1:2]=='+'),wd=sum(1 for k in bereik if k[0]=='Q')),LOG=LOG),open('adelwd.json','w'),ensure_ascii=False)
    print(len(OPA),'bij opa;',len(bereik),'na samenvoegen en nakijken;',sum(1 for k in bereik if k[0]=='Q'),'op Wikidata;',sum(1 for k in bereik if k in VRIJ),'nieuw via Borselen'); print(T,'tijd',TIJD)
    print(collections.Counter(v[1] for k in bereik for v in OU[k].values() if v[0]))
    print([lab(x) for x in LIJN]); print('Karel','Q3044' in bereik,K.get('Q3044'))
    print(len(LOG)); 
    for x in LOG[:400]: print(*x,sep=' | ')
