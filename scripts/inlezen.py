# leest het Excel-bestand van Roger in: python3 inlezen.py ../opa/stamboom-2025-versie-7.xlsx -> d.pkl (± 1 minuut)
# het bestand heeft een miljoen lege cellen, dus rechtstreeks uit de xml en niet met openpyxl
import re,sys,pickle,zipfile
from lxml import etree
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z=zipfile.ZipFile(sys.argv[1]); ss=[]
for _,e in etree.iterparse(z.open('xl/sharedStrings.xml'),tag=N+'si'):
    ss.append(''.join(t.text or '' for t in e.iter(N+'t'))); e.clear()
cells={}
for _,e in etree.iterparse(z.open('xl/worksheets/sheet1.xml'),tag=N+'row'):
    r=int(e.get('r'))
    for c in e:
        v=c.find(N+'v'); i=c.find(N+'is'); t=c.get('t'); val=v.text if v is not None else None
        if t=='s' and val is not None: val=ss[int(val)]
        elif i is not None: val=''.join(x.text or '' for x in i.iter(N+'t'))
        elif t in(None,'n') and val is not None: val=float(val); val=int(val) if val==int(val) else val
        if val is not None: cells.setdefault(r,{})[re.match('[A-Z]+',c.get('r')).group()]=val
    e.clear()
    while e.getprevious() is not None: del e.getparent()[0]
cells={r:{c:v for c,v in d.items() if isinstance(v,str)} for r,d in cells.items()}
pickle.dump(cells,open('d.pkl','wb')); print(sum(map(len,cells.values())),'cellen met tekst')
