"""Waar de adel geboren en gestorven is, volgens Wikidata: maakt gegevens/wd/plek.json.

Enkel een plaats telt, geen land, streek of graafschap. Noemt Wikidata er meer dan één, dan is het niet zeker en
blijft de plaats leeg. Draaien: python3 scripts/zoekwerk/wd/plek.py
"""
import json, os, re
from sp import sparql
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'gegevens'))
STREEK = set("""Anjou, Aquitanië, Beieren, Bohemen, Bourgondië, Bretagne, Frankische Rijk, Frankrijk, Friesland, Graafschap Vermandois,
Graafschap Vlaanderen, Hauts-de-France, Hertogdom Brabant, Koninkrijk Wessex, Lotharingen, Luxemburg, Mercia, Noordrijn-Westfalen,
Noorwegen, Nord-Trøndelag, Normandië, Oekraïne, Oudnoords, Pannonia, Pannonië, Provence, Saksen, Schwaben, Vestfold, Westfalen,
Zeeland, Østfold""".replace('\n', ' ').split(', '))
# Altdorf: Wikidata wijst naar Neder-Beieren, terwijl het Altdorf van de Welfen het huidige Weingarten is. Landry in Savoie past niet bij Nanthild.
FOUT = {'Q435221', 'Q591860'}
ANDERS = {'Abdij van Andechs': 'Andechs', 'Abdij van Hasnon': 'Hasnon', 'Abdij van Remiremont': 'Remiremont', 'Abdij van Saint-Vanne': 'Verdun',
          'Beleg van Akko': 'Akko', 'Egmond aan den Hoef': 'Egmond', 'Les Juifs': 'Prasville', 'Maillezais Cathedral': 'Maillezais',
          'Rijksabdij Sankt Maximin': 'Trier', 'Slag bij Fontenoy': 'Fontenoy'}
Q = [q for q in json.load(open('adelwd.json'))['K'] if q[0] == 'Q']
rijen = []
for i in range(0, len(Q), 90):
    rijen += sparql("""SELECT ?i ?p ?o ?c ?nl ?en WHERE { VALUES ?i {%s} VALUES (?pp ?p) {(wdt:P19 "g")(wdt:P20 "o")} ?i ?pp ?o . ?o wdt:P625 ?c .
        OPTIONAL { ?o rdfs:label ?nl FILTER(LANG(?nl)="nl") } OPTIONAL { ?o rdfs:label ?en FILTER(LANG(?en)="en") } }""" % ' '.join('wd:' + q for q in Q[i:i + 90]))
uit, punt = {}, {}
for r in rijen:
    n = r['nl'] or r['en']
    if n in STREEK or r['o'].rsplit('/', 1)[1] in FOUT: continue
    n = ANDERS.get(n, n); lon, lat = map(float, re.findall(r'-?[\d.]+', r['c']))
    punt.setdefault(n, (round(lon, 3), round(lat, 3)))
    uit.setdefault(r['i'].rsplit('/', 1)[1], {}).setdefault(r['p'], set()).add(n)
uit = {q: {k: min(v) for k, v in d.items() if len(v) == 1} for q, d in uit.items()}
json.dump({'mens': {q: d for q, d in sorted(uit.items()) if d}, 'punt': dict(sorted(punt.items()))}, open('wd/plek.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(uit), 'mensen,', len(punt), 'plaatsen')
