from nog import *
nr={G[i][0][1]:i for i in G}
L=[]
for n in sorted(nr):
    i=nr[n]; r=(R.get(i) or [None])[0]; p=P[i]
    f=P.get(r['f'],{}) if r else {}; m=P.get(r['m'],{}) if r else {}
    L.append((n,i,r['conf'] if r else '-',p,f,m,schat(i),r['nota'] if r else ''))
if __name__=='__main__':
    for n,i,c,p,f,m,j,no in L:
        if c in 'CD': print(c,n,i,p['v'][:22],p['n'],p.get('jb') or f'~{j}',(p.get('gp') or '')[:12],'|',f.get('v','')[:14],f.get('n'),f.get('jb') or '','x',m.get('v','')[:14],m.get('n'),m.get('jb') or '','|',no[:60])
    print('--- gaten vanaf 1610'); print('; '.join(f"{n} {i} {p['v'].split(' ')[0]} {p['n']} {j} {(plaats(i) or '')[:11]}" for n,i,c,p,f,m,j,no in L if c=='-' and (j or 0)>=1610))
