# nieuwe personen uit breed.json + hav.json: feiten, namen, en twee rondes ouders en kinderen erbij; voegt toe aan feit.json en naam.json
from sp import *
import json,sys
from concurrent.futures import ThreadPoolExecutor as T
q=lambda x:x.rsplit('/',1)[1]
def feit(b): return sparql('SELECT ?i ?p ?o WHERE { VALUES ?i {%s} VALUES (?pp ?p) {(wdt:P22 "f")(wdt:P25 "m")(wdt:P569 "b")(wdt:P570 "d")(wdt:P21 "s")} ?i ?pp ?o }'%' '.join('wd:'+x for x in b))
def naam(b): return sparql('SELECT ?i ?l (LANG(?l) AS ?t) WHERE { VALUES ?i {%s} { ?i rdfs:label ?l FILTER(LANG(?l) IN ("nl","en","fr","de")) } UNION { ?i skos:altLabel ?l FILTER(LANG(?l) IN ("nl","en","fr")) } }'%' '.join('wd:'+x for x in b))
def st(b): return sparql('SELECT ?i ?n WHERE { VALUES ?i {%s} ?i wikibase:sitelinks ?n }'%' '.join('wd:'+x for x in b))
def doe(f,S):
    S=sorted(S);R=[]
    with T(3) as t:
        for r in t.map(f,[S[i:i+500] for i in range(0,len(S),500)]): R+=[{k:(q(v) if v.startswith('http') else v) for k,v in x.items()} for x in r]
    return R
FE=json.load(open('feit.json'));NA=json.load(open('naam.json'));have={r['i'] for r in FE}|{r['i'] for r in NA}
B=json.load(open('breed.json'));nw={x for v in B.values() if v for x in v}|set(json.load(open('hav.json')))
nw-=have;print('nieuw',len(nw),flush=True);alle=set()
for ronde in range(6):
    if not nw: break
    f=doe(feit,nw);FE+=f;have|=nw;alle|=nw
    nw={r['o'] for r in f if r['p'] in 'fm' and r['o'].startswith('Q')}-have
    print('ronde',ronde,len(nw),flush=True)
NA+=doe(naam,alle);SI=json.load(open('site.json'))
for r in doe(st,alle): SI['n'][r['i']]=int(r['n'])
json.dump(FE,open('feit.json','w'));json.dump(NA,open('naam.json','w'),ensure_ascii=False);json.dump(SI,open('site.json','w'));print('totaal',len(have))
