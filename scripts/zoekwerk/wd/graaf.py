from sp import *
import json,os
Q=set()
def q(x): return x.rsplit('/',1)[1]
for s in 'Q7742 Q34417 Q38370 Q71384 Q130221 Q157073 Q229279 Q252724 Q466252'.split():
    r=sparql('SELECT DISTINCT ?a WHERE { wd:%s (wdt:P22|wdt:P25)* ?a }'%s); n=len(Q); Q|={q(x['a']) for x in r}; print(s,len(r),len(Q)-n,flush=True); time.sleep(1)
json.dump(sorted(Q),open('q1.json','w'))
