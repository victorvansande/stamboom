# verzamelt alles voor de werklijst
from tree import *
exec(open('a6.py').read().split("per=[p for p in PP")[0].split("from model import *")[1])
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
