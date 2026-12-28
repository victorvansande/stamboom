# bewaart uit de grote Wikidata-bestanden enkel wat adelwd.py nodig heeft (wd/ -> gegevens/wd/)
import json,sys,os,io,contextlib
with contextlib.redirect_stdout(io.StringIO()): import adelwd as a
uit=sys.argv[1]; os.makedirs(uit,exist_ok=True); rd=lambda f:json.load(open('wd/'+f))
S=set(a.M.values())|a.VRIJ|{k for k in a.bereik if k[0]=='Q'}; S|={p for q in list(S) if q in a.F for s in 'fm' for p in a.F[q][s]}
# de weg van elke gevraagde persoon omlaag naar iemand die opa al had
for q in [p for v in a.VRIJ if v in a.F for s in 'fm' for p in a.F[v][s] if a.AF.get(p,99)<=4]:
    r=[q]
    while r:
        x=r.pop(); S.add(x); r+=[c for t in 'fm' for c in a.F.get(x,{t:[]}).get(t,[]) if a.AF.get(c,99)==a.AF.get(x,0)-1]
for f in ('naam.json','feit.json'):
    d=[r for r in rd(f) if any(str(v).rsplit('/',1)[-1] in S for v in (r.values() if isinstance(r,dict) else r))]
    json.dump(d,open(f'{uit}/{f}','w'),ensure_ascii=False,separators=(',',':'))
s=rd('site.json'); s['n']={k:v for k,v in s['n'].items() if k in S}; json.dump({'n':s['n']},open(uit+'/site.json','w'),separators=(',',':'))
for f in ('koppel.json','lab.json','oordeel.json'): json.dump(rd(f),open(f'{uit}/{f}','w'),ensure_ascii=False,separators=(',',':'))
