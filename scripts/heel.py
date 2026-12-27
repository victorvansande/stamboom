# schrijft heel.json: de hele boom (familie + adel), elke persoon één keer, met het kind waaraan hij hangt
import json
from adel3 import *
P,R,G=D['P'],D['R'],D['GEN']; nr={G[i][0][1]:i for i in G}
N=[]; ix={}
def voeg(k,**w): ix[k]=len(N); N.append(dict(k=k,**w))
for n in sorted(nr):
    i=nr[n]; q=P[i]; r=(R.get(i) or [None])[0]
    voeg(i,nr=n,g=G[i][0][0],v=q['v'],n=q['n'],b=q.get('jb'),d=q.get('jd'),kind=ix[nr[n//2]] if n>1 else None,s='v' if n%2==0 else 'm',z=r['conf'] if r else '-',a=0,gb=q.get('g') or q.get('ob') or '',ov=q.get('o') or q.get('od') or '',pl=q.get('gp') or q.get('op') or '')
def schoon(p):
    s=re.sub(r'\s+',' ',p.name).strip(' -.,'); s=re.sub(r'\b(ZIE|zie|oke|x)\b.*$','',s).strip(' -.,'); return s[:1].upper()+s[1:]
WORTEL=[x for x in ('P276','P277','P279','P280','P282','P283') if x in ix]
rij=[(uid(A[w]),ix[w]) for w in WORTEL]; gezien={u for u,_ in rij}
for u,j in rij:
    o=ou(u)
    if not o: continue
    for x,s in zip(o,'vm'):
        if not x or x in gezien: continue
        gezien.add(x); p=VB[x]
        voeg(str(x),nr=None,g=N[j]['g']+1,v='',n=schoon(p),b=p.b,d=p.d,kind=j,s=s,z='E',a=1,gb=str(p.b or ''),ov=str(p.d or ''),pl='',cel=adr(p)); rij.append((x,ix[str(x)]))
# geschat jaar
for x in N:
    k=N[x['kind']] if x['kind'] is not None else None
    x['j']=x['b'] or (x['d']-55 if x['d'] and not(k and k['j']-(x['d']-55)<16) else None) or (k['j']-30 if k else 1920)
    if k and k['j']-x['j']<14: x['j']=k['j']-25; x['e']=1
    x['e']=0 if x['b'] else 1
json.dump(dict(N=N,W=[ix[w] for w in WORTEL]),open('heel.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(N),sum(x['a'] for x in N),'gen',max(x['g'] for x in N),'jaar',min(x['j'] for x in N)); print(WORTEL)
    for w in ('charlem','clovis','karel de','boudewijn','lodewijk de vr','marcomi','willem'): print([(x['n'][:34],x['b'],x['d'],x['g']) for x in N if x['a'] and w in x['n'].lower()][:7])
