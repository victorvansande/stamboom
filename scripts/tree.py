# herstelde boom: kolomregel (label >= AT -> 1 kolom naar links; AS -> verdwenen) + lokale rijverschuiving
from model import *
AS_,AT_=45,46
per={k:p for k,p in PP.items() if p.person}
def phys(p,a):
    L=ci(a)
    if L<AS_: return L
    if L==AS_: return None if p.ci>=AS_ else L
    return L-1
CAND={37:[0,11,12,13,1109,81],38:[0,1],39:[0,54,84,251],40:[0,1,2,14,59,80],41:[0,1,2],35:[0,1,14],36:[0,1,14,7],33:[0,-3],34:[0,4],44:[0,1],46:[0,30,43],47:[0,3,16,23,24,26],49:[0,2,3,651],50:[0,17,25,205,222,102],52:[0,646],53:[0,142,270],54:[0,84,290,295],55:[0,1,420],59:[0,20],60:[0,22],61:[0,3,26],62:[0,24]}
def sc(p,k):
    t=per.get(k)
    if t is None: return -0.6
    if p.b and t.b:
        g=t.b-p.b; return 1 if 17<=g<=50 else(0.1 if 13<=g<=70 else -0.8)
    return 0.05
links=[];lost=[];same=[]
bycol=defaultdict(list)
for p in per.values():
    for a,n in p.ptr:
        L=ci(a)
        if L in(p.ci,p.ci-1) or (p.ci==51 and L==50):
            if p.ci<AS_ and L==p.ci: same.append((p,a,n)); L2=p.ci-1  # tikfout: eigen kolom
            c=phys(p,a) if not(p.ci<AS_ and L==p.ci) else p.ci-1
            if c is None: lost.append((p,n)); continue
            bycol[p.ci].append((p,c,n))
shiftuse=Counter()
for c,L in bycol.items():
    L.sort(key=lambda x:x[0].r); cand=CAND.get(c,[0,1])
    for i,(p,tc,n) in enumerate(L):
        W=L[max(0,i-9):i+10]
        s=max(cand,key=lambda s:sum(sc(q,(tc2,m+s)) for q,tc2,m in W)+1.5*sc(p,(tc,n+s))+(0.3 if s==0 else 0))
        t=per.get((tc,n+s))
        links.append((p,t,s,n,tc)); shiftuse[(cl(c),s)]+=t is not None
