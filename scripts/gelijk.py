# vergelijkt namen in verschillende spellingen: lijkt('Van Dale Joannes 1665','Joannes Van Daele') -> 0 tot 1
import re,unicodedata,difflib
from functools import lru_cache
def kaal(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower()
def norm_a(a):
    a=kaal(a); a=re.sub(r"[^a-z]",'',a); a=re.sub(r'^(vander|vanden|vande|van|de)(?=\w{3,})','',a)
    for x,y in (('ck','k'),('gh','g'),('ph','f'),('ae','a'),('aa','a'),('ij','y'),('ei','y'),('ey','y'),('oo','o'),('ee','e'),('uy','ui'),('c','k'),('x','ks'),('th','t'),('dt','t'),('z','s'),('q','k'),('ie','i'),('sch','sk')): a=a.replace(x,y)
    a=re.sub(r'(.)\1',r'\1',a); return re.sub(r'(e|s|n|en|re)$','',a)
sm=lru_cache(None)(lambda a,b:difflib.SequenceMatcher(None,a,b).ratio())
VN={'jan':'joannes','johannes':'joannes','jannes':'joannes','joos':'judocus','joost':'judocus','willem':'guillelmus','guillaume':'guillelmus','gilles':'egidius','aegidius':'egidius','jacob':'jacobus','jacques':'jacobus','pieter':'petrus','maerten':'martinus','jooris':'georgius','joris':'georgius','mayke':'maria','maykin':'maria','anne':'anna','janne':'joanna','jeanne':'joanna','lowijse':'ludovica','ludovia':'ludovica','adriaen':'adrianus','adrien':'adrianus','loys':'ludovicus','louis':'ludovicus','lodewijk':'ludovicus','klaas':'nicolaus','nicolaes':'nicolaus','claes':'nicolaus','cathelijne':'catharina','cathelyne':'catharina','kateline':'catharina','josyne':'judoca','josine':'judoca','perneel':'petronella','lieven':'livinus','hubrecht':'hubertus','simoen':'simon','heynderick':'henricus'}
@lru_cache(None)
def woorden(s):
    s=re.sub(r"\('.*?'\)|\bvrouw 1\b",' ',s); s=re.split(r'\d|°|\+| - |vader v',re.sub(r'[-_]{3,}|²',' ',s))[0]
    return tuple(kaal(w).strip("'") for w in re.findall(r"[A-Za-zÀ-ÿ€'()]+",s) if len(w)>1)
@lru_cache(None)
def fn(ws):
    out=set()
    for i in range(len(ws)):
        for k in range(i+1,min(len(ws),i+4)+1):
            n=norm_a(re.sub(r"[^a-z]",'',''.join(ws[i:k]))); 
            if len(n)>2: out.add(n)
    return out
TV={'van','vande','vanden','vander','ver','der','den','the','von','uit'}
@lru_cache(None)
def vn(ws): return {VN.get(re.sub('[^a-z]','',w),re.sub('[^a-z]','',w)) for w in ws if re.sub('[^a-z]','',w) not in TV}
@lru_cache(None)
def lijkt(raw,naam):
    a,b=woorden(raw),woorden(naam)
    if not a or not b: return 0
    if a==b: return 1.0
    # familienaam: laatste woorden van de sitenaam
    F=fn(b[1:] or b); A=fn(a)
    f=max((sm(x,y) for x in A for y in F if len(x)>2 and len(y)>2),default=0)
    if f<.6 and len(b)>1:   # heel korte namen (De Laere, De Heye, Van Lee) vallen in norm_a weg
        z=''.join(b[1:]); f=max([f]+[sm(''.join(a[i:j]),z) for i in range(len(a)) for j in range(i+1,len(a)+1) if len(z)>3])
    v=max((sm(x,y) for x in vn(a) for y in vn(b[:2]) if len(x)>2),default=0)
    return f if v>.72 else f*.6
def jaar(s):
    m=re.search(r'\d{4}',s or ''); return int(m[0]) if m else None
