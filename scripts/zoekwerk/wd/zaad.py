from sp import *
N=['Mary of Burgundy','Louis XIV of France','Philip II of Spain','Charlemagne','Baldwin V, Count of Flanders','Robert III, Count of Flanders','Margaret III, Countess of Flanders','Henry VIII of England','Clovis I','Philippa of Hainault','John I, Duke of Brabant','Reginald I of Guelders','Hugues Capet','Frederick II, Holy Roman Emperor']
r=sparql('SELECT ?i ?l ?d WHERE { VALUES ?l {'+' '.join('"%s"@en'%n for n in N)+'} ?i rdfs:label ?l; wdt:P31 wd:Q5. OPTIONAL{?i wdt:P570 ?d}}')
for x in r: print(x)
