from sp import *
import json
from concurrent.futures import ThreadPoolExecutor as T
Q=sorted(set(json.load(open('q1.json')))|{e[0] for e in json.load(open('kind.json'))}); B=[Q[i:i+600] for i in range(0,len(Q),600)]
q=lambda x:x.rsplit('/',1)[1]
def f(b): return sparql('SELECT ?i ?n WHERE { VALUES ?i {%s} ?i wikibase:sitelinks ?n }'%' '.join('wd:'+x for x in b))
def g(b): return sparql('SELECT ?i ?a WHERE { VALUES ?i {%s} ?a schema:about ?i; schema:isPartOf ?w VALUES ?w {<https://nl.wikipedia.org/> <https://en.wikipedia.org/> <https://fr.wikipedia.org/>} }'%' '.join('wd:'+x for x in b))
R={};A={}
with T(3) as t:
    for r in t.map(f,B):
        for x in r: R[q(x['i'])]=int(x['n'])
    for r in t.map(g,B):
        for x in r: A.setdefault(q(x['i']),[]).append(x['a'])
json.dump(dict(n=R,a=A),open('site.json','w')); print(len(R),sum(1 for v in R.values() if v),len(A))
