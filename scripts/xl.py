import json
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as CL
D=json.load(open('kern.json')); P,R,G,X,BR,WEG=D['P'],D['R'],D['GEN'],D['X'],D['BR'],D['WEG']
F='Arial'; ink='2B2622'; kop=PatternFill('solid',fgColor='5B2333'); licht=PatternFill('solid',fgColor='F4EFEA')
ZK={'A':('register of akte','D9E8D3'),'B':('andere stamboom','E6EFD9'),'C':('waarschijnlijk','FBEFCB'),'D':('enkel opa','F1ECE6'),'E':('onjuist','F3D3CF')}
nm=lambda i:(P[i]['v']+' '+P[i]['n']).strip() if i in P else ''
kind={}
for k,L in R.items():
    if k in G:
        for o in(L[0]['f'],L[0]['m']):
            if o in P: kind.setdefault(o,[]).append(k)
def bron(s): return '; '.join(BR[x][0] for x in s if x in BR)
def opaj(q):
    o=q['ruw']; return o
def geb(q): return q['g'] or (q['ob'] if q['ob'] and q['jb'] else '')
def ovl(q): return q['o'] or (q['od'] if q['od'] and q['jd'] else '')
def hoogte(T,br,pt=10):
    n=1
    for t,b in zip(T,br):
        k=max(1,int(b*1.02)-1); r=0
        for d in t.split('\n'):
            l=0; r+=1
            for wd in d.split(' '):
                if l and l+1+len(wd)>k: r+=1; l=len(wd)
                else: l+=len(wd)+(1 if l else 0)
        n=max(n,r)
    return n*13.2+3
wb=Workbook()
def blad(t,kols,rijen,br,filt=True,wrap=True,hoog=None):
    w=wb.create_sheet(t); w.append(kols)
    for c in w[1]: c.font=Font(name=F,bold=True,color='FFFFFF',size=10); c.fill=kop; c.alignment=Alignment(vertical='center',wrap_text=True)
    w.row_dimensions[1].height=30
    for r in rijen: w.append(r)
    for row in w.iter_rows(min_row=2):
        for c in row: c.font=Font(name=F,size=10,color=ink); c.alignment=Alignment(vertical='top',horizontal='left',wrap_text=wrap)
    for i,b in enumerate(br,1): w.column_dimensions[CL(i)].width=b
    for row in w.iter_rows(min_row=2):
        w.row_dimensions[row[0].row].height=hoogte([str(c.value or '') for c in row],br)
    w.freeze_panes='A2'
    if filt: w.auto_filter.ref=f'A1:{CL(len(kols))}{w.max_row}'
    w.page_setup.orientation='landscape'; w.page_setup.fitToWidth=1; w.page_setup.fitToHeight=0; w.sheet_properties.pageSetUpPr.fitToPage=True; w.print_title_rows='1:1'
    return w
def kleur(w,kol):
    for r in range(2,w.max_row+1):
        c=w.cell(r,kol)
        for z,(t,h) in ZK.items():
            if c.value and str(c.value).startswith(t): c.fill=PatternFill('solid',fgColor=h)
# --- alle voorouders
O=sorted(G,key=lambda i:(G[i][0][0],G[i][0][1])); NR={i:G[i][0][1] for i in O}
rij=[]
for i in O:
    q=P[i]; g,s=G[i][0]; r=(R.get(i) or [None])[0]; x=None
    for key,v in X.items():
        a,b=key.split('+')
        if i in(a,b) and any(k in kind.get(a if a in P else b,[]) for k in kind.get(i,[None])): x=v
    huw=(x[0]+(' '+x[1] if x[1] else '')) if x else ''
    rij.append([s,g,q['n'],q['v'],geb(q),q['gp'],ovl(q),q['op'],huw,nm(kind[i][0]) if i in kind else '',NR.get(kind[i][0]) if i in kind else None,
      nm(r['f']) if r else '',nm(r['m']) if r else '',ZK[r['conf']][0] if r else '',bron(q['src']) or 'enkel opa',q['nota'],'nieuw' if q.get('nieuw') else q['cel'],'' if q.get('nieuw') else q['ruw'],', '.join(str(z) for _,z in G[i][1:])])
W1=blad('Alle voorouders',['Nr.','Gen.','Familienaam','Voornaam','Geboren','Plaats','Overleden','Plaats','Huwelijk','Kind in de lijn','Nr. kind','Vader','Moeder','Zekerheid van de ouders','Bron van de gegevens','Opmerking','Cel bij opa','Wat opa schreef','Ook als nr.'],rij,[8,6,18,22,14,16,14,16,22,24,8,24,24,17,34,46,9,34,12])
kleur(W1,14)
# --- rechte lijn
lijn=[];i='A204'
while i in P:
    q=P[i]; r=(R.get(i) or [None])[0]; vr=[m for m in P if any(L[0]['f']==i and L[0]['m']==m for k,L in R.items() if k in G)]
    x=next((v for key,v in X.items() if key.split('+')[0]==i),None)
    part=nm(vr[0]) if vr else ''
    lijn.append([len(lijn)+1,nm(i),geb(q),q['gp'],ovl(q),q['op'],part,(x[0]+' '+x[1]).strip() if x else '',ZK[r['conf']][0] if r else 'verder onbekend',bron(q['src']) or 'enkel opa',q['nota']])
    i=r['f'] if r and r['f'] in P else ''
W2=blad('Rechte lijn Caerels',['Gen.','Naam','Geboren','Plaats','Overleden','Plaats','Gehuwd met','Huwelijk','Zekerheid van zijn ouders','Bron','Opmerking'],lijn,[6,28,14,16,14,28,32,24,20,40,60],filt=False); kleur(W2,9)
# --- wijzigingen
w=[]
def jr(s): return s if s else '-'
for i in O:
    q=P[i]
    if q.get('nieuw'): continue
    if not(q['src'] or q['nota']): continue
    for a,b,v,t in(('ob','jb',geb(q),'geboren'),('od','jd',ovl(q),'overleden')):
        o=q[a]; oj=int(o) if o.isdigit() else None
        if oj and q[b]!=oj: w.append([q['cel'],nm(i),t,o,v or 'onbekend',abs(oj-q[b]) if q[b] else None,q['nota'] or ('de bron geeft een ander jaar' if q['src'] else ''),bron(q['src'])])
        elif not oj and v and q['src']: w.append([q['cel'],nm(i),t,jr(o),v,None,'aangevuld',bron(q['src'])])
w.sort(key=lambda r:(r[6]=='aangevuld',-(r[5] or 0)))
W3=blad('Gewijzigde jaartallen',['Cel bij opa','Persoon','Gegeven','Bij opa','Nu','Verschil in jaren','Reden','Bron'],w,[10,30,12,12,18,11,64,44])
# --- verwantschappen
z=[]
for f,m,k,why in WEG:
    if '?' in f+m+k or why.startswith(('vervangen','dubbel','dezelfde persoon','dezelfde vader')): continue
    n=(R.get(k) or [None])[0]; nieuw=(' en '.join(x for x in(nm(n['f']),nm(n['m'])) if x)) if n else 'onbekend'
    z.append([nm(k),k,' en '.join(x for x in(nm(f),nm(m)) if x),nieuw,ZK[n['conf']][0] if n else '',why,bron(n['src']) if n else ''])
W4=blad('Verkeerde ouders',['Kind','Cel','Ouders bij opa','Ouders nu','Zekerheid','Waarom','Bron'],z,[28,8,38,38,17,70,40]); kleur(W4,5)
# --- nieuwe voorouders
nw=[[NR[i],G[i][0][0],nm(i),geb(P[i]),P[i]['gp'],ovl(P[i]),P[i]['op'],nm(kind[i][0]) if i in kind else '',ZK[(R[kind[i][0]][0]['conf'])][0] if i in kind else '',bron(P[i]['src']) or bron(R[kind[i][0]][0]['src']),P[i]['nota'] or R[kind[i][0]][0]['nota']] for i in O if P[i].get('nieuw')]
W5=blad('Nieuwe voorouders',['Nr.','Gen.','Naam','Geboren','Plaats','Overleden','Plaats','Vader of moeder van','Zekerheid','Bron','Opmerking'],nw,[8,6,28,14,18,14,20,28,17,40,60]); kleur(W5,9)
# --- uit de boom
uit=sorted([i for i in P if i not in G and i not in('O118','O119','P119','P120','Q120','Q121','P122','L241','L242') and P[i]['cel']],key=lambda i:(P[i]['cel'][0],int(P[i]['cel'][1:])))
W6=blad('Niet langer voorouder',['Cel bij opa','Persoon','Wat opa schreef'],[[P[i]['cel'],nm(i),P[i]['ruw']] for i in uit],[12,34,60])
# --- open vragen
V=[l.rstrip('\n').split('|') for l in open('vragen.txt') if l.strip()]
ZT=json.load(open('zijtakken.json')); nmz=lambda i:(P[i]['v']+' '+P[i]['n']).strip()
W6b=blad('Broers en zussen',['Nr. kind in de boom','Vader','Moeder','Kind','Datum','Plaats','Bron','In de rechte lijn'],[[u['nr'],nmz(u['f']),nmz(u['m']),k['v'],k['d'],k['pl'],k['soort']+(' '+k['nr'] if k['nr'] else ''),'ja' if k['lijn'] else ''] for u in ZT for k in u['kinderen']],[12,30,32,30,14,28,20,12])
W7=blad('Akten om op te vragen',['Prioriteit','Akte','Waar','Wat ze beslist'],V,[10,56,44,80],filt=False)
# --- wat niet te bevestigen was
import nog
W7b=blad('Nog te bevestigen',['Soort','Nr.','Gen.','Persoon','Leven','Ouders volgens opa','Voorouders die eraan hangen','Nog te bewijzen?','Waar zoeken','Opmerking'],[[('ouders onbekend' if r[0]=='gat' else r[0])]+r[1:5]+[r[5] or 'leeg: niemand bekend']+r[6:] for r in nog.schakels+nog.gaten],[16,8,6,28,24,40,14,18,48,56]); kleur(W7b,1)
# --- bestand
B=[l.rstrip('\n').split('|') for l in open('bestand.txt') if l.strip()]
W8=blad('Het bestand van opa',['Onderdeel','Vaststelling'],B,[34,130],filt=False)
import adeltel
W9=blad('Adel en oudheid',['Periode','Mensen','Ouders bekend','Ook elders gevonden','Toelichting'],adeltel.rij,[20,10,12,14,120],filt=False)
HN=adeltel.N; HX={x['k']:x for x in HN}
ZA={**{k:v[0] for k,v in ZK.items()},'B':'ook in een andere bron','-':'onbekend'}
hn=lambda k:'' if not k or k not in HX else (HX[k]['v']+' '+HX[k]['n']).strip()
AR=sorted([x for x in HN if x['a']],key=lambda x:(-x['j'],x['n']))
W9b=blad('Adel, persoon per persoon',['Cel bij opa','Naam','Geboren','Overleden','Vader','Moeder','Zekerheid ouders','Zo stond het bij opa','Opmerking','Wikidata'],[[x['cel'] if not x['cel'].startswith('wd') else 'nieuw',x['n'],x['b'] or '',x['d'] or '',hn(x['f']),hn(x['m']),ZA[x['z']] if len(x['z'])<2 else f"vader: {ZA[x['z'][0]]}, moeder: {ZA[x['z'][1]]}",x['raw'] if x['raw']!=x['n'] else '',x['onota'] or '',('https://www.wikidata.org/wiki/'+x['q']) if x['q'] else ''] for x in AR],[11,34,9,10,34,34,16,36,60,40])
W9c=blad('Adel, andere ouders',['Cel bij opa','Kind','Welke ouder','Bij opa','Volgens Wikidata'],[[l[0],l[1],'vader' if l[2]=='f' else 'moeder',l[3],l[4]] for l in adeltel.AW['LOG']],[11,40,12,44,44])
W10=blad('Bronnen',['Bron','Adres'],[[n,u] for n,u in sorted(BR.values())],[62,80],filt=False)
# --- leeswijzer
L=wb.active; L.title='Leeswijzer'; L.column_dimensions['A'].width=34; L.column_dimensions['B'].width=100
def r(a,b='',v=False,s=10):
    L.append([a,b]); n=L.max_row
    L.cell(n,1).font=Font(name=F,bold=True,size=s,color=ink); L.cell(n,2).font=Font(name=F,size=10,bold=v,color=ink)
    for c in(1,2): L.cell(n,c).alignment=Alignment(vertical='top',wrap_text=True,horizontal='left')
    return n
r('Stamboom Caerels: het nagekeken familiedeel','',s=14); r('Opgemaakt','28 december 2026, op basis van "version 7" van opa Roger. Zijn eigen bestand is nergens gewijzigd.'); r('')
r('Aantal voorouders',f"=COUNTA('Alle voorouders'!C2:C{W1.max_row})-1"); r('Waarvan nieuw gevonden',f"=COUNTIF('Alle voorouders'!Q2:Q{W1.max_row},\"nieuw\")")
r('Ouderparen uit register of akte',f"=COUNTIF('Alle voorouders'!N2:N{W1.max_row},\"register of akte\")"); r('Ouderparen in andere stamboom',f"=COUNTIF('Alle voorouders'!N2:N{W1.max_row},\"andere stamboom\")"); r('Ouderparen waarschijnlijk',f"=COUNTIF('Alle voorouders'!N2:N{W1.max_row},\"waarschijnlijk\")"); r('Ouderparen enkel bij opa',f"=COUNTIF('Alle voorouders'!N2:N{W1.max_row},\"enkel opa\")"); r('')
r('De bladen','',s=12)
for a,b in(('Alle voorouders','Elke voorouder één keer, van Roger omhoog. Vader heeft altijd dubbel het nummer van zijn kind, moeder dat nummer plus één. Zo vind je iedereen: de vader van nr. 12 is nr. 24, de moeder nr. 25.'),('Rechte lijn Caerels','Enkel de vaders met de naam Caerels, van Roger terug.'),('Gewijzigde jaartallen','Wat opa schreef, wat het nu is en waarom. Onderaan wat enkel werd aangevuld.'),('Verkeerde ouders','Verwantschappen die niet kunnen kloppen of door een bron worden tegengesproken.'),('Nieuwe voorouders','Wie nog niet (of niet op die plaats) in het bestand van opa stond.'),('Niet langer voorouder','Wie bij opa in de boom staat, maar er door een correctie uit valt.'),('Broers en zussen','De kinderen die de index op de akten bij een ouderpaar uit de boom noemt. De lijst is niet volledig, want niet elke parochie staat in de index.'),('Nog te bevestigen','Alles wat ik niet kon controleren: de schakels die enkel opa heeft, de waarschijnlijke, en de lege plaatsen. Bovenaan staat waar de meeste voorouders aan hangen.'),('Akten om op te vragen','De documenten die de open vragen beslissen, met waar je ze vindt.'),('Het bestand van opa','Hoe de Excel werkt en wat er technisch mis mee is.'),('Adel en oudheid','Hoeveel mensen er per periode in het grote deel vóór 1500 staan, en van hoeveel de ouders ook elders gevonden zijn.'),('Adel, persoon per persoon','Elke persoon uit de adel en de oudheid één keer, met zijn ouders en de link naar Wikidata.'),('Adel, andere ouders','Waar Wikidata een andere vader of moeder geeft dan opa.'),('Bronnen','Alle geraadpleegde stambomen en registers.')): r(a,b)
r(''); r('Zekerheid','',s=12)
for z,t in(('A','Een akte noemt ouders en kind samen: een parochieregister, een wezenakte of een akte van de burgerlijke stand. De meeste las ik in de index op die akten, niet op de scan zelf.'),('B','Een andere, uitgewerkte stamboom geeft dezelfde ouders. Let op: genealogen nemen van elkaar over, dus dit is steun en geen bewijs.'),('C','Tijd, plaats en namen passen, maar het beslissende document ontbreekt.'),('D','Enkel opa noteerde dit. Er is geen bevestiging gevonden en ook geen tegenspraak. Niets daarvan is geschrapt omdat het onbevestigd is: het blijft staan, met dit label.')):
    n=r(ZK[z][0],t); L.cell(n,1).fill=PatternFill('solid',fgColor=ZK[z][1])
r(''); r('Notatie','± betekent rond dat jaar. Datums staan als dag-maand-jaar. "Cel bij opa" is de plaats in zijn Excel, zodat je altijd kunt terugkijken.')
L.sheet_view.showGridLines=False
L.page_setup.orientation='landscape'; L.page_setup.fitToWidth=1; L.page_setup.fitToHeight=1; L.merge_cells('A1:B1'); L.sheet_properties.pageSetUpPr.fitToPage=True
L.row_dimensions[1].height=24
for n in range(2,L.max_row+1): L.row_dimensions[n].height=max(hoogte([str(L.cell(n,1).value or ''),str(L.cell(n,2).value or '') if not str(L.cell(n,2).value or '').startswith('=') else ''],[34,100]),L.cell(n,1).font.size*1.5)
for s in wb: s.page_setup.paperSize=9
wb.move_sheet('Rechte lijn Caerels',-1)
wb.properties.creator='Stamboom Caerels'; wb.properties.title='Stamboom Caerels, nagekeken'
wb.save('uit/Stamboom Caerels nagekeken.xlsx')
print({s.title:s.max_row-1 for s in wb})
