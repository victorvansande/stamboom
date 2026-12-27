# broers en zussen: alle kinderen die de akten-index bij een ouderpaar uit de boom noemt
import json,sys,re
sys.argv=['rabmatch.py']; sys.path[:0]=['.','web']
import rabmatch as M
from collections import OrderedDict
P,R,G=M.P,M.R,M.G; M.idx()
paren=OrderedDict()
for i in sorted(G,key=lambda i:G[i][0][1]):
    r=(R.get(i) or [None])[0]
    if r and r['f'] in P and r['m'] in P and r['conf'] in 'AB' and G[i][0][0]<=11: paren.setdefault((r['f'],r['m']),i)
uit=[]
for (f,m),i in paren.items():
    F,Mo=P[f],P[m]; L=[]
    if len(Mo['n'])<3 or 'onbekend' in F['n']+Mo['n']: continue
    lo=max([x for x in(F.get('jb'),Mo.get('jb')) if x] or [0])+15; hi=min([x for x in(F.get('jb'),Mo.get('jb')) if x] or [3000])+75
    for k,r,(ego,va,mo,pa) in M.kand(M.VA,F['n'].split(' (')[0]):
        if k not in('BSG','PRD'): continue
        if M.is_(F,r.get(va))<.8 or M.is_(Mo,r.get(mo))<.8 or min(M.is_(F,r.get(va)),M.is_(Mo,r.get(mo)))<.8: continue
        y=M.jr(r)
        if not y or not lo<=y<=hi: continue
        a,v=M.naam(r.get(ego)); d=next((r[x] for x in('Geboortedatum','Doopdatum','Aktedatum','Datum') if re.match(r'\d\d/\d\d/\d{4}',r.get(x,''))),str(y))
        pl=next((r[x] for x in r if x and ('gemeente' in x.lower() or 'plaats' in x.lower() or 'parochie' in x.lower()) and r[x]),'')
        L.append(dict(v=v,d=d.replace('/','-'),j=y,pl=re.sub(r'\s*\d{6,}','',pl),nr=next((r[x] for x in r if x.startswith('Akte') and 'datum' not in x and r[x]),''),soort='geboorteakte' if k=='BSG' else 'doop'))
    seen=[];
    for x in sorted(L,key=lambda x:(x['d'][-4:],x['d'][3:5],x['d'][:2],x['soort'])):
        if any(abs(z['j']-x['j'])<=1 and M.vn(z['v'])&M.vn(x['v']) and z['d'][3:]==x['d'][3:] for z in seen): continue
        seen.append(x)
    if len(seen)>=1:
        for x in seen: x['lijn']=bool(M.vn(P[i]['v'])&M.vn(x['v']) and P[i].get('jb') and abs(P[i]['jb']-x['j'])<=1)
        uit.append(dict(kind=i,nr=G[i][0][1],f=f,m=m,kinderen=seen))
json.dump(uit,open('zijtakken.json','w'),ensure_ascii=False,indent=0)
if __name__=='__main__':
    print(len(uit),'gezinnen',sum(len(u['kinderen']) for u in uit),'kinderen')
    for u in uit[:40]: print(u['nr'],P[u['f']]['v'],P[u['f']]['n'],'x',P[u['m']]['v'],P[u['m']]['n'],':',', '.join(('*' if x['lijn'] else '')+x['v']+' '+x['d']+(' '+x['pl'] if x['pl'] else '')+(' akte '+x['nr'] if x['nr'] else '') for x in u['kinderen']))
