from adel import *
A={adr(p):p for p in per.values()}
HAND={}
for l in open('kern/adelpaar.txt'):
    if l[0]=='#': continue
    k,f,m=l.split(); 
    for x in (k,f,m):
        if x!='-' and x not in A: print('geen cel',x)
    HAND[uid(A[k])]=(uid(A[f]),uid(A[m]) if m!='-' else None)
    for x in (k,f,m):
        if x!='-': VB.setdefault(uid(A[x]),A[x])
def ou(u): return HAND.get(u) or ouders(u)
def groei(starts):
    seen={u:(0,None) for u in starts}; rij=list(starts); O={}
    for u in rij:
        o=ou(u)
        if not o: continue
        O[u]=o
        for x in o:
            if x and x not in seen: seen[x]=(seen[u][0]+1,u); rij.append(x)
    return seen,O
if __name__=='__main__':
    st=[uid(A[x]) for x in ('P276','P277','P279','P280','P282','P283')]
    for s in ('P276','P277','P279','P280','P282','P283'): S,O=groei([uid(A[s])]); print(s,A[s].raw[:40],len(S),max(v[0] for v in S.values()))
    S,O=groei(st); print('samen',len(S),'diepte',max(v[0] for v in S.values()),'unieke personen totaal',len({uid(p) for p in per.values() if p.ci>=17}))
    c=Counter(v[0] for v in S.values()); print(sorted(c.items()))
    # leeftijdscontrole
    bad=n=0
    for u,(f,m) in O.items():
        for x in (f,m):
            if x and VB[u].b and VB[x].b: n+=1; bad+=not 13<=VB[u].b-VB[x].b<=80
    print('jaren vergelijkbaar',n,'onmogelijk',bad)
    z=sorted(S,key=lambda u:-S[u][0])[:12]; print([(VB[u].name[:28],VB[u].b,S[u][0]) for u in z if u in VB])
    for w in ('karel de gro','charlemagne','lodewijk de vro','boudewijn i','clovis','judith'):
        print(w,[(VB[u].name[:30],VB[u].b,VB[u].d,S[u][0]) for u in S if u in VB and w in VB[u].name.lower()][:4])
