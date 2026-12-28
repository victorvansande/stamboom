# schrijft heel.json: de hele boom (familie en adel), elke persoon één keer, met het kind waaraan hij hangt
import json,re
D=json.load(open('kern.json')); AW=json.load(open('adelwd.json')); AK,AO,AR=AW['K'],AW['OU'],AW['OUD']
P,R,G=D['P'],D['R'],D['GEN']; nr={G[i][0][1]:i for i in G}
N=[]; ix={}
def voeg(k,**w): ix[k]=len(N); N.append(dict(k=k,**w))
for n in sorted(nr):
    i=nr[n]; q=P[i]; r=(R.get(i) or [None])[0]
    voeg(i,nr=n,g=G[i][0][0],v=q['v'],n=q['n'],b=q.get('jb'),d=q.get('jd'),kind=ix[nr[n//2]] if n>1 else None,s='v' if n%2==0 else 'm',z=r['conf'] if r else '-',a=0,gb=q.get('g') or (q.get('ob') if q.get('jb') else ''),ov=q.get('o') or (q.get('od') if q.get('jd') else ''),pl=q.get('gp') or q.get('op') or '')
WORTEL=[w for w in AR if w in ix and not R.get(w)]
def ouders(k): return AR[k] if k in AR else AO[k]
def paar(o):
    """vader, moeder, zekerheid, nota en bronnen"""
    f,m=o.get('f') or [None,'',''],o.get('m') or [None,'','']; h=[x for x in (f,m) if x[0]]
    if not h: return None,None,'-','. '.join(x[2] for x in (f,m) if x[2]),[]
    # verschilt de zekerheid, dan komen er twee letters: eerst de vader, dan de moeder
    z=f[1]+m[1] if len(h)==2 and f[1]!=m[1] else h[0][1]; groot=lambda t:t[:1].upper()+t[1:]; no=[groot(x[2]) for x in (f,m) if x[2]]
    return f[0],m[0],z,'. '.join(dict.fromkeys(no)),list(dict.fromkeys(b for x in h if x[3] for b in x[3].split(',')))
for w in WORTEL:
    f,m,z,no,src=paar(ouders(w)); j=ix[w]; N[j].update(f=f,m=m,onota=no,osrc=src)
    if f or m: N[j]['z']=z
# elke persoon hangt aan het kind waarlangs de weg naar Roger het sterkst is
import heapq
PRIJS={'A':.2,'B':1,'C':4,'D':8,'-':8}; prijs={}
for j,x in enumerate(N): prijs[j]=0 if x['kind'] is None else prijs[x['kind']]+PRIJS[(z:=N[x['kind']]['z'])[-1 if x['s']=='m' else 0]]
hoop=[]; t=0
def duw(k,j,p):
    global t
    for s,v in ouders(k).items():
        if v[0] and v[0] not in ix: heapq.heappush(hoop,(p+(1.2-.8*min(1,AK[v[0]]['w']/20) if v[1]=='B' else PRIJS[v[1]]),N[j]['g'],t,v[0],j,'v' if s=='f' else 'm')); t+=1
# tikfouten en kleine letters in namen van de adel; hoe Roger het schreef, blijft er op de site bij staan
NET=[(r'\bdochte\b','dochter'),(r'\bWest falen\b','Westfalen'),(r'\bdee bourbourg\b','de Bourbourg'),(r'\ben teisterbant\b','en Teisterbant'),(r'\bvander (?=[A-Z])','Vander ')]
KLEIN=re.compile(r'\b(artois|losschaert|teisterbant|aldegonde|elichgau|friuli|winoch|saint|verica|clodius|apolinares|selifon|gilbert|ingelram|lothaire|hugues)\b')
def net(n):
    for a,b in NET: n=re.sub(a,b,n)
    return KLEIN.sub(lambda m:m[0].capitalize(),n)
for w in WORTEL: duw(w,ix[w],prijs[ix[w]])
while hoop:
    p0,_,_,x,j,s=heapq.heappop(hoop)
    if x in ix: continue
    p=AK[x]; f,m,z,no,src=paar(AO[x])
    voeg(x,nr=None,g=N[j]['g']+1,v='',n=net(p['n']),b=p['b'],d=p['d'],kind=j,s=s,z=z,a=1,gb=str(p['b'] or ''),ov=str(p['d'] or ''),pl='',cel=p['cel'][0] if p['cel'] else 'wd'+p['q'][1:],q=p['q'],wp=p.get('wp'),raw=p['raw'],f=f,m=m,onota='. '.join(t[:1].upper()+t[1:] for t in(p.get('nota'),no) if t),osrc=src); duw(x,ix[x],p0)
# geschat jaar
for x in N:
    k=N[x['kind']] if x['kind'] is not None else None
    x['j']=x['b'] or (x['d']-55 if x['d'] and not(k and k['j']-(x['d']-55)<16) else None) or (k['j']-30 if k else 1940)
    if k and k['j']-x['j']<14: x['j']=k['j']-25; x['e']=1
    x['e']=0 if x['b'] else 1
json.dump(dict(N=N,W=[ix[w] for w in WORTEL]),open('heel.json','w'),ensure_ascii=False)
if __name__=='__main__':
    from collections import Counter
    print(len(N),'waarvan adel',sum(x['a'] for x in N),'gen',max(x['g'] for x in N),'jaar',min(x['j'] for x in N),WORTEL,Counter(x['z'] for x in N if x['a']),Counter(x['z'] for x in N if not x['a']))
    c=Counter(x.get('cel') for x in N if x['a']); print([k for k,v in c.items() if v>1])
