import json,sys
net=json.load(open('../adelnet.json'));K=json.load(open('koppel.json'));M=K['M'];SC=K['SC'];o=json.load(open('oordeel.json'))
HL={};
for r in json.load(open('naam.json')):
    if r['i'] not in HL or r['t']=='nl': HL[r['i']]=r['l']
F={}
for r in json.load(open('feit.json')):
    F.setdefault(r['i'],{}).setdefault(r['p'],[]).append(r['o'])
Y=lambda i:'%s-%s'%tuple((F.get(i,{}).get(k,[''])[0] or '')[:4] for k in 'bd')
S=json.load(open('site.json'));wk=lambda i:(S.get('n') or {}).get(i,0) if 'n' in S else 0
soort=sys.argv[1];a,b=int(sys.argv[2]),int(sys.argv[3])
L=[k for k,v in o.items() if v==soort];L.sort(key=lambda k:net[k[:-1]]['g']);print(len(L))
for k in L[a:b]:
    u,s=k[:-1],k[-1];v=net[u];p=net[v[s]];i=M[u]
    print(v['cel'],v['n'][:34],v['b'],v['d'],'=',HL.get(i,'')[:30],Y(i),SC[u][0][0],round(SC[u][1],1),'|',s,p['n'][:36],p['b'],p['d'],p['cel'],('='+HL.get(M[v[s]],'')[:24]) if v[s] in M else '','| WD:',' / '.join(HL.get(q,q)[:34]+' '+Y(q)+' w%s'%wk(q) for q in F[i].get(s,[])[:2]))
