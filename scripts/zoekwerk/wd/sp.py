import subprocess,csv,io,time,sys
UA='genealogy-check/1.0 (personal family tree comparison)'
def sparql(q,tries=5,t=70):
    for k in range(tries):
        r=subprocess.run(['curl','-s','-m',str(t),'-A',UA,'-H','Accept: text/csv','-w','\n%{http_code}','--data-urlencode','query='+q,'https://query.wikidata.org/sparql'],capture_output=True,text=True)
        body,code=r.stdout.rsplit('\n',1)
        if code=='200' and 'TimeoutException' not in body: return list(csv.DictReader(io.StringIO(body)))
        print('poging',k,code,body[:150].replace('\n',' '),file=sys.stderr); time.sleep(8*(k+1))
    raise SystemExit('mislukt')
