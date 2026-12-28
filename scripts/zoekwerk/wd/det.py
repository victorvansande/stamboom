# naam (nl/en/fr/de + aliassen), data en ouders van iedereen in de graaf
from sp import *
import json,sys
from concurrent.futures import ThreadPoolExecutor as T
Q=sorted(set(json.load(open('q1.json')))|{e[0] for e in json.load(open('kind.json'))}); B=[Q[i:i+500] for i in range(0,len(Q),500)]
q=lambda x:x.rsplit('/',1)[1]
def feit(b):
    v=' '.join('wd:'+x for x in b)
    return sparql('SELECT ?i ?p ?o WHERE { VALUES ?i {%s} VALUES (?pp ?p) {(wdt:P22 "f")(wdt:P25 "m")(wdt:P569 "b")(wdt:P570 "d")(wdt:P21 "s")} ?i ?pp ?o }'%v)
def naam(b):
    v=' '.join('wd:'+x for x in b)
    return sparql('SELECT ?i ?l (LANG(?l) AS ?t) WHERE { VALUES ?i {%s} { ?i rdfs:label ?l FILTER(LANG(?l) IN ("nl","en","fr","de")) } UNION { ?i skos:altLabel ?l FILTER(LANG(?l) IN ("nl","en","fr")) } }'%v)
f={'feit':feit,'naam':naam}[sys.argv[1]];R=[]
with T(2) as t:
    for r in t.map(f,B): R+=[{k:(q(v) if k=='i' or v.startswith('http') else v) for k,v in x.items()} for x in r]
json.dump(R,open(sys.argv[1]+'.json','w'),ensure_ascii=False); print(sys.argv[1],len(R))
