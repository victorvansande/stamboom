# Wat nog niet bevestigd is: schakels die enkel opa heeft, waarschijnlijke schakels en gaten
import json,re
from collections import Counter
import os
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kern.json'))); P,R,G=D['P'],D['R'],D['GEN']
nm=lambda i:(P[i]['v']+' '+P[i]['n']).strip() if i in P else ''
par={i:[o for o in(R[i][0]['f'],R[i][0]['m']) if o in P] if i in R else [] for i in G}
kind={}
for k,L in par.items():
    for o in L: kind.setdefault(o,[]).append(k)
def jaar(s):
    m=re.search(r'(1[0-9]{3})',s or ''); return int(m.group(1)) if m else None
def eigen(i):
    q=P[i]; a=jaar(q['g']) or q['jb']
    if a: return a
    b=jaar(q['o']) or q['jd']
    return b-60 if b else None
def schat(i,diep=0):
    a=eigen(i)
    if a: return a
    for k in kind.get(i,[]):
        if diep<8:
            b=schat(k,diep+1)
            if b: return b-32
    return None
def boven(i,seen=None):
    seen=set() if seen is None else seen
    for o in par.get(i,[]):
        if o not in seen: seen.add(o); boven(o,seen)
    return seen
def plaats(i):
    for x in [i]+kind.get(i,[]):
        p=P[x]['gp'] or P[x]['op']
        if p: return p
    return ''
def waar(j,pl):
    pl=pl or 'de streek van Wingene en Ruddervoorde'
    if j is None: return 'eerst een datum zoeken','Doop- en huwelijksregisters van '+pl
    if j>=1797: return 'ja, met een akte','Burgerlijke stand van '+pl
    if j>=1610: return 'meestal wel','Parochieregisters van '+pl+' (Rijksarchief)'
    if j>=1500: return 'zelden','Wezenregisters, renteboeken en leenboeken; doopregisters bestonden nauwelijks'
    return 'bijna nooit','Leenboeken en oorkonden, enkel voor families met grond of een ambt'
def leven(i):
    q=P[i]; a=q['g'] or (q['ob'] if q['ob'] and q['jb'] else ''); b=q['o'] or (q['od'] if q['od'] and q['jd'] else '')
    return ' - '.join(x for x in(a,b)) if a and b else ('° '+a if a else ('+ '+b if b else ''))
schakels=[];gaten=[]
for i in G:
    r=(R.get(i) or [None])[0]; g,s=G[i][0]; j=schat(i); kan,zoek=waar(j,plaats(i))
    if g<=3: kan,zoek='ja, met een akte','Trouwboekje, bidprentjes of een uittreksel bij de gemeente (familie kan dat vragen)'
    if r and r['conf'] in 'CD':
        n=len(boven(i)); schakels.append([{'D':'enkel opa','C':'waarschijnlijk'}[r['conf']],s,g,nm(i),leven(i),' en '.join(nm(o) for o in par[i]),n,kan,zoek,r['nota'] or ''])
    elif not par[i]: gaten.append(['gat',s,g,nm(i),leven(i),'',0,kan,zoek,P[i]['nota'] or ''])
schakels.sort(key=lambda r:(-r[6],r[2],r[1])); gaten.sort(key=lambda r:(r[2],r[1]))
if __name__=='__main__':
    print(len(schakels),len(gaten)); print(Counter((r[0],r[7]) for r in schakels)); print(Counter(r[7] for r in gaten))
    for r in schakels[:14]: print(r)
    for r in gaten[:12]: print(r)
