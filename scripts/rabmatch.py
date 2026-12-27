# vergelijkt elke onbevestigde schakel met de opgehaalde zoekresultaten uit de aktendatabank
import json,re,glob,sys,html
from difflib import SequenceMatcher
sys.path.insert(0,'web'); from s_rab import rijen
D=json.load(open('kern.json')); P,R,G=D['P'],D['R'],D['GEN']
from functools import lru_cache
@lru_cache(None)
def nz(s):
    s=(s or '').lower().replace('ç','s').replace('ä','a').replace('é','e').replace('è','e').replace('ë','e')
    s=re.sub(r"[^a-z]",'',s)
    for a,b in(('ij','y'),('ae','a'),('ck','k'),('cq','k'),('gh','g'),('ch','k'),('c','k'),('uy','y'),('ey','y'),('ei','y'),('y','i'),('z','s'),('ph','f'),('th','t'),('w','v'),('oo','o'),('ee','e'),('uu','u'),('q','k'),('x','ks')): s=s.replace(a,b)
    return re.sub(r'(.)\1',r'\1',s)
SYN=[('joannes','jan','jean','johannes','joanna baptista','joannes baptista','jacobus joannes'),('petrus','pieter','pierre','petri'),('jacobus','jacques','jacob'),('franciscus','francois','frans','francies'),('guilielmus','willem','guillaume','wilhelmus'),('carolus','karel','charles','carel'),('ludovicus','louis','lodewijk'),('judocus','joos','josse'),('egidius','gillis','aegidius'),('maria','marie','mary'),('joanna','jeanne'),('anna','anne'),('elisabeth','elizabeth','isabella','isabelle'),('catharina','catherine','cathelyne'),('petronilla','petronella','pieternelle'),('josephus','joseph','josef'),('martinus','maarten'),('adrianus','adriaen','adriaan'),('jacoba','jacomina','jacquemine'),('cornelius','cornelis'),('godefridus','godelieva'),('isidorus','isidore','isidorius','isedorus','isedorius'),('victoria','victoire','victorina'),('amanda','amande'),('theresia','therese'),('rosalia','rosalie','rosa'),('augustinus','augustin'),('francisca','francoise'),('regina','regine'),('brigitta','brigitte','bregita','bregitta'),('coleta','colette','colete'),('alexander','alexandre'),('philippus','philippe'),('benedictus','benoit','benoite'),('ambrosius','ambroise'),('mattheus','matheus','matthieu','mathias'),('laurentius','laurent'),('bernardus','bernard'),('nicolaus','nicolas','nicolaes','claeys'),('antonius','anthonius','antoine','anton'),('clara','claire'),('michael','michiel'),('christina','christine'),('octavia','octavie'),('emanuel','emmanuel'),('livinus','lieven','livin'),('margareta','margaretha','margriet','marguerite'),('stephanus','steven'),('georgius','joris','jooris'),('rolandus','roeland')]
@lru_cache(None)
def vn(s): 
    w=re.findall(r'[a-zà-ü]+',(s or '').lower()); o=set()
    for x in w:
        for S in SYN:
            if x in S or any(SequenceMatcher(None,nz(x),nz(y)).ratio()>.86 for y in S if ' ' not in y): o.add(S[0]); break
        else: o.add(nz(x))
    return o
@lru_cache(None)
def sn(a,b):
    a,b=nz(a),nz(b)
    if a==b: return 1
    if not a or not b or abs(len(a)-len(b))>3: return 0
    m=SequenceMatcher(None,a,b); return m.ratio() if m.quick_ratio()>=.8 else 0
@lru_cache(None)
def naam(c):  # "VANDEWALLE Coleta" of "Caerels Jan"
    m=re.match(r"([A-ZÀ-Ü][\w'’()\-]*(?:\s(?=[A-Z]{2,}))?)\s*(.*)",c or ''); return (m[1],m[2]) if m else ('','')
def is_(p,c): return is2(p['n'].split(' (')[0],p['v'],c)
@lru_cache(None)
def is2(N,V,c):
    a,v=naam(c); 
    if not a or len(a)<3: return 0
    s=sn(N,a)
    if s<.8: return 0
    A,B=vn(V),vn(v)
    if not A or not B: return .3
    return s*(1 if A&B else 0)
KOL={}
def alles():
    for f in sorted(glob.glob('web/rab/*.html')):
        k=f.split('/')[-1][:3]; H=None
        for r in rijen(f):
            if r and r[0].startswith('Detail'): H=r; continue
            if H and len(r)==len(H): yield k,dict(zip(H,r))
seen=set(); REC=[]
for k,r in alles():
    t=(k,)+tuple(r.values())
    if t in seen: continue
    seen.add(t); REC.append((k,r))
print(len(REC),'akten',file=sys.stderr)
from collections import defaultdict
EG=defaultdict(list); VA=defaultdict(list)
ROL={'BSH':[('Bruidegom','Vader Bruidegom','Moeder Bruidegom','Bruid'),('Bruid','Vader Bruid','Moeder Bruid','Bruidegom')],'BSO':[('Overledene','Vader','Moeder','Echtgeno(o)t(e)')],'PRD':[('Naam dopeling','Vader','Moeder',None)],'PRB':[('Naam Begravene','Vader','Moeder','Partner')],'BSG':[('Geborene','Vader','Moeder',None)],'PRH':[('Partner 1',None,None,'Partner 2'),('Partner 2',None,None,'Partner 1')]}
def idx():
    for k,r in REC:
        for ro in ROL.get(k,[]):
            EG[naam(r.get(ro[0]))[0]].append((k,r,ro)); VA[naam(r.get(ro[1]))[0]].append((k,r,ro))
def kand(T,N): return [x for a in T if a and sn(N,a)>=.8 for x in T[a]]
def jr(r):
    for k in('Geboortedatum','Doopdatum','Overlijdensdatum','Datum','Begraafdatum','Datum (kerk)','Datum Ondertrouw','Aktedatum','Jaar'):
        m=re.search(r'\d{4}',r.get(k,'')); 
        if m and m[0]!='0000': return int(m[0])
def toon(k,r): return k+' '+' ; '.join(v for v in r.values() if v)[:230]
if __name__=='__main__':
    idx(); T0=int(sys.argv[2]) if len(sys.argv)>2 else 1; T1=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
    want=sys.argv[1] if len(sys.argv)>1 else 'DC-'
    kids={}
    for k,L in R.items():
        for r in L[:1]:
            for o in(r['f'],r['m']): kids.setdefault(o,[]).append((k,r))
    for i in sorted(G,key=lambda i:G[i][0][1]):
        p=P[i]; r0=(R.get(i) or [None])[0]; c=r0['conf'] if r0 else '-'
        if c not in want or not T0<=G[i][0][1]<T1: continue
        out=[]
        F=P.get(r0['f']) if r0 else None; M=P.get(r0['m']) if r0 else None
        sp=[P[(kr['m'] if kr['f']==i else kr['f'])] for k,kr in kids.get(i,[]) if (kr['m'] if kr['f']==i else kr['f']) in P]
        for k,r,(ego,va,mo,pa) in kand(EG,p['n'].split(' (')[0]):
            y=jr(r)
            if not y or y<(p.get('jb') or 1500)-1: continue
            if 1:
                s=is_(p,r.get(ego)); 
                if s<.8: continue
                sc=0
                hp=pa and any(is_(q,r.get(pa))>=.8 for q in sp)
                hf=F and is_(F,r.get(va))>=.8; hm=M and is_(M,r.get(mo))>=.8
                if k in('PRD','BSG'):
                    if p.get('jb') and abs(y-p['jb'])<=2: sc=2
                    if hf or hm: sc+=2
                elif hp: sc=3+(1 if hf or hm else 0)
                elif hf and hm: sc=3
                if sc>=2: out.append((sc,toon(k,r)))
        # gezin van de ouders: broers en zussen
        if F and M and len(M['n'])>2:
            for k,r,(ego,va,mo,pa) in kand(VA,F['n'].split(' (')[0]):
                y=jr(r)
                if 1:
                    if is_(F,r.get(va))>=.8 and is_(M,r.get(mo))>=.8 and y and (not p.get('jb') or abs(y-p['jb'])<=110): out.append((1.5,'gezin '+toon(k,r)))
        if out:
            print(f"\n## {G[i][0][1]} {i} {p['v']} {p['n']} {p.get('g')}/{p.get('jb')}-{p.get('jd')} [{c}] ouders: {F and F['v']+' '+F['n']} x {M and M['v']+' '+M['n']} | partner {[q['v']+' '+q['n'] for q in sp][:2]}")
            for s,t in sorted(set(out),reverse=True)[:7]: print('  ',s,t)
