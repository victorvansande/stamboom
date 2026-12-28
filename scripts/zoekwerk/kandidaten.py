exec(open('gaten.py').read())
idx()
import subprocess
PLT=json.load(open('pl.json'))
pk={}
for v in PLT.values(): pk[nz(v[0])]=(v[1],v[2])
assert len(pk)>20
def pp(s):
    s=re.sub(r'\d+','',s or '').split('/')[0].split(' of ')[0].split('(')[0]; return pk.get(nz(s))
kids={}
for k,L in R.items():
    for o in(L[0]['f'],L[0]['m']): kids.setdefault(o,[]).append(k)
def plz(i):
    out=[]
    for x in [i]+kids.get(i,[]):
        for f in('gp','op'):
            q=pp(P[x].get(f)); 
            if q: out.append(q)
    return out
def akteplaats(r): return next((v for k,v in r.items() if re.search('plaats|emeente|arochie',k) and v),'')
doel=sys.stdin.read() if False else '-'
rest=[]
for i in sorted(G,key=lambda i:G[i][0][1]):
    p=P[i]; r0=(R.get(i) or [None])[0]; c=r0['conf'] if r0 else '-'
    if c!='-' : continue
    ks=kids.get(i,[]); jk=[P[k]['jb'] for k in ks if P[k].get('jb')]
    jb=p.get('jb'); 
    if jb: lo,hi=(jb-1,jb+1) if not str(p.get('g','')).startswith('±') else (jb-6,jb+6)
    elif jk: lo,hi=min(jk)-46,min(jk)-17
    else: continue
    if hi<1600 or lo>1800: continue
    L=plz(i); K=[]
    for k,r,(ego,va,mo,pa) in kand(EG,p['n'].split(' (')[0]):
        if k not in('PRD','BSG'): continue
        y=jr(r)
        if not y or not lo<=y<=hi or is_(p,r.get(ego))<.8: continue
        pl=akteplaats(r); q=pp(pl)
        d=min((math.hypot(q[0]-a,q[1]-b)/14.3 for a,b in L),default=99) if q else 13
        K.append((round(d,1),toon(k,r)[:170]))
    K.sort()
    n=[x for x in K if x[0]<=15]
    h=f"## {G[i][0][1]} {i} {p['v']} {p['n']} {p.get('g')}/{jb}-{p.get('jd')} zoek {lo}-{hi} kind {[P[k]['v']+' '+P[k]['n']+' '+str(P[k].get('g') or P[k].get('jb'))+' '+(P[k].get('gp') or '') for k in ks][:2]}"
    if n and len(n)<=10:
        print('\n'+h+f' ({len(K)} in totaal)'); [print('  ',*x) for x in n]
    elif not K: rest.append(p['n'].split(' (')[0])
    else: print('\n'+h+f' ({len(K)} in totaal, {len(n)} dichtbij)')
from collections import Counter
print('\nNOG NIETS:',Counter(rest).most_common())
