# knoopt opa's middeleeuwse deel (vanaf Joanna van Haveskercke) aan elkaar tot unieke personen met ouders
import json,sys
from data import *
D=json.load(open('kern.json'))
K=lambda p:(p.ci,p.r)
iq={K(p):i for i,p in enumerate(Q)}
def uid(p):
    i=iq.get(K(p)); return ('q',fd(i)) if i is not None else ('c',)+K(p)
col=defaultdict(list)
for p in per.values(): col[p.ci].append(p)
for c in col: col[c].sort(key=lambda p:p.r)
pos={K(p):i for c in col for i,p in enumerate(col[c])}
def moeder(p):
    L=col[p.ci]; i=pos[K(p)]
    if i+1<len(L):
        q=L[i+1]
        if q.r-p.r<=6 and not q.ptr: return q
    return None
OU=defaultdict(Counter); VB={}
def oké(k,o,mx): return not(k.b and o.b) or 13<=k.b-o.b<=mx
for p in per.values():
    t=bestk(K(p))
    if not t: continue
    t=t[0]; m=moeder(p)
    if not oké(t,p,80): continue
    if m and not oké(t,m,60): m=None
    OU[uid(t)][(uid(p),uid(m) if m else None)]+=1
    for x in (p,t,m):
        if x is not None: VB.setdefault(uid(x),x)
def ouders(u):
    if u not in OU: return None
    # vaakst genoemde vader, met de vaakst genoemde moeder
    f=Counter()
    for (a,b),n in OU[u].items(): f[a]+=n
    a=f.most_common(1)[0][0]; b=Counter({y:n for (x,y),n in OU[u].items() if x==a and y})
    return a,(b.most_common(1)[0][0] if b else None)
def boom(start):
    seen={start:0}; rij=[start]; O={}
    for u in rij:
        o=ouders(u)
        if not o: continue
        O[u]=o
        for x in o:
            if x and x not in seen: seen[x]=seen[u]+1; rij.append(x)
    return seen,O
if __name__=='__main__':
    for i,p in D['P'].items():
        if 'averskerck' in p['n'].lower() or 'aveskerc' in p['n'].lower(): print(i,p['cel'],p['v'],p['n'],p.get('jb'),p['ruw'],D['GEN'].get(i),D['R'].get(i))
    for p in per.values():
        if re.search('ha+v[ei]r?s?kerc|haveskerk',p.raw,re.I) and p.ci<30:
            s,o=boom(uid(p)); print(adr(p),p.raw[:60],p.b,p.d,len(s),max(s.values()))
