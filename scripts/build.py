# bouwt de gecorrigeerde boom uit koppels.txt + namen.txt + corr.txt + paren.pkl
import re,pickle,json
from collections import Counter
from boom import K,pers
BR={'W':('Parochieregisters van Wingene (index Scherrens)','http://scherrens.free.fr/WINGENE/ix43n2.html'),
'WA':('Wezenregisters van het Brugse Vrije (Tavernier)','https://www.geneaknowhow.net/script/wvl/WezenregistersBrugseVrije3.pdf'),
'CD':('Stamboom Cuenen-Duelen','https://www.genealogieonline.nl/stamboom-cuenen-duelen/'),
'DB':('Genealogie Deboysere (Steve Deboysere)','https://www.genealogieonline.nl/genealogie-deboysere/'),
'VG':('Stamboom Vergote','https://www.genealogieonline.nl/stamboom-vergote/'),
'BC':('Genealogie Beernaert-Corneillie (Eddy Beernaert)','https://www.genealogieonline.nl/genealogie-beernaert-corneillie/'),
'GS':('Stamboom Zeeuwse Govaert, West-Vlaamse Sanders','https://www.genealogieonline.nl/stamboom-govaert-sanders/'),
'AD':('Stamboom van Anna Deckmyn','https://www.genealogieonline.nl/stamboom-van-anna-deckmyn/'),
'VO':('Stamboom Vanoplynes','https://www.genealogieonline.nl/stamboom-vanoplynes/'),
'JV':('Stamboom Janssens-Vloemans','https://www.genealogieonline.nl/stamboom-janssens-vloemans/'),
'VS':('Stamboom Vandeginste-Schotte','https://www.genealogieonline.nl/stamboom-vandeginste-schotte/'),
'HV':('Genealogie Havers','https://www.genealogieonline.nl/genealogie-havers/'),
'WO':('Stamboom Wage-Onderdonck','https://www.genealogieonline.nl/stamboom-wage-onderdonck/'),
'LF':('Stamboom Lorier-Filius','https://www.genealogieonline.nl/stamboom-lorier-filius/'),
'LA':('Stamboom Lanssens-Denoo','https://www.lanssens.be/stamboom/'),
'PA':('Genealogie Jo Patteeuw','https://patteeuw.com/'),
'GN':('Geneanet, zoekresultaten','https://nl.geneanet.org/'),
'WD':('Wikidata','https://www.wikidata.org/'),
'ML':('Medieval Lands (Charles Cawley)','https://fmg.ac/Projects/MedLands/'),
'WP':('Wikipedia','https://nl.wikipedia.org/wiki/De_la_Kethulle_de_Ryhove'),
'RM':('Genealogie Richard Remmé','https://www.genealogieonline.nl/genealogie-richard-remme/'),
'GA':('Gailliard, Bruges et le Franc, deel 1 (1857), via Genealogie Richard Remmé','https://www.genealogieonline.nl/genealogie-richard-remme/I148954.php'),
'DO':('Donche, Een lijst van edelen van Vlaanderen voor het jaar 1495','https://openjournals.ugent.be/gvg/article/69732/galley/193970/download/'),
'WI':('Wille, Adel en adeldom in de late middeleeuwen, de familie Van Halewijn (masterproef UGent, 2019)','https://libstore.ugent.be/fulltxt/RUG01/002/782/322/RUG01-002782322_2019_0001_AC.pdf'),
'TA':('Tanghe, Parochieboek van Iseghem (1862)','https://www.dbnl.org/tekst/tang009paro01_01/tang009paro01_01_0007.php'),
'QG':('Quartiers généalogiques des illustres et nobles familles des Pays-Bas (1776)','https://archive.org/details/quartiersgna00ljpc'),
'PS':('Paravicini (1999), recensie van Douxchamps, La famille de la Kethulle','https://www.persee.fr/doc/rbph_0035-0818_1999_num_77_2_7048_t1_0672_0000_1'),
'VA':('Van Acker, De familie van Stavele 1298-1603 (1988), via de recensie in Revue du Nord','https://www.persee.fr/doc/rnord_0035-2624_1989_num_71_281_4459_t1_0562_0000_1'),
'WR':('Genealogie Van Ryckeghem (willyr, Geneanet)','https://gw.geneanet.org/willyr?lang=nl'),
'SZ':('Stamboomzoeker (stamboom bertje op stamboomonderzoek.com)','https://www.stamboomzoeker.nl/'),
'DP':('Stamboom De Prest','https://www.genealogieonline.nl/stamboom-de-prest/'),
'VD':('Stamboom Vanduynslager','https://www.genealogieonline.nl/stamboom-vanduynslager/'),
'DD':('Stamboom Daniel Develter','https://www.genealogieonline.nl/stamboom-daniel-develter/'),
'NA':('Genealogie Naessens','https://www.genealogieonline.nl/genealogie-naessens/'),
'VT':('Stamboom Verstraete','https://www.genealogieonline.nl/stamboom-verstraete/'),
'CB':('Stamboom Cammaert-Buijsse','https://www.genealogieonline.nl/stamboom-cammaert-buijsse/'),
'RAB':('Database Akten West-Vlaanderen (Vrijwilligers Rijksarchief Brugge), index op de akten','https://www.vrijwilligersrab.be/'),
'WK':('Weeskamer van de kasselrij Kortrijk, index op de nalatenschappen (Rijksarchief Kortrijk)','https://agatha.arch.be/data/ead/BE-A0516_109055_107759/annexes/Bijlagen_index_Kasselrij.pdf'),
'GE':('Geni, zoekresultaten','https://www.geni.com/search?search_type=people&names=Caerels'),
'CO':('Genealogie Cogghe-DeBruyne','http://cogghe-debruyne.blogspot.com/'),
'AN':('Akten uit Mol en Geel (Rijksarchief Antwerpen), via Open Archives','https://www.openarchieven.nl/'),
'BH':('Doop-, trouw- en overlijdensakten van Bladel, Reusel en Oirschot (BHIC), via Open Archives','https://www.openarchieven.nl/'),
'SB':('Schepenbank en begraafboeken van Bladel en Reusel (RHC Eindhoven), via Open Archives','https://www.openarchieven.nl/'),
'BI':('Bidprentjes, via Open Archives','https://www.openarchieven.nl/'),
'HW':("'t Hof van Wingene (Wikipedia)","https://nl.wikipedia.org/wiki/'t_Hof_van_Wingene")}
ALIAS={'O118':'L186','O119':'L187','P119':'M187','P120':'M188','Q120':'M241','Q121':'M242','P122':'N44','L241':'M237','L242':'M238'}
def net(s):
    s=re.sub(r"\s+",' ',s).strip(" -.,;'"); s=re.sub(r'x+$','',s) if re.search(r'[^e]x+$',s) and not s.endswith(('eux','oix')) else s
    s=re.sub(r'\b(Tielt|Wingene|Ruddervoorde|Brugge|Zwevezele|Rudderv|Oostkamp|Ardooie?|Pittem|Koolskamp|Egem|Beveren Leie|St Kruis|Damme|OKE|oke)\b','',s).strip(' -.')
    s=re.sub(r"\((.*?)\)",r'\1',s) if re.search(r'\w\(\w+\)',s) else re.sub(r'\(.*?\)?$','',s)
    w=s.split(); o=[]
    for x in w:
        x=x.strip('.,'); 
        if not x: continue
        lo=x.lower()
        if lo in('n','k','m','l','h','x','j') and len(w)>1: continue
        if lo.startswith("d'"): x="D'"+x[2:].capitalize()
        elif lo in('i','ii','iii','iv','v'): x=lo.upper()
        else: x=x[0].upper()+x[1:].lower() if not re.search(r'[a-z][A-Z]',x) else x[0].upper()+x[1:]
        o.append(x)
    return ' '.join(o)
P={}
for l in open('namen.txt'):
    a,v,n,j=l.rstrip('\n').split('|'); b,d=j.split('-'); p=pers(a)
    P[a]=dict(id=a,cel=a,v=net(v),n=net(n),ruw=re.sub(r'[-_]{3,}|\s+',' ',p.raw).strip(),ob=b,od=d,g='',gp='',o='',op='',src=[],nota='')
R={}; X={}; WEG=[]
for f,m,k in K: R[k]=R.get(k) or []; R[k].append(dict(f=f,m=m,conf='D',src=[],nota=''))
def pl(s): return re.sub(r'\s*(JO PATTEEUW.*|\(vermoedelijk\)|Beroep:.*|\?)','',s or '').strip()
def dat(s):
    s=pl(s); m=re.match(r'((?:~+|ca|CA|ONG|voor|vóór|na|NA|VOR|CA)?\s*[\d.\-]*\d{4})(?:\s+in\s*(.*))?$',s)
    if not m: return '',''
    d=m[1].replace('.','-'); d=re.sub(r'^(~+|ca|CA|ONG)\s*','± ',d); d=re.sub(r'^(VOR|vóór)','voor',d); d=re.sub(r'^NA','na',d); d=re.sub(r'^00-(\d\d)-',r'\1-',d); d=re.sub(r'^00-00-','',d); d=re.sub(r'^00-','',d)
    return d,(m[2] or '').strip()
# automatisch: gezinnen van lanssens.be / patteeuw.com
PR=pickle.load(open('paren.pkl','rb'))
from gelijk import lijkt,jaar
AUTO=set()
for (f,m),(key,a,b,KK) in PR.items():
    s='LA' if key[0]=='l' else 'PA'
    for i,e in((f,a),(m,b)):
        if i not in P: continue
        q=P[i]; g,gp=dat(e['g']); o,op=dat(e['o'])
        q['auto']=(g,gp,o,op,s)
    x,xp=dat(e['x']) if e.get('x') else ('',''); 
    if x: X[(f,m)]=(x,xp,[s])
    for k,L in R.items():
        for r in L:
            if (r['f'],r['m'])==(f,m):
                c=pers(k) if k[0]!='?' else None
                hit=[e for e in KK if c and lijkt(c.raw,e['naam'])>.8 and (not c.b or not jaar(e['g']) or abs(jaar(e['g'])-c.b)<=12)]
                if hit: r['conf']='B'; r['src']=[s]
    for i,e in((f,a),(m,b)):   # ouders met naam vermeld op de gezinspagina
        for r in R.get(i,[]):
            nf,nm=e.get('vader'),e.get('moeder'); pf,pm=(pers(r[t]) if r[t][0] not in'-?' else None for t in'fm')
            if nf and pf and lijkt(pf.raw,nf)>.8 and (not nm or not pm or lijkt(pm.raw,nm)>.8) and r['conf']=='D': r['conf']='B'; r['src']=[s]
BAD=[]; EIND=[]; SR=[]
for l in open('namenfix.txt'):
    i,r=l.rstrip('\n').split(' ',1); v,n=r.split('|')
    if i in P: P[i]['v'],P[i]['n']=v,n
    else: BAD.append(l)
for l in open('corr.txt'):
    l=l.rstrip('\n')
    if not l.strip() or l[0]=='#': continue
    t=l[0]; F=[x.strip() for x in l[1:].split('|')]
    if t=='N':
        i=F[0]; P.setdefault(i,dict(id=i,cel='',v='',n='',ruw='',ob='',od='',g='',gp='',o='',op='',src=[],nota='',nieuw=1)); P[i]['v'],P[i]['n']=F[1],F[2]
    elif t=='D':
        i=F[0]
        if i not in P: BAD.append(l); continue
        q=P[i]; q['g'],q['gp'],q['o'],q['op']=F[1:5]; q['src']=[x for x in F[5].split(',') if x and x!='-']; q['nota']=F[6] if len(F)>6 else ''; q['hand']=1
    elif t=='!':
        for r in R[F[0]]: r['nota']=F[1]
    elif t=='S': SR.append((F[0],[x.strip() for x in F[1].split(',')]))
    elif t=='=': EIND.append((F[0],F[1],F[2]))
    elif t=='X':
        f,m=F[0].split(); X[(f,m)]=(F[1],F[2],F[3].split(','))+((F[4],) if len(F)>4 else ())
    elif t in'+-':
        a,k=F[0].split('>'); f,m=a.split(); k=k.strip()
        if t=='-':
            n=len(R.get(k,[])); L=[r for r in R.get(k,[]) if (r['f'],r['m'])!=(f,m)]
            if len(L)==n: BAD.append(l)
            R[k]=L; WEG.append((f,m,k,F[1]))
        else: R.setdefault(k,[]).append(dict(f=f,m=m,conf=F[1],src=[x for x in F[2].split(',') if x and x!='-'],nota=F[3] if len(F)>3 else ''))
# auto-gegevens invullen waar geen handmatige staan
for q in P.values():
    a=q.pop('auto',None)
    if a and not q.get('hand') and any(a[:4]): q['g'],q['gp'],q['o'],q['op']=a[:4]; q['src']=[a[4]]
# dubbels samenvoegen
al=lambda x:ALIAS.get(x,x)
R2={}
for k,L in R.items():
    for r in L:
        r['f'],r['m']=al(r['f']),al(r['m'])
        L2=R2.setdefault(al(k),[])
        same=[z for z in L2 if (z['f'],z['m'])==(r['f'],r['m'])]
        if same:
            if r['conf']<same[0]['conf']: same[0].update(r)
        else: L2.append(r)
R=R2
for a,b in ALIAS.items():
    if a in P and b in P:
        P[b].setdefault('ook',[]).append(a)
        if not P[b]['src'] and P[a]['src']: 
            for z in('g','gp','o','op','src'): P[b][z]=P[a][z]
        if not P[b]['ob'] and P[a]['ob']: P[b]['ob']=P[a]['ob']
        if not P[b]['od'] and P[a]['od']: P[b]['od']=P[a]['od']
# relaties waarvan ouder en kind in dezelfde bron staan
STAM={'CD','DB','VG','BC','GS','VO','JV','LA','PA','AD','WO','DD','NA','VT','CB','VD','DP'}
for k,L in R.items():
    for r in L:
        if r['conf']!='D' or k not in P: continue
        c=set(P[k]['src']); ou=[set(P[x]['src']) for x in(r['f'],r['m']) if x in P]
        g=set().union(*[c&o for o in ou]) if ou else set()
        if g&{'W','WA'}: r['conf'],r['src']='A',sorted(g&{'W','WA'})
        elif g&STAM: r['conf'],r['src']='B',sorted(g&STAM)
for i,s in SR:
    if i in P and not P[i]['src']: P[i]['src']=s
for k,c,n in EIND:
    for r in R[k]: r['conf'],r['nota']=c,n
meer={k:L for k,L in R.items() if len(L)>1}
def yr(s,alt):
    m=re.search(r'\d{4}',s or ''); return int(m[0]) if m else (int(alt) if alt.isdigit() and len(alt)==4 else None)
for q in P.values():
    q['jb'],q['jd']=yr(q['g'],q['ob']) if not(q.get('hand') and not q['g'] and q['nota']) else yr(q['g'],''),yr(q['o'],q['od']) if not(q.get('hand') and not q['o'] and q['nota']) else yr(q['o'],'')
# van Roger omhoog
GEN={}; 
def loop(i,g,pad,sosa):
    if i in('-','') or i[0]=='?': return
    if i in pad: print('KRING',i); return
    GEN.setdefault(i,[]).append((g,sosa))
    for r in R.get(i,[])[:1]:
        loop(r['f'],g+1,pad|{i},sosa*2); loop(r['m'],g+1,pad|{i},sosa*2+1)
loop('A204',1,set(),1)
if __name__=='__main__':
    print('niet verwerkt:',BAD); print('meer ouderparen:',{k:[(r['f'],r['m']) for r in L] for k,L in meer.items()})
    print('personen',len(P),'in boom',len(GEN),'generaties',max(g for L in GEN.values() for g,s in L))
    print('niet meer in de boom:',len([i for i in P if i not in GEN and i not in ALIAS]))
    c=Counter(r['conf'] for k,L in R.items() if k in GEN for r in L[:1]); print('zekerheid ouder-kind:',dict(c))
    fout=0
    for k,L in R.items():
        if k not in GEN: continue
        for r in L[:1]:
            for o,mx,rol in((r['f'],72,'vader'),(r['m'],50,'moeder')):
                if o not in P or k not in P: continue
                a,b=P[o],P[k]
                if a['jb'] and b['jb'] and not 16<=b['jb']-a['jb']<=mx: fout+=1; print(f"  {rol} {o} {a['v']} {a['n']} {a['jb']}-{a['jd']} > {k} {b['v']} {b['n']} {b['jb']}: {b['jb']-a['jb']} jaar [{r['conf']}]")
                if a['jd'] and b['jb'] and a['jd']<b['jb']-(1 if rol=='vader' else 0): fout+=1; print(f"  {rol} {o} {a['v']} {a['n']} +{a['jd']} voor geboorte {k} {b['v']} {b['n']} {b['jb']} [{r['conf']}]")
    for i in GEN:
        q=P[i]
        if q['jb'] and q['jd'] and not 0<=q['jd']-q['jb']<=100: fout+=1; print('  leeftijd',i,q['v'],q['n'],q['jb'],q['jd'])
    print('leeftijdsproblemen',fout)
    json.dump(dict(P=P,R={k:L for k,L in R.items()},X={f'{a}+{b}':v for (a,b),v in X.items()},WEG=WEG,GEN=GEN,BR=BR),open('kern.json','w'),ensure_ascii=False,indent=0)
