# z.py: zoek in alle akten op regex (hoofdletterongevoelig), meerdere patronen moeten allemaal kloppen
import pickle,re,sys
R=pickle.load(open('rec2.pkl','rb')); out=[]
for q in sys.argv[1:]:
    pats=[re.compile(x,re.I) for x in q.split('&&')]; L=[]
    for k,r in R:
        s=k+' '+' ; '.join(v for v in r.values() if v)
        if all(p.search(s) for p in pats):
            m=re.search(r'\d\d/\d\d/(\d{4})',s); L.append((m[1] if m else '',s[:210]))
    print(f'\n== {q} ({len(L)})'); [print('  ',x) for _,x in sorted(L)[:14]]
