# maakt personen.js voor de site uit de nagekeken gegevens
import json,sys
sys.setrecursionlimit(9000)
from heel import *
UW={uid(A[w]):ix[w] for w in WORTEL}
def zk(x): return UW.get(x,ix.get(str(x))) if x else None
OU={}
for i,x in enumerate(N):
    if x['kind'] is not None: OU.setdefault(x['kind'],[]).append(i)
def orde(roots,ch):
    pos={}; t=[0]
    def f(i):
        c=ch(i)
        if not c: pos[i]=t[0]; t[0]+=1
        else:
            for p in c: f(p)
            pos[i]=(pos[c[0]]+pos[c[-1]])/2
    for r in roots: f(r)
    return {i:round(y/max(1,t[0]-1),5) for i,y in pos.items()}
Y=orde([0],lambda i:[p for p in OU.get(i,[]) if not N[p]['a']]); ad=lambda i:[p for p in OU.get(i,[]) if N[p]['a']]
Y.update({k:v for k,v in orde([p for w in WORTEL for p in ad(ix[w])],ad).items()})
UID={str(u):u for u in VB}; U=[]
for i,x in enumerate(N):
    if x['a']: o=ou(UID[x['k']]); f,m=(zk(o[0]),zk(o[1])) if o else (None,None); q={}
    else:
        r=(R.get(x['k']) or [None])[0]; q=P[x['k']]; f,m=(ix.get(r['f']),ix.get(r['m'])) if r else (None,None)
        if not r and x['k'] in WORTEL:
            o=ou(uid(A[x['k']])); f,m=(zk(o[0]),zk(o[1])) if o else (None,None)
    z='C' if x['nr']==759 else 'E' if (f is not None and N[f]['a']) else x['z']
    U.append([x['nr'] or x['cel'],x['v'].split(' (')[0],x['n'],q.get('g') or x['gb'],q.get('gp') or '',q.get('o') or x['ov'],q.get('op') or '',x['j'],x['d'] or 0,-1 if f is None else f,-1 if m is None else m,z,x['a'],x['s'],x['g'],-1 if x['kind'] is None else x['kind'],Y[i],q.get('src') or []])
ids=[u[0] for u in U]; assert len(set(ids))==len(ids)
open('/home/user/stamboom/personen.js','w').write('const N='+json.dumps(U,ensure_ascii=False,separators=(',',':'))+';\nconst BR='+json.dumps(D['BR'],ensure_ascii=False,separators=(',',':'))+';\n')
print(len(U),[u for u in U if u[0] in(16,35,128,759)], [u[0] for u in U if u[2]=='Charlemagne'])
