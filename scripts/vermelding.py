"""Wat er op de site bij staat over hoe Roger het opschreef.
Victors regel (28 dec 2026): een gewone fout, zoals een tikfout, een andere spelling of een jaartal dat intussen
in een akte gevonden is, wordt gewoon rechtgezet en niet vermeld. Wat iets vertelt, blijft: een andere naam,
bronnen die elkaar tegenspreken, of iets dat enkel Roger heeft. Het werkbestand in documenten/ houdt alles bij."""
import re,unicodedata
from difflib import SequenceMatcher

# tikfouten en kleine letters in namen van de adel
NET=[(r'\bdochte\b','dochter'),(r'\bWest falen\b','Westfalen'),(r'\bdee bourbourg\b','de Bourbourg'),(r'\ben teisterbant\b','en Teisterbant'),(r'\bvander (?=[A-Z])','Vander '),(r'\s*- o ke$| - c$|\bof (?=[Ss]aksen)',''),(r'\bHenrI\b','Henri'),
 (r'\b(va|ven|vOn) (?=[A-Zt])','van '),(r'\bGent van van\b','Gent van'),(r'\bLompmbardije\b|\bLombarije\b','Lombardije'),(r'\bAuxerrre\b','Auxerre'),(r'\bThierrry\b','Thierry'),(r'\bDesideriuss\b','Desiderius'),(r'\bNeusstrie\b','Neustrie'),(r'\bHengouwen\b','Henegouwen'),
 (r'\bHaspeng(aouw|auw|au)\b','Haspengouw'),(r'\bRouergeue\b','Rouergue'),(r'\bTherouranne\b|\bTheouanne\b','Therouanne'),(r'\bClothhilde\b|\bClothide\b','Clothilde'),(r'\bCungonde\b','Cunegonde'),(r'\bWisssock\b','Wissocq'),(r'\bWissocqc\b|\bWissock\b','Wissocq'),(r'\bTourvile\b','Tourville'),(r'\bBayeu\b','Bayeux'),(r'\bDreu\b','Dreux'),(r'\bCarcasonne\b','Carcassonne'),(r'\bRheims\b','Reims'),(r'\bPannonnie\b','Pannonie'),(r'\bPgilles\b','Gilles'),(r'\bvaderv\b.*$',''),(r'\bGertrud e\b','Gertrude'),(r'Eysteeinssonde\b','Eysteinsson de'),(r'\ben schoten\b','en Schoten'),(r'\bWomsgau\b','Wormsgau'),(r'\bde Foi\b','de Foix'),(r'\bBaudoin\b|\bBauduin\b','Baudouin'),(r'\bSinte Aldegonde\b|\bSinte aldegonde\b','Sainte Aldegonde')]
KLEIN_=re.compile(r'\b(artois|losschaert|teisterbant|aldegonde|elichgau|friuli|winoch|saint|verica|clodius|apolinares|selifon|gilbert|ingelram|lothaire|hugues|louis|balthes|rasse|thuringen|saksen|ludolf|merovingien|carolingien)\b')
def net(n):
    for a,b in NET: n=re.sub(a,b,n)
    return KLEIN_.sub(lambda m:m[0].capitalize(),n).strip(' ,-')

ZELFDE='''bourgogne bourgondie burgundy bourgogn|flandre flandres vlaanderen flanders flandern|saxe saksen sachsen saxony|baviere beieren bayern bavaria|paris parijs|france frankrijk franken francs franks francie|bretagne bretonnie brittany|plaisance piacenza|namur namen|hainaut henegouwen hainault hennegau|louvain leuven lowen|tournai doornik|cambrai kamerijk|boulogne bonen|normandie normandy|lorraine lotharingen|alsace elzas elsass|aquitaine aquitanie|autriche oostenrijk|angleterre engeland england|ecosse schotland|souabe zwaben schwaben swabia|neustrie neustrien neusstrie|austrasie austrasien|thuringe thuringen thuringia|lombardije longobarden langobarden lombardie|cologne keulen koln|treves trier|mayence mainz|hesbaye haspengouw haspengau haspengauw|gand gent|bruges brugge|courtrai kortrijk|lille rijsel|liege luik|limbourg limburg|luxembourg luxemburg|hollande holland|mons bergen|provence provenza|wisigoths wisigoten visigoten|ostrogoths ostrogoten|angouleme engoleme|charles karel karl carolus|louis lodewijk ludwig|guillaume willem wilhelm william|baudouin boudewijn balduin baldwin|thierry dirk diederik theodoric dietrich theoderich|henri hendrik heinrich henry|jean jan johannes john|hugues hugo hugh|gauthier walter wouter gautier|gerard gerhard|raoul rodolphe rudolf rudolph|pierre pieter petrus|philippe filips|mathilde mechtild machteld|marguerite margaretha margareta|jeanne johanna|geoffroy godfried gottfried godefroy geoffroi|regnier reinier reginar rainier|arnoul arnulf arnold arnould|eudes odo|gilbert giselbert gislebert|etienne stefan|renaud reinoud reinald|louise lodewijka|martel hamer|pieux vrome|chauve kale|begue stotteraar|gros dikke|grand grote|foulques fulco folko|roi koning|comte graaf graf|ermengarde irmgard ermentrude'''
GROEP={w:g.split()[0] for g in ZELFDE.split('|') for w in g.split()}
KLEIN=set('de du des d di da van von of der den the la le les l i ii iii iv v vi vii viii ix x n en et et een zoon dochter graaf graf comte comtesse gravin koning heer seigneur saint sainte sint st sante heilige v uit met te ten ter zu dit zum'.split())
def kern(s):
    s=unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('ø','o').replace('ð','d')); s=re.sub(r'[\u0300-\u036f]','',s)
    U=[]
    for w in re.findall(r'[a-z]{2,}',s):
        if w in KLEIN: continue
        w=GROEP.get(w,w)
        for a,b in(('chs','ks'),('sch','s'),('ph','f'),('th','t'),('ch','k'),('c','k'),('y','i'),('ij','i'),('w','v'),('h','')): w=w.replace(a,b)
        U.append(re.sub(r'(.)\1','\\1',w))
    return U
gelijk=lambda a,b:a==b or SequenceMatcher(None,a,b).ratio()>=.6 or (min(len(a),len(b))>3 and (a in b or b in a))
def andere_namen(naam,ruw,net=lambda s:s):
    "de namen die Roger er ook voor heeft en die echt anders zijn, niet enkel anders gespeld"
    gezien,U=kern(naam),[]
    for a in ruw.split(' / '):
        a=net(re.sub(r'\s+,\s*',', ',re.sub(r'\s+',' ',a)).strip(' ,;-'))
        k=kern(a)
        if k and any(not any(gelijk(w,g) for g in gezien) for w in k): U.append(a); gezien+=k
    return U

FOUT=re.compile(r"""^(Roger\ had\ (het\ juiste\ jaar|de\ juiste\ dag|geen\ data|enkel\ het\ jaar)|dit\ had\ Roger\ nog\ niet|Doop\ in\ Ruddervoorde\ op\ dezelfde\ dag\ als\ Roger|De\ generatie\ die\ Roger\ miste|Roger\ liet\ de\ moeder\ open|Zijn\ moeder\ is\ van\ 1659|Mogelijk\ is\ dat\ zijn\ eerste|Roger\ gaf\ hem\ het\ geboortejaar
 |Roger\ (noteerde|gebruikte)\b.*\b(maar\ dat\ (is|was)|dat\ is\ ongeveer|dat\ kan\ enkel|het\ sterfjaar\ van|geboortejaar\ van)
 |Rogers\ [\d-]+\ (is|zijn|kan|horen)\b|een\ andere\ cel\ van\ Roger\ geeft|Bij\ Roger\ ")""",re.X|re.I)
JAAR=re.compile(r'^Roger (?:noteerde|had) (als overlijden |de |\+ ?)?([\d-]+)\b',re.I)
def nota_site(nota,geb,ov):
    "laat de zinnen weg die enkel zeggen dat Roger een fout maakte die intussen rechtgezet is"
    U=[]
    for zin in re.split(r'(?<!ca)\. (?=[A-Z"])',nota):
        D=[]
        for d in zin.rstrip('.').split('; '):
            m=JAAR.match(d); dood=bool(m and m[1] and '+' in m[1] or 'overl' in d or 'sterf' in d)
            heeft=(ov if dood else geb)
            if m and re.fullmatch(r'\d{3,4}-\d{3,4}',m[2]): heeft=geb and ov
            exact=lambda x:bool(re.fullmatch(r'(\d\d-)?(\d\d-)?\d{4}',x or ''))
            # een tikfout zegt nooit iets, een verklaarde vergissing enkel als er nu geen datum staat
            if re.match(r'Roger typte\b',d) or FOUT.match(d) and heeft: continue
            if re.fullmatch(r'(Geboorte|Overlijdens)akte \d+',d) and re.search(r'(?<!^)akte '+d.split()[-1]+r'\b',nota.replace(d,'',1)): continue
            if m and exact(heeft): continue
            D.append(d)
        if D: D[0]=D[0][:1].upper()+D[0][1:]; U.append('; '.join(D))
    return '. '.join(U)

WISSEL=re.compile(r'Roger noteerde (.+?) als (?:vader|moeder), Wikidata geeft (.+)$')
def zelfde_ouder(zin):
    "Roger en Wikidata bedoelen dezelfde persoon, enkel anders gespeld"
    m=WISSEL.match(zin)
    if not m: return False
    a,b=kern(m[1]),kern(m[2]); rom=lambda s:re.findall(r'\b[IVX]+\b',s)
    kort,lang=sorted((a,b),key=len)
    return bool(kort) and all(any(w==g or SequenceMatcher(None,w,g).ratio()>.72 for g in lang) for w in kort) and (rom(m[1])==rom(m[2]) or not rom(m[1]) or not rom(m[2]))
def nota_adel(nota): return '. '.join(z[:1].upper()+z[1:] for z in (q.rstrip('.') for q in re.split(r'\. (?=[A-Zd])',nota)) if z and not zelfde_ouder(z))
