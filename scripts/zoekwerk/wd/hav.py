from sp import *
import json
r=sparql('SELECT ?i WHERE { ?i rdfs:label ?l . VALUES ?l {"Jacques van Haveskerke, Baron van Wingene, Heer van Zedelgem"@nl "Jacques van Haveskerke, Baron van Wingene, Heer van Zedelgem"@en "Philippe II de Haverskerke"@en "Philippe II de Haverskerke"@fr "Archambaud de Haveskercke, seigneur de Dixmude"@en "Archambaud de Haveskercke, seigneur de Dixmude"@fr} }')
S={x['i'].rsplit('/',1)[1] for x in r};print(S)
A=set()
for s in S: 
    q=sparql('SELECT DISTINCT ?a WHERE { wd:%s (wdt:P22|wdt:P25)* ?a }'%s);print(s,len(q));A|={x['a'].rsplit('/',1)[1] for x in q}
json.dump(sorted(A),open('hav.json','w'))
Q=set(json.load(open('q1.json')))|{e[0] for e in json.load(open('kind.json'))}
print('nieuw t.o.v. graaf',len(A-Q))
nw=sorted(A-Q)
rr=sparql('SELECT ?i ?iLabel ?b ?d ?f ?fLabel ?m ?mLabel WHERE { VALUES ?i {%s} OPTIONAL{?i wdt:P569 ?b} OPTIONAL{?i wdt:P570 ?d} OPTIONAL{?i wdt:P22 ?f} OPTIONAL{?i wdt:P25 ?m} SERVICE wikibase:label { bd:serviceParam wikibase:language "nl,fr,en,de". } }'%' '.join('wd:'+x for x in nw))
for x in rr[:140]: print(x['i'][31:],x['iLabel'][:44],x['b'][:4],x['d'][:4],'| F',x['fLabel'][:36],'| M',x['mLabel'][:36])
