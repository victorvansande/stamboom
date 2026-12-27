# leest koppels.txt, controleert volledigheid en leeftijden
import sys; sys.path.insert(0,'.')
from data import *
fix={'G220':'Steyaert Martinus 1739-1781 (F214)','M244':'Johannes vandierendonck 1540-1583 (L246)'}
def cel(a):
    m=re.match(r'([A-Z]+)(\d+)$',a); return (ci(m[1]),int(m[2]))
def pers(a):
    if a in fix: return parse(cel(a)[1],re.match('[A-Z]+',a)[0],fix[a])
    return per.get(cel(a))
K=[]
for l in open('./kern/koppels.txt'):
    l=l.split('#')[0].strip()
    if l: f,m,_,k=l.split()[:4]; K.append((f,m,k))
if __name__=='__main__':
    nodes=set(x for t in K for x in t if x!='-')
    bad=[x for x in nodes if x[0]!='?' and not pers(x)]; print('koppels',len(K),'personen',len(nodes),'cel zonder persoon:',bad)
    ouders=set(x for t in K for x in t[:2]); wees=[k for f,m,k in K if k not in ouders and k!='A204']; print('kind dat nergens ouder is:',wees)
    P=[p for p in per.values() if p.ci<=16 and 96<=p.r<=345]; print('niet gebruikt:',[adr(p)+' '+p.raw[:32].strip() for p in P if adr(p) not in nodes])
    print('--- leeftijden')
    for f,m,k in K:
        c=pers(k) if k[0]!='?' else None
        if not c or not c.b: continue
        for o,mx,rol in((f,70,'vader'),(m,49,'moeder')):
            if o[0] in'-?': continue
            p=pers(o)
            if p and p.b and not 16<=c.b-p.b<=mx: print(f'{rol} {o} {p.raw.strip()[:40]} -> {k} {c.raw.strip()[:40]} : {c.b-p.b}')
            if p and p.d and p.d<c.b-(1 if rol=="vader" else 0): print(f'  {rol} {o} {p.raw.strip()[:40]} dood voor geboorte {k} {c.raw.strip()[:40]}')
