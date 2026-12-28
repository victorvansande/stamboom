"""Maakt gegevens/kaart/land.json, gemeenten.svg en europa.svg: de kaart voor de site, in de eenheden van de site.

x = (lengte - 2,62) * 1000 en y = (51,40 - breedte) * k, dus één eenheid is zo'n 70 meter.
Bronnen: gegevens/kaart/belgium-topojson.json (gemeenten, B. Mesuere, CC0) en buren.json (Natural Earth,
publiek domein). Wie buren.json opnieuw wil maken, geeft de map met de bestanden van Natural Earth mee:
python3 scripts/kaart.py <map>
"""
import json, math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','gegevens','kaart'))
K=1000/math.cos(math.radians(51.1)); VAK=(1.7,7.3,49.1,52.2)
X=lambda lon:(lon-2.62)*1000
Y=lambda lat:(51.40-lat)*K

def dun(p,t):
    """Douglas-Peucker: laat punten weg die minder dan t eenheden van de lijn liggen."""
    if len(p)<3: return p
    hou={0,len(p)-1}; st=[(0,len(p)-1)]
    while st:
        a,b=st.pop(); (ax,ay),(bx,by)=p[a],p[b]; L=math.hypot(bx-ax,by-ay); m,w=0,0
        for i in range(a+1,b):
            d=abs((bx-ax)*(ay-p[i][1])-(ax-p[i][0])*(by-ay))/L if L else math.hypot(p[i][0]-ax,p[i][1]-ay)
            if d>m: m,w=d,i
        if m>t: hou.add(w); st+=[(a,w),(w,b)]
    return [p[i] for i in sorted(hou)]

def pad(p,dicht=False):
    q=[(round(x),round(y)) for x,y in p]; r=[f'M{q[0][0]} {q[0][1]}l']; v=q[0]
    for a in q[1:]:
        if a!=v: dx,dy=a[0]-v[0],a[1]-v[1]; r.append(f'{dx}{"" if dy<0 else " "}{dy}'); v=a
    s=r[0]+' '.join(r[1:]); return (s if len(r)>1 else '')+('Z' if dicht and len(r)>1 else '')

# ---------- buren, Schelde en Maas uit Natural Earth ----------
if len(sys.argv)>1:
    def knip(r,vak=VAK):
        for as_,g,kant in ((0,vak[0],1),(0,vak[1],-1),(1,vak[2],1),(1,vak[3],-1)):
            uit=[]; bin_=lambda p:(p[as_]-g)*kant>=0
            for i,b in enumerate(r):
                a=r[i-1]
                if bin_(a)!=bin_(b):
                    t=(g-a[as_])/(b[as_]-a[as_]); uit.append([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
                if bin_(b): uit.append(b)
            r=uit
            if not r: return r
        return r
    laad=lambda n:json.load(open(os.path.join(sys.argv[1],n+'.geojson')))['features']; uit={'landen':{},'rivieren':{}}
    for f in laad('ne_10m_admin_0_countries'):
        c=f['properties']['ISO_A2_EH']
        if c in('NL','FR','DE','LU'):
            g=f['geometry']; vl=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
            uit['landen'].setdefault(c.lower(),[]).extend([[round(a,4) for a in p[:2]] for p in k] for r in vl if (k:=knip([list(p[:2]) for p in r[0]])))
    for f in laad('ne_10m_rivers_lake_centerlines'):
        n=f['properties'].get('name')
        if n in('Schelde','Maas') and f['geometry']:
            g=f['geometry']; ls=g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]
            for l in ls:
                l=[[round(a,4) for a in p[:2]] for p in l if VAK[0]<=p[0]<=VAK[1] and VAK[2]<=p[1]<=VAK[3]]
                if len(l)>1: uit['rivieren'].setdefault(n,[]).append(l)
    json.dump(uit,open('buren.json','w'),separators=(',',':'))
    # Europa, voor de adel: grof, want het dient enkel als je ver uitzoomt. Eilandjes van minder dan 30 km vallen weg
    e=''
    for f in laad('ne_10m_admin_0_countries'):
        g=f['geometry']; vl=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for r in vl:
            h=[(X(a),Y(b)) for a,b in knip([list(p[:2]) for p in r[0]],(-14,62,29,66))]
            if len(h)>6 and max(max(q[k] for q in h)-min(q[k] for q in h) for k in(0,1))>430:
                m=len(h)//2; e+=pad(dun(h[:m],28)+dun(h[m:],28),True)
    open('../../europa.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg"><path id="e" vector-effect="non-scaling-stroke" d="{e}"/></svg>\n'); print('europa.svg',len(e))

# ---------- België: elke boog hoort bij één of twee gemeenten ----------
T=json.load(open('belgium-topojson.json')); (sx,sy),(tx,ty)=T['transform']['scale'],T['transform']['translate']; B=[]
for a in T['arcs']:
    x=y=0; p=[]
    for dx,dy,*_ in a: x+=dx; y+=dy; p.append((X(x*sx+tx),Y(y*sy+ty)))
    B.append(p)
G=T['objects']['municipalities']['geometries']; van={}
ringen=lambda g:g['arcs'] if g['type']=='Polygon' else [r for v in g['arcs'] for r in v]
for g in G:
    for r in ringen(g):
        for a in r: van.setdefault(a if a>=0 else ~a,[]).append(g['properties'])
prov=lambda q:q.get('prov_nis') or q['reg_nis']  # Brussel heeft geen provincie
def soort(i):
    v=van.get(i,[]); return None if not v else 'be' if len(v)<2 else 'prov' if prov(v[0])!=prov(v[1]) else 'gem'
west=lambda i:any(prov(q) in('30000','40000') for q in van[i])
def keten(ids,rond):
    """Plakt bogen aan elkaar, zodat een grens één lijn is."""
    vrij={i:B[i] for i in ids}; eind={}; r=lambda p:(round(p[0],2),round(p[1],2))
    for i,p in vrij.items(): eind.setdefault(r(p[0]),set()).add(i); eind.setdefault(r(p[-1]),set()).add(i)
    uit=[]
    while vrij:
        i,p=next(iter(vrij.items())); del vrij[i]; p=list(p)
        for kant in (0,1):
            while True:
                e=r(p[-1]); j=next((j for j in eind[e] if j in vrij),None)
                if j is None or (rond and r(p[0])==e): break
                q=vrij.pop(j); p+=q[1:] if r(q[0])==e else q[::-1][1:]
            p.reverse()
        uit.append(p)
    return uit
S={}
for i in range(len(B)):
    if soort(i): S.setdefault(soort(i),[]).append(i)
be=[p for p in keten(S['be'],True) if len(p)>8]
L={'k':K,'be':''.join(pad(dun(p[:len(p)//2],.8)+dun(p[len(p)//2:],.8),True) for p in sorted(be,key=len,reverse=True)[:40]),
   'prov':''.join(pad(dun(p,1)) for p in keten(S['prov'],False))}
# de gemeentegrenzen zijn te zwaar voor elke pagina: een los bestand, dat enkel de kaart ophaalt
gem=''.join(pad(dun(B[i],1 if west(i) else 3)) for i in S['gem'])
open('../../gemeenten.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg"><path id="g" vector-effect="non-scaling-stroke" d="{gem}"/></svg>\n')
N_=json.load(open('buren.json'))
L['buur']=''.join(pad(dun(h,3),True) for l in N_['landen'].values() for r in l for h in [[(X(a),Y(b)) for a,b in r]] if len(h)>6 and max(q[0] for q in h)-min(q[0] for q in h)>8)
# de twee bronnen sluiten niet op elkaar aan: een strook langs de landgrens, half onder België, vult de kieren
L['buur']+='M860 190h90v80h-90Z'+pad([(X(a),Y(b)) for a,b in [(2.60,51.06),(3.0,50.95),(3.5,50.65),(4.3,50.35),(4.9,50.2),(5.6,49.75),(5.75,49.72),(6.0,50.2),(6.0,50.65),(5.6,50.9),
    (5.5,51.15),(4.9,51.35),(4.45,51.35),(4.5,51.5),(5.0,51.6),(6.0,51.3),(6.3,50.9),(6.6,50.2),(6.0,49.35),(5.4,49.35),(4.6,49.7),(3.9,49.9),(3.0,50.5),(2.45,50.95)]],True)
L['lux']=''.join(pad(dun([(X(a),Y(b)) for a,b in r],3),True) for r in N_['landen']['lu'])
L['water']={n:''.join(pad(dun([(X(a),Y(b)) for a,b in l],2)) for l in v) for n,v in N_['rivieren'].items()}

# ---------- steden om je te oriënteren, nagekeken tegen hun gemeente ----------
STEDEN={'Herentals':(4.8325,51.1766),'Antwerpen':(4.4025,51.2194),'Brussel':(4.3517,50.8467),'Gent':(3.7250,51.0536),'Brugge':(3.2247,51.2093),
 'Oostende':(2.9200,51.2254),'Kortrijk':(3.2650,50.8280),'Roeselare':(3.1236,50.9447),'Ieper':(2.8857,50.8511),'Veurne':(2.6620,51.0723),'Diksmuide':(2.8638,51.0325),
 'Aalst':(4.0355,50.9384),'Sint-Niklaas':(4.1431,51.1565),'Mechelen':(4.4777,51.0259),'Leuven':(4.7009,50.8796),'Turnhout':(4.9481,51.3225),'Hasselt':(5.3378,50.9307),
 'Luik':(5.5797,50.6326),'Namen':(4.8675,50.4669),'Bergen':(3.9523,50.4542),'Charleroi':(4.4444,50.4108),'Aarlen':(5.8164,49.6833)}
def ring(r):
    p=[]
    for a in r: q=B[a] if a>=0 else B[~a][::-1]; p+=q
    return p
def binnen(x,y,p):
    c=False
    for i,(a,b) in enumerate(p):
        e,f=p[i-1]
        if (b>y)!=(f>y) and x<(e-a)*(y-b)/(f-b)+a: c=not c
    return c
for n,(lo,la) in STEDEN.items():
    w=[g['properties']['name_nl'] for g in G if sum(binnen(X(lo),Y(la),ring(r)) for r in ringen(g))%2]
    assert w==[n],(n,w)
L['steden']=[[n,round(X(a)),round(Y(b))] for n,(a,b) in STEDEN.items()]
json.dump(L,open('land.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) if hasattr(v,'__len__') else v for k,v in L.items()})
