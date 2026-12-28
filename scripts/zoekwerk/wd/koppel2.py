# koppelt de adel van opa aan Wikidata: eerst zekere zaden, dan langs de ouders en kinderen verder
import json,re,unicodedata,collections
from difflib import SequenceMatcher as SM
from functools import lru_cache
net=json.load(open('../adelnet.json'))
def pl(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
STOP=set('van de der den du des d l la le les of the von zu di da del i ii iii iv v vi vii viii ix x xi xii en et and ad n nn thy chateau zie vader voorouder x y comte count graaf graf duke koning king roi reine queen countess comtesse gravin hertog duc saint st sint to in rey con met dit ou heer sire seigneur lord dame lady'.split())
LEEG=set('n nn x y uit monsieur ne wife daughter unknown inconnue inconnu onbekend anonymous comte count graaf'.split())
def tok(s): return [t for t in re.split(r"[^a-z]+",pl(s)) if t]
# Wikidata
L=collections.defaultdict(set);HL={}
for r in json.load(open('naam.json')):
    L[r['i']].add(r['l'])
    if r['i'] not in HL or r['t']=='nl' : HL[r['i']]=r['l']
F=collections.defaultdict(lambda:collections.defaultdict(set))
for r in json.load(open('feit.json')): 
    if r['o'] and not r['o'].startswith('t'): F[r['i']][r['p']].add(r['o'])
def jr(s):
    o=[]
    for x in s:
        m=re.match(r'(-?)(\d{4})-',x)
        if m: o.append(int(m[1]+m[2]))
    return o
W={}
KW=collections.defaultdict(set)
LAAT=lambda i:(jr(F[i]['b']) or jr(F[i]['d']) or [0])[0]>1660
for i in set(L)|set(F):
    if LAAT(i): continue
    W[i]=dict(l=L[i],b=jr(F[i]['b']),d=jr(F[i]['d']),f=F[i]['f'],m=F[i]['m'],s={'Q6581097':'v','Q6581072':'m'}.get(next(iter(F[i]['s']),'') ,'?'),g={t[0] for t in map(tok,L[i]) if t},t={x for l in L[i] for x in tok(l)[1:] if x not in STOP})
    for o in F[i]['f']|F[i]['m']: KW[o].add(i)
# voornamen die op dezelfde persoon slaan (Baudouin, Boudewijn, Baldwin)
sam=collections.Counter();enk=collections.Counter()
for w in W.values():
    g=sorted(w['g'])
    for a in g:
        enk[a]+=1
        for b in g:
            if a<b: sam[a,b]+=1
SYN=collections.defaultdict(set)
sam2=collections.Counter();enk2=collections.Counter()
for w in W.values():
    g=sorted(w['t'])[:14]
    for a in g:
        enk2[a]+=1
        for b in g:
            if a<b: sam2[a,b]+=1
PSYN=collections.defaultdict(set)
for (a,b),n in sam2.items():
    if n>=3 and n/max(enk2[a],enk2[b])>=.3: PSYN[a].add(b);PSYN[b].add(a)
for (a,b),n in sam.items():
    if n>=3 and n/min(enk[a],enk[b])>=.18 and a not in LEEG and b not in LEEG: SYN[a].add(b);SYN[b].add(a)
@lru_cache(None)
def gn(a,b):
    if a==b: return 1.
    r=SM(None,a,b).ratio()
    if r>=.82: return .92
    if b in SYN[a]: return .9
    return .75 if r>=.72 and a[0]==b[0] else 0.
def voorn(v):
    t=tok(v['n']); return next((x for x in t if x not in STOP and x not in LEEG),'') if t else ''
sexe={}
for u,v in net.items():
    if v['f']: sexe[v['f']]='v'
    if v['m']: sexe[v['m']]='m'
@lru_cache(None)
def ns(u,i):
    v=net[u];w=W[i];a=voorn(v)
    if not a: return 0,0
    g=max((gn(a,b) for b in w['g']),default=0)
    t=[x for x in tok(v['n'])[1:] if x not in STOP and x!=a]
    p=max((1. if x in w['t'] else .9 if PSYN[x]&w['t'] else .8 if any(SM(None,x,y).ratio()>=.8 for y in w['t'] if y[0]==x[0]) else 0 for x in t),default=0) if t else 0
    return g,p
def dt(u,i):
    # verschil in jaren; None = niet te vergelijken
    v=net[u];w=W[i];o=[]
    for k in 'bd':
        if v[k] and v[k]>300 or (v[k] and v[k]>0 and w[k] and min(w[k])<330):
            if w[k]: o.append(min(max(0,abs(v[k]-y)-(60 if y%100==0 else 0)) for y in w[k]))
    return o
def score(u,i):
    if sexe.get(u) and W[i]['s']!='?' and sexe[u]!=W[i]['s']: return -9
    g,p=ns(u,i);o=dt(u,i)
    if not o: j=0
    else: j=sum(1.2 if x<=2 else .8 if x<=6 else .3 if x<=15 else -.2 if x<=30 else -1.5 for x in o)
    return 2*g+p+j-(2 if g==0 else 0)
if __name__=='__main__':
    idx=collections.defaultdict(set)
    for i,w in W.items():
        for g in w['g']: idx[g].add(i)
    PER=collections.defaultdict(set)
    for g in idx: PER[g[0]].add(g)
    alle=list(idx);M={};SC={}
    cand={}
    for u,v in net.items():
        a=voorn(v)
        if not a: continue
        C=set()
        for g in PER[a[0]]|SYN[a]:
            if gn(a,g)>0: C|=idx[g]
        r=sorted(((score(u,i),i) for i in C),reverse=True)[:6]; cand[u]=r
        if r and r[0][0]>=4.9 and ns(u,r[0][1])[1]>=.8 and (len(r)<2 or r[0][0]-r[1][0]>=.9) and len(dt(u,r[0][1]))==2: M[u]=r[0][1];SC[u]=('zaad',r[0][0])
    print('zaden',len(M))
    KN=collections.defaultdict(list)
    for u,v in net.items():
        for k in 'fm':
            if v[k]: KN[v[k]].append(u)
    # langs de boom verder
    for ronde in range(60):
        nieuw={}
        for u,i in list(M.items()):
            v=net[u]
            for k in 'fm':
                o=v[k]
                if o and o not in M:
                    for j in W[i][k]:
                        if j in W:
                            s=score(o,j)
                            if s>=1.25 or ns(o,j)[0]>=.9 and s>=.2 or (not voorn(net[o]) and s>=-2): 
                                if s>nieuw.get(o,(0,-9))[1]: nieuw[o]=(j,s,'ouder')
            for c in KN[u]:
                if c not in M:
                    for j in KW[i]:
                        s=score(c,j)
                        if (s>=2.1 or ns(c,j)[0]>=.9 and s>=1.7) and s>nieuw.get(c,(0,-9))[1]: nieuw[c]=(j,s,'kind')
        if not nieuw: break
        for u,(j,s,h) in nieuw.items(): M[u]=j;SC[u]=(h,s)
    print('na groei',len(M),'ronden',ronde)
    # losse kandidaten met een sterke score die nog niet gekoppeld zijn
    n0=len(M)
    for u,r in cand.items():
        if u not in M and r and r[0][0]>=3.9 and ns(u,r[0][1])[1]>=.8 and (len(r)<2 or r[0][0]-r[1][0]>=.7): M[u]=r[0][1];SC[u]=('los',r[0][0])
    print('los erbij',len(M)-n0)
    json.dump(dict(M=M,SC=SC,cand={u:r for u,r in cand.items()}),open('koppel.json','w'))
    # oordeel per ouderrelatie
    T=collections.Counter();uit={}
    for u,v in net.items():
        for k in 'fm':
            o=v[k]
            if not o: continue
            if u in M:
                i=M[u];wo=W[i][k]
                if o in M and M[o] in wo: r='zelfde'
                elif not wo: r='wd zonder'
                elif o in M: r='anders'
                else:
                    r='anders?' 
            else: r='kind onbekend'
            T[r]+=1;uit[u+k]=r
    print(T); json.dump(uit,open('oordeel.json','w'))
