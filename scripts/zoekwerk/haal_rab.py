# haalt per familienaam de publieke zoekresultaten op, 10 s wachttijd (Crawl-delay in robots.txt)
import subprocess,sys,time,os,re
U={'BSH':'/nl/node/41','BSO':'/nl/node/70','BSG':'/nl/Burgerlijke_Stand_Geboorten_Lijst','PRD':'/nl/node/62','PRH':'/nl/node/66','PRB':'/nl/node/58'}
for l in open(sys.argv[1]):
    l=l.strip()
    if not l: continue
    k,n=l.split(' ',1); f=f'web/rab/{k}_{re.sub("[^A-Za-z]","",n)}.html'
    if os.path.exists(f) and os.path.getsize(f)>8000: continue
    t=time.time()
    r=subprocess.run(['curl','-sSL','-m','100','-o',f,'--data-urlencode','naam='+n,'https://www.vrijwilligersrab.be'+U[k],'-w','%{http_code} %{size_download}'],capture_output=True,text=True)
    print(k,n,r.stdout,r.stderr.strip()[:80],round(time.time()-t),flush=True); time.sleep(10)
