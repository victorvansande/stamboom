# de adellijke tak als los netwerk: u, naam, b, d, vader, moeder, diepte
import json
from adel3 import *
W=['P276','P277','P279','P280','P282','P283']
S,O=groei([uid(A[w]) for w in W])
net={}
for u,(dp,_) in S.items():
    p=VB.get(u); o=O.get(u) or (None,None)
    net[str(u)]=dict(n=p.name if p else '',raw=(p.raw if p else '')[:200],b=p.b if p else None,d=p.d if p else None,f=str(o[0]) if o[0] else None,m=str(o[1]) if o[1] else None,g=dp,cel=adr(p) if p else '')
json.dump(net,open('adelnet.json','w'),ensure_ascii=False)
print(len(net),sum(1 for v in net.values() if v['f'] or v['m']),sum(1 for v in net.values() if v['b'] or v['d']))
