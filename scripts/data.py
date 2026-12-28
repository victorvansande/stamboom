# verzamelt alles voor de werklijst
from tree import *
import unicodedata
def nn(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(ch for ch in s if ch.isalpha() or ch==' ')
    w=s.split(); return w[0] if w else ''
AL=dict(boudewijn='baldw',baudouin='baldw',balduin='baldw',hugues='hugo',hugo='hugo',hughes='hugo',hugh='hugo',willem='wilh',guillaume='wilh',wilhelm='wilh',hendrik='henri',heinrich='henri',henri='henri',karel='karl',charles='karl',karl='karl',lodewijk='lodew',louis='lodew',ludwig='lodew',theodoric='theod',thierry='theod',dirk='theod',diederik='theod',godfried='godfr',godefroid='godfr',godefroy='godfr',gottfried='godfr',jan='jan',jean='jan',joannes='jan',robrecht='robert',rudolf='rudol',raoul='rudol',arnulf='arnul',arnould='arnul',arnold='arnul',mathilde='mathi',mahaut='mathi',adelheid='adela',adelaide='adela',adele='adela',adela='adela')
def key(p):
    f=nn(p.name); return AL.get(f,f[:4])
adr=lambda p:cl(p.ci)+str(p.r)
Q=[p for p in per.values() if p.b and p.d and len(key(p))>=3]
idx=defaultdict(list)
for i,p in enumerate(Q): idx[(key(p),p.b//4)].append(i)
par_=list(range(len(Q)))
def fd(i):
    while par_[i]!=i: par_[i]=par_[par_[i]]; i=par_[i]
    return i
for (k,b),L in idx.items():
    M=L+idx.get((k,b+1),[])
    for i in L:
        for j in M:
            if i<j and abs(Q[i].b-Q[j].b)<=1 and abs(Q[i].d-Q[j].d)<=1: par_[fd(i)]=fd(j)
cc=Counter(fd(i) for i in range(len(Q))); dup={(p.ci,p.r):cc[fd(i)] for i,p in enumerate(Q)}
kind=defaultdict(list); vader=defaultdict(list); naarweg=defaultdict(list)
for p,t,s,n,tc in links:
    if t is None: continue
    g=(t.b-p.b) if p.b and t.b else None
    kind[(p.ci,p.r)].append((t,g,s)); vader[(t.ci,t.r)].append((p,g))
for p,n in lost: naarweg[(p.ci,p.r)].append(n)
def bestk(k):
    L=kind.get(k,[]); 
    return max(L,key=lambda x:(x[1] is not None and 15<=x[1]<=65, x[1] is None)) if L else None
def bestv(k):
    L=vader.get(k,[]); return max(L,key=lambda x:(x[1] is not None and 15<=x[1]<=65, x[1] is None))[0] if L else None
