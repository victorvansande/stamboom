# kinderen (broers en zussen van voorouders) van wie voor 1500 leefde
from sp import *
import json
from concurrent.futures import ThreadPoolExecutor as T
Q=json.load(open('q1.json')); B=[Q[i:i+350] for i in range(0,len(Q),350)]
def f(b): return sparql('SELECT DISTINCT ?i ?p ?a WHERE { VALUES ?a {%s} { ?i wdt:P22 ?a BIND("v" AS ?p)} UNION { ?i wdt:P25 ?a BIND("m" AS ?p)} }'%' '.join('wd:'+x for x in b))
R=[]
with T(3) as t:
    for r in t.map(f,B): R+=r
q=lambda x:x.rsplit('/',1)[1]
E_=[(q(r['i']),r['p'],q(r['a'])) for r in R]
json.dump(E_,open('kind.json','w')); print(len(E_),len({e[0] for e in E_}),len({e[0] for e in E_}|set(Q)))
