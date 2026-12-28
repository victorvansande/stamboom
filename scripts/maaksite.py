# maakt personen.js voor de site uit de nagekeken gegevens (kern.json, heel.json, zijtakken.json)
import json,sys,re,math
sys.setrecursionlimit(9000)
from heel import *
UW={uid(A[w]):ix[w] for w in WORTEL}
def zk(x): return UW.get(x,ix.get(str(x))) if x else None
OU={}
for i,x in enumerate(N):
    if x['kind'] is not None: OU.setdefault(x['kind'],[]).append(i)
def orde(roots,ch):
    pos={}; t=[0]
    def f(i):
        c=ch(i)
        if not c: pos[i]=t[0]; t[0]+=1
        else:
            for p in c: f(p)
            pos[i]=(pos[c[0]]+pos[c[-1]])/2
    for r in roots: f(r)
    return {i:round(y/max(1,t[0]-1),5) for i,y in pos.items()}
Y=orde([0],lambda i:[p for p in OU.get(i,[]) if not N[p]['a']]); ad=lambda i:[p for p in OU.get(i,[]) if N[p]['a']]
Y.update({k:v for k,v in orde([p for w in WORTEL for p in ad(ix[w])],ad).items()})
def R_(s):  # wie is 'opa' op de site: Roger
    for a,b in((r"\bopa's\b","Rogers"),(r'\b[Oo]pa (schreef|noteerde)\b','Roger noteerde'),(r'\bopa\b','Roger'),(r'\bOpa\b','Roger')): s=re.sub(a,b,s)
    return s[:1].upper()+s[1:] if s else ''
def ruw(s): return re.sub(r'\s+',' ',re.sub('-{2,}','',s or '')).strip()
def tak(n):
    if n==3: return -1
    while n<16: n*=2
    while n>=32: n//=2
    return n-16
UID={str(u):u for u in VB}; U=[]
for i,x in enumerate(N):
    if x['a']: o=ou(UID[x['k']]); f,m=(zk(o[0]),zk(o[1])) if o else (None,None); q={}; r=None
    else:
        r=(R.get(x['k']) or [None])[0]; q=P[x['k']]; f,m=(ix.get(r['f']),ix.get(r['m'])) if r else (None,None)
        if not r and x['k'] in WORTEL:
            o=ou(uid(A[x['k']])); f,m=(zk(o[0]),zk(o[1])) if o else (None,None)
    z='C' if x['nr']==759 else 'E' if (f is not None and N[f]['a']) else x['z']
    nota='. '.join(R_(s).rstrip('.') for s in (q.get('nota') or '',(r or {}).get('nota') or '') if s)
    # staat er een nota bij, dan klopte een datum uit het bestand niet: dan enkel de nagekeken datum tonen
    gb,ov=(q.get('g') or ('' if nota else x['gb'])),(q.get('o') or ('' if nota else x['ov']))
    U.append([x['nr'] or x['cel'],x['v'].split(' (')[0],x['n'],gb,q.get('gp') or '',ov,q.get('op') or '',x['j'],(x['d'] or 0) if ov or x['a'] else 0,-1 if f is None else f,-1 if m is None else m,z,8 if x['a'] else tak(x['nr']),x['s'],x['g'],-1 if x['kind'] is None else x['kind'],Y[i],q.get('src') or [],nota,ruw(q.get('ruw')) if not x['a'] else ''])
ids=[u[0] for u in U]; assert len(set(ids))==len(ids)
huw={}
for k,v in D['X'].items():
    a,b=k.split('+')
    if a in ix and b in ix: huw[f'{ix[a]}+{ix[b]}']=[v[0],v[1]]
gez={}
for g in json.load(open('zijtakken.json')):
    if g['kind'] in ix: gez[ix[g['kind']]]=[[k['v'],k['d'],k['pl'],1 if k['lijn'] else 0] for k in g['kinderen']]
G5=json.load(open('kaart/gcx/geonamescache/data/cities500.json')); C={}
for c in G5.values():
    if c['countrycode']=='BE' and 2.6<c['longitude']<3.8 and c['latitude']>50.7:
        for a in [c['name']]+c.get('alternatenames',[]): C.setdefault(a,(c['longitude'],c['latitude']))
C.update({'Lapscheure':(3.3528,51.2747),'Zande':(2.9233,51.1197),'Knokke':C.get('Knokke-Heist') or C.get('Knokke')})
land=json.load(open('kaart/land.json')); al={'Brugge Sint-Anna':'Brugge','Brugge OLV 1':'Brugge','Zandvoorde/Oostende':'Zandvoorde','Sint-Kruis of Ruddervoorde':'Sint-Kruis'}
PL={}; mis=set()
for p in {u[k] for u in U for k in(4,6)}|{h[1] for h in huw.values()}:
    if not p: continue
    n=al.get(p,p)
    if n in C: PL[p]=[n,round((C[n][0]-2.62)*1000,1),round((51.40-C[n][1])*land['k'],1)]
    else: mis.add(p)
print('zonder plaats op de kaart',mis)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('/home/user/stamboom/personen.js','w').write(f"// gemaakt met scripts/maaksite.py, niet met de hand aanpassen\nconst N={J(U)};\nconst BR={J(D['BR'])};\nconst HUW={J(huw)};\nconst GEZ={J(gez)};\nconst PL={J(PL)};\nconst LAND={J({k:land[k] for k in('be','nl','fr')})};\n")
from collections import Counter
print(len(U),len(huw),len(gez),Counter(u[12] for u in U))
