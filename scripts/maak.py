# maakt alles opnieuw uit gegevens/ en opa/: python3 scripts/maak.py [site|alles]
# "site" maakt personen.js en het GEDCOM-bestand (met Node), "alles" ook het Excel-bestand, het rapport, de poster, de iconen en het deelbeeld (daarvoor zijn openpyxl, Node en Playwright nodig)
import os,shutil,subprocess,sys,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W=tempfile.mkdtemp(); os.chdir(W)
for m in('scripts','gegevens'): shutil.copytree(f'{R}/{m}',W,dirs_exist_ok=True)
def doe(*a,**k):
    print('>',*a[1:]); subprocess.run(a,check=True,**k)
doe('python3','inlezen.py',R+'/opa/stamboom-2025-versie-7.xlsx')
for s in('build','adelnet','adelwd','heel','maaksite'): doe('python3',s+'.py',stdout=open(s+'.log','w'))
for f in('kern.json','adelnet.json','adelwd.json','heel.json'): shutil.copy(f,f'{R}/gegevens/{f}')
shutil.copy('personen.js',R); doe('node',R+'/scripts/gedcom.js')
if 'alles' in sys.argv:
    node=dict(cwd=W,env={**os.environ,'NODE_PATH':subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()})
    os.makedirs('uit',exist_ok=True); doe('python3','xl.py'); shutil.copy('uit/Stamboom Caerels nagekeken.xlsx',f'{R}/documenten/stamboom-caerels-nagekeken.xlsx')
    shutil.copytree(R+'/fonts','fonts'); shutil.copy(R+'/style.css',W); doe('python3','rapport.py'); doe('node','rapport-pdf.js',f'{R}/documenten/stamboom-caerels-rapport.pdf',**node)
    srv=subprocess.Popen(['python3','-m','http.server','4399','-d',R],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try: doe('node','poster.js',f'{R}/documenten/stamboom-caerels-poster.pdf',**node); doe('node',f'{R}/scripts/beeldmerk.js',**node)
    finally: srv.terminate()
shutil.rmtree(W); print('Klaar. Verhoog ?v= bij personen.js in index.html.')
