# maakt personen.js voor de site uit de nagekeken gegevens (kern.json, heel.json, zijtakken.json)
import json,sys,re
from vermelding import andere_namen,net,nota_adel,nota_site
sys.setrecursionlimit(9000)
from heel import *
OU={}
for i,x in enumerate(N):
    if x['kind'] is not None: OU.setdefault(x['kind'],[]).append(i)
def orde(roots,ch,ruim=lambda i:1):  # ruim: hoeveel plaats iemand zonder ouders krijgt
    pos={}; t=[0]
    def f(i):
        c=ch(i)
        if not c: pos[i]=t[0]; t[0]+=ruim(i)
        else:
            for p in c: f(p)
            pos[i]=(pos[c[0]]+pos[c[-1]])/2
    for r in roots: f(r)
    return {i:round(y/max(1,max(pos.values())),5) for i,y in pos.items()}
moeders=lambda n:bin(n)[2:4]=='11'  # de kwartierstaatnummers aan de kant van Rogers moeder: minder mensen, dus wat meer plaats per lijn
Y=orde([0],lambda i:[p for p in OU.get(i,[]) if not N[p]['a']],lambda i:2.2 if moeders(N[i]['nr']) else 1); ad=lambda i:[p for p in OU.get(i,[]) if N[p]['a']]
Y.update({k:v for k,v in orde([p for w in WORTEL for p in ad(ix[w])],ad).items()})
def R_(s):  # wie is 'opa' op de site: Roger
    for a,b in((r"\bopa's\b","Rogers"),(r'\b[Oo]pa (schreef|noteerde)\b','Roger noteerde'),(r'\bopa\b','Roger'),(r'\bOpa\b','Roger')): s=re.sub(a,b,s)
    return s[:1].upper()+s[1:] if s else ''
def tak(n):
    # de hele kant van Rogers moeder is één familie: 9 is Bosmans (8 is de adel)
    if moeders(n): return 9
    while n<16: n*=2
    while n>=32: n//=2
    return n-16
U=[]; WP={}; WD=json.load(open('wd/plek.json'))  # waar de adel geboren en gestorven is, volgens Wikidata
for i,x in enumerate(N):
    q=P[x['k']] if not x['a'] else {}; r=(R.get(x['k']) or [None])[0] if not x['a'] else None
    if r: f,m=ix.get(r['f']),ix.get(r['m'])
    else: f,m=ix.get(x.get('f')),ix.get(x.get('m'))
    z='C' if x['nr']==759 else x['z']
    nota='. '.join(R_(s).rstrip('.') for s in (q.get('nota') or '',(r or {}).get('nota') or '',x.get('onota') or '') if s)
    # staat er een nota bij, dan klopte een datum uit het bestand niet: dan enkel de nagekeken datum tonen
    gb,ov=(q.get('g') or ('' if q.get('nota') else x['gb'])),(q.get('o') or ('' if q.get('nota') else x['ov']))
    src=list(dict.fromkeys((q.get('src') or [])+((r or {}).get('src') or [] if x['nr']!=759 else [])+(x.get('osrc') or [])))
    if x.get('q'): WP[i]=[x['q']]+(x['wp'] or [])
    pl=WD['mens'].get(x.get('q'),{}) if x['a'] else {'g':q.get('gp'),'o':q.get('op')}
    # een gewone fout van Roger wordt rechtgezet en niet vermeld, een echt andere naam of een open vraag wel (vermelding.py)
    ruwe=' / '.join(andere_namen(x['n'],x['raw'] or '',net)) if x['a'] else ''
    nota=nota_adel(nota) if x['a'] else nota_site(nota,gb,ov)
    U.append([x['nr'] or x['cel'],x['v'].split(' (')[0],x['n'],gb,pl.get('g') or '',ov,pl.get('o') or '',x['j'],(x['d'] or 0) if ov or x['a'] else 0,-1 if f is None else f,-1 if m is None else m,z,8 if x['a'] else tak(x['nr']),x['s'],x['g'],-1 if x['kind'] is None else x['kind'],Y[i],src,nota,ruwe])
ids=[u[0] for u in U]; assert len(set(ids))==len(ids)
# bij wie de datum een doopdatum is (dopen.txt); verandert een datum later, dan geldt de regel niet meer en meldt dit het
DOOP=[]
for l in open('dopen.txt'):
    if '|' not in l or l.startswith('#'): continue
    n,d,_=[x.strip() for x in l.split('|')]; i=ids.index(int(n))
    if U[i][3]==d: DOOP.append(i)
    else: print('dopen.txt klopt niet meer met de datum:',n,d,U[i][3])
huw={}
for k,v in D['X'].items():
    a,b=k.split('+')
    if a in ix and b in ix: huw[f'{ix[a]}+{ix[b]}']=[v[0],v[1]]
gez={}
for g in json.load(open('zijtakken.json')):
    if g['kind'] in ix: gez[ix[g['kind']]]=[[k['v'],k['d'],k['pl'],1 if k['lijn'] else 0] for k in g['kinderen']]
C=json.load(open('kaart/plaatsen.json'))  # gemeenten uit GeoNames
C.update({'Lapscheure':(3.3528,51.2747),'Zande':(2.9233,51.1197),'Knokke':C.get('Knokke-Heist') or C.get('Knokke'),'Chemy (Fr.)':(2.9883,50.5306),
  'Mol':(5.1156,51.1914),'Geel':(4.9898,51.1617),'Herentals':(4.832,51.17644),'Bladel':(5.2203,51.3683),'Reusel':(5.1653,51.3625),'Oirschot':(5.3139,51.5050)})
for n,(a,b) in WD['punt'].items():
    if n in C: assert abs(C[n][0]-a)+abs(C[n][1]-b)<.12,(n,C[n],a,b)
    else: C[n]=(a,b)
land=json.load(open('kaart/land.json')); al={'Brugge Sint-Anna':'Brugge','Brugge OLV 1':'Brugge','Zandvoorde/Oostende':'Zandvoorde','Sint-Kruis of Ruddervoorde':'Sint-Kruis'}
PL={}; mis=set()
for p in sorted({u[k] for u in U for k in(4,6)}|{h[1] for h in huw.values()}):
    if not p: continue
    n=al.get(p,p)
    if n in C: PL[p]=[n,round((C[n][0]-2.62)*1000,1),round((51.40-C[n][1])*land['k'],1)]
    else: mis.add(p)
print('zonder plaats op de kaart',mis)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('personen.js','w').write(f"// gemaakt met scripts/maaksite.py, niet met de hand aanpassen\nconst N={J(U)};\nconst BR={J(D['BR'])};\nconst HUW={J(huw)};\nconst GEZ={J(gez)};\nconst DOOP=new Set({J(DOOP)});\nconst PL={J(PL)};\nconst WP={J(WP)};\nconst ADEL_TEL={J(AW['TEL'])};\nconst LAND={J({k:land[k] for k in('be','prov','buur','lux','water','steden')})};\n")
from collections import Counter
print(len(U),len(huw),len(gez),Counter(u[12] for u in U))
