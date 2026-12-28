import pickle,re
from collections import Counter,defaultdict
cells=pickle.load(open('d.pkl','rb'))
def ci(c):
    n=0
    for x in c: n=n*26+ord(x)-64
    return n
def cl(n):
    s=''
    while n: n,m=divmod(n-1,26); s=chr(65+m)+s
    return s
PT=re.compile(r'(?<![A-Za-z])([A-Za-z]{1,2})\s?(\d{1,4})(?!\d)')
OKE=re.compile(r"\b[o0]\.?k\.?e?\b\.?|okew?|keo|pke",re.I)
class P: pass
def parse(r,c,v):
    p=P(); p.r=r;p.c=c;p.ci=ci(c);p.raw=v
    s=re.sub(r'[-_=]{4,}',' ~ ',v)
    p.ptr=[]
    def grab(m):
        a=m.group(1).upper(); n=int(m.group(2))
        if a in('AD','NA','ST','II','IV','VI','IX','XI','OP','ID','BR','DE','VAN','OF','EN','OU','C','X','V','I') and not(a in('AD','C','X','V','I','BR') and '(' in v[max(0,m.start()-2):m.start()+1]): return m.group(0)
        p.ptr.append((a,n)); return ' '
    t=PT.sub(grab,s); 
    p.oke=bool(re.search(r"\b(oke|okew?|o\.?k\.?e?|keo|pke)\b",s,re.I))
    p.elders=bool(re.search('elders',s,re.I)); p.vader=re.search(r'(vader|zoon|dochter|moeder|ouders)\b.*',t,re.I)
    core=re.split(r'\b(?:vader|zoon|dochter|moeder|ouders|echtg)\b',t,flags=re.I)[0]
    core=re.sub(r"\b(oke|okew?|o\.?k\.?e?|keo|pke|zie elders|zie|elders)\b",' ',core,flags=re.I)
    # jaren
    p.b=p.d=None
    w=re.sub(r'\d{1,2}\s?[/:.-]\s?\d{1,2}\s?[/:.-]\s?(\d{4})',r'\1',core)
    yrs=[(int(m.group()),m.start()) for m in re.finditer(r'(?<!\d)\d{3,4}(?!\d)',w)]
    m=re.search(r'(?<![\d])(\d{3,4})\s*[-–/>]+\s*(?:\+|<|voor|na)?\s*(\d{3,4})(?!\d)',w)
    if m: p.b,p.d=int(m.group(1)),int(m.group(2))
    else:
        m=re.search(r'\+\s*(?:na|voor)?\s*(\d{3,4})(?!\d)',w,re.I)
        if m: p.d=int(m.group(1))
        y=[a for a,i in yrs if a!=p.d]
        if y: p.b=y[0]
        if p.b and p.d is None and len(y)>1: p.d=y[1]
    nm=re.sub(r'[~()°<>+=*|]',' ',re.sub(r'\d+',' ',core)); nm=re.sub(r'\s+',' ',nm).strip(" -.,;:/'x§")
    p.name=nm
    L=re.sub(r'[^A-Za-zÀ-ÿ]','',nm)
    p.person=len(L)>=3 and not re.fullmatch(r'[xX]+[a-z]{0,4}[xX]*',L) and not re.search(r'xxxxx|#VALUE|#REF|kolom|voorouders|ouders van',v,re.I)
    p.sep=bool(re.search(r'x{8,}',v,re.I))
    return p
PP={}
for r,d in cells.items():
    for c,v in d.items():
        if c=='BC' and v in('0','1'):continue
        if isinstance(v,str): PP[(ci(c),r)]=parse(r,c,v)
