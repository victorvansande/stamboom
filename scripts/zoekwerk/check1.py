import re,html,glob,pickle,json,sys
M='januari februari maart april mei juni juli augustus september oktober november december'.split()
PUB={'CD':'stamboom-cuenen-duelen','VG':'stamboom-vergote','BC':'genealogie-beernaert-corneillie','DB':'genealogie-deboysere','VO':'stamboom-vanoplynes','GS':'stamboom-govaert-sanders','JV':'stamboom-janssens-vloemans','DD':'stamboom-daniel-develter','AD':'stamboom-van-anna-deckmyn','NA':'genealogie-naessens','VT':'stamboom-verstraete','CB':'stamboom-cammaert-buijsse','VD':'stamboom-vanduynslager','DP':'stamboom-de-prest','VS':'stamboom-vandeginste-schotte','WO':'stamboom-wage-onderdonck','LF':'stamboom-lorier-filius','HV':'genealogie-havers'}
T={}
for k,p in PUB.items():
    s=''
    for f in glob.glob(f'web/go/c/{p}_*.html'): s+=html.unescape(re.sub(r'<[^>]+>',' ',open(f,encoding='utf8',errors='replace').read()))
    T[k]=re.sub(r'\s+',' ',s).lower()
def txt(pat):
    return re.sub(r'\s+',' ',' '.join(html.unescape(re.sub(r'<[^>]+>',' ',open(f,encoding='latin1',errors='replace').read())) for f in glob.glob(pat)))
T['LA']=txt('web/fam/l_*.html'); T['PA']=txt('web/fam/p_*.html')
T['W']=str(pickle.load(open('schs.pkl','rb')))
def vormen(d):
    a,b,c=d.split('-'); return [f'{int(a)} {M[int(b)-1]} {c}',f'{a}-{b}-{c}',f'{a}/{b}/{c}',f'{a}.{b}.{c}',f'{int(a)}-{int(b)}-{c}',f'{int(a)}/{int(b)}/{c}',f'{int(a)}.{int(b)}.{c}']
D=json.load(open('kern.json')); P=D['P']; mis=[]; ok=0; nt=0
def toets(wat,d,src):
    global ok,nt
    for x in re.findall(r'\d\d-\d\d-\d{4}',d or ''):
        S=[s for s in src if s in T and T[s]]
        if not S: nt+=1; continue
        if any(v in T[s] for s in S for v in vormen(x)): ok+=1
        else: mis.append((wat,x,src))
for q in P.values(): toets(f"{q['id']} {q['v']} {q['n']} °",q['g'],q['src']); toets(f"{q['id']} {q['v']} {q['n']} +",q['o'],q['src'])
for k,v in D['X'].items(): toets('X '+k+' '+P.get(k.split('+')[0],{}).get('n',''),v[0],v[2])
print('datums teruggevonden',ok,'| bron niet lokaal',nt,'| niet gevonden',len(mis)); 
for m in mis: print(m)
