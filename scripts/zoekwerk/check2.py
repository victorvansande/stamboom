import json,re,html,glob,pickle
from gelijk import lijkt
D=json.load(open('kern.json')); P,R,G=D['P'],D['R'],D['GEN']
PUB={'CD':'stamboom-cuenen-duelen','VG':'stamboom-vergote','BC':'genealogie-beernaert-corneillie','DB':'genealogie-deboysere','VO':'stamboom-vanoplynes','GS':'stamboom-govaert-sanders','JV':'stamboom-janssens-vloemans','DD':'stamboom-daniel-develter','AD':'stamboom-van-anna-deckmyn','NA':'genealogie-naessens','VT':'stamboom-verstraete','CB':'stamboom-cammaert-buijsse','VD':'stamboom-vanduynslager','DP':'stamboom-de-prest'}
# paginanaam -> gelinkte namen
L={}
for k,p in PUB.items():
    for f in glob.glob(f'web/go/c/{p}_I*.html'):
        s=open(f,encoding='utf8',errors='replace').read(); m=re.search(r'<title>(.*?)[(»<]',s,re.S); n=html.unescape(m[1]).strip() if m else ''
        lk=[html.unescape(re.sub(r'<[^>]+>','',x)).strip() for x in re.findall(r'<a [^>]*href="[^"]*I\d+\.php[^"]*"[^>]*>(.*?)</a>',s,re.S)]
        L.setdefault(k,[]).append((n,lk))
GZ=pickle.load(open('gezin.pkl','rb')); PG=[]
for k,g in GZ.items():
    e=g['L'] if isinstance(g,dict) else []
    par=[x for x in e if x['rol'].startswith(('Echtgeno','Partner'))]; kin=[x for x in e if 'ind' in x['rol']]
    PG.append(('LA' if k[0]=='l' else 'PA',k,par,kin))
nm=lambda i:(P[i]['v']+' '+P[i]['n']) if i in P else ''
def same(i,x):
    x=re.sub(r'Partner: ','',re.sub(r"\(.*?\)|'",'',x or ''))
    return lijkt(P[i]['v'].split('(')[0]+' '+P[i]['n'].split('(')[0],x)>=.62 or lijkt(P[i]['ruw'] or nm(i),x)>=.75
twijfel=[]; goed=0; an=0
for k,LL in R.items():
    if k not in G: continue
    r=LL[0]
    if r['conf']!='B': continue
    ou=[x for x in(r['f'],r['m']) if x in P]; bew=False
    for s in r['src']:
        if s in L:
            for n,lk in L[s]:
                if same(k,n) and all(any(same(o,x) for x in lk) for o in ou[:1]): bew=True
                if ou and same(ou[0],n) and any(same(k,x) for x in lk): bew=True
        elif s in('LA','PA'):
            for z,key,par,kin in PG:
                if z!=s: continue
                if any(same(ou[0],p['naam']) for p in par) and any(same(k,c['naam']) for c in kin): bew=True
                for p in par:
                    if same(k,p['naam']) and ((p.get('vader') and r['f'] in P and same(r['f'],p['vader'])) or (p.get('moeder') and r['m'] in P and same(r['m'],p['moeder']))): bew=True
        else: an+=1; bew=True
    if bew: goed+=1
    else: twijfel.append((k,nm(k),P[k]['jb'],'<-',nm(r['f']),'x',nm(r['m']),r['src'],r['nota'][:40]))
print('B-relaties bewezen',goed,'| andere bron',an,'| nakijken',len(twijfel))
for t in twijfel: print(*t)
