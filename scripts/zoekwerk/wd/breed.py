# zoekt in Wikidata op de familienamen van wie nog niet gekoppeld is; mensen van voor 1650 of met een onbekend jaar
import json,re,collections,time
from concurrent.futures import ThreadPoolExecutor as T
from sp import *
net=json.load(open('../adelnet.json'));M=json.load(open('koppel.json'))['M'];c=collections.Counter()
for u in net:
    if u in M: continue
    for t in set(re.findall(r"[A-Za-zÀ-ÿ'-]{4,}",net[u]['n'])[1:]): c[re.sub(r"^[ldLD]'",'',t.lower())]+=1
NIET=set('saint sainte vader moeder louis hugues omer pont vander grote chateau chauve west martel helle zelfde onbekend dochter zoon voor berenger francs saksen franken france duitsland boudins winoch venant belle tours sens reims parijs keulen cologne'.split())
W=[w for w,n in c.items() if len(w)>3 and w not in NIET and (n>=2 or len(w)>=6)]
print(len(W),flush=True)
def f(w):
    q='SELECT DISTINCT ?i WHERE { SERVICE wikibase:mwapi { bd:serviceParam wikibase:api "Search"; wikibase:endpoint "www.wikidata.org"; mwapi:srsearch "%s haswbstatement:P31=Q5 haswbstatement:P22"; mwapi:srlimit "50". ?i wikibase:apiOutputItem mwapi:title. } OPTIONAL{?i wdt:P569 ?b} FILTER(!BOUND(?b) || YEAR(?b)<1600) } LIMIT 400'%w
    try: return w,[x['i'].rsplit('/',1)[1] for x in sparql(q,tries=3,t=40)]
    except SystemExit: return w,None
U={};t0=time.time()
with T(3) as p:
    for k,(w,r) in enumerate(p.map(f,W)):
        U[w]=r
        if k%50==0: print(k,round(time.time()-t0),len({x for v in U.values() if v for x in v}),flush=True); json.dump(U,open('breed.json','w'))
json.dump(U,open('breed.json','w'));print('klaar',len({x for v in U.values() if v for x in v}),[w for w,v in U.items() if v is None][:20])
