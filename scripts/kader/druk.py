# RGB van Chrome naar een drukbestand: CMYK (FOGRA39), 3 mm afloop, snijformaat A0. python3 druk.py licht|donker <FOGRA39L_coated.icc>
# Het profiel zit in het pakket colord-data (Debian, Ubuntu). Leest rgb-<versie>.pdf uit kader.js, nodig: pypdf en Pillow.
import sys,re,pypdf
from pypdf.generic import *
from PIL import Image,ImageCms
m=sys.argv[1];ICC=sys.argv[2];MM=72/25.4;
tr=ImageCms.buildTransform(ImageCms.createProfile('sRGB'),ICC,'RGB','CMYK',renderingIntent=1,flags=0x2000)
vast={(0,0,0):(0,0,0,1),(27,23,17):(.4,.4,.4,1),(27,22,18):(0,0,0,1),(102,92,82):(0,0,0,.72),(163,154,143):(0,0,0,.42)} if m=='licht' else {(0,0,0):(0,0,0,1)}
def om(rgb):
    k=tuple(round(float(v)*255) for v in rgb)
    if k in vast:return vast[k]
    c=[v/255 for v in ImageCms.applyTransform(Image.new('RGB',(1,1),k),tr).getpixel((0,0))]
    return tuple(0 if v<.008 else round(v,3) for v in c)
kl={}
def zet(d):
    def f(x):
        k=tuple(x.group(i).decode() for i in(1,2,3));c=kl.setdefault(k,om(k));return(' '.join(f'{v:g}' for v in c)+(' k' if x.group(4)==b'rg' else ' K')).encode()
    return re.sub(rb'(?<![\w.])([\d.]+) ([\d.]+) ([\d.]+) (rg|RG)\b',f,d)
r=pypdf.PdfReader(f'rgb-{m}.pdf');w=pypdf.PdfWriter();w.append(r,pages=(0,1));p=w.pages[0]
W,H=1195*MM,847*MM;y0=float(p.mediabox.height)-H
s=DecodedStreamObject();s.set_data(b'1 0 0 1 0 %.4f cm\n'%-y0+zet(p.get_contents().get_data()));p[NameObject('/Contents')]=w._add_object(s.flate_encode())
assert not p['/Resources'].get('/XObject'),'nog objecten met eigen kleuren'
for g in p['/Resources']['/ExtGState'].values():
    g=g.get_object();assert g.get('/ca',1)==1 and g.get('/CA',1)==1 and g.get('/SMask','/None')=='/None',g
box=lambda a:RectangleObject([a*MM,a*MM,W-a*MM,H-a*MM])
p.mediabox=box(0);p.cropbox=box(0);p.bleedbox=box(0);p.trimbox=box(3);p.artbox=box(3)
if '/Group' in p:del p['/Group']
w._root_object[NameObject('/OutputIntents')]=ArrayObject([DictionaryObject({NameObject('/Type'):NameObject('/OutputIntent'),NameObject('/S'):NameObject('/GTS_PDFX'),NameObject('/OutputConditionIdentifier'):TextStringObject('FOGRA39'),NameObject('/RegistryName'):TextStringObject('http://www.color.org'),NameObject('/Info'):TextStringObject('Coated FOGRA39 (ISO 12647-2:2004)')})])
w.metadata=None;w.add_metadata({'/Title':'Stamboom Caerels, A0','/Trapped':'/False'})
uit=f'stamboom-caerels-A0-{m}-druk.pdf';w.write(uit)
print(uit,'hoogste inkt %d%%'%max(100*sum(c) for c in kl.values()));[print(' ',k,c) for k,c in kl.items()]
