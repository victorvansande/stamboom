# telt de adel per periode: [deel, mensen, ouders bekend, waarvan ook elders gevonden, toelichting]
import json,os
_=os.path.dirname(os.path.abspath(__file__))
N=json.load(open(_+'/heel.json'))['N']; AW=json.load(open(_+'/adelwd.json')); TEL=AW['TEL']
AD=[x for x in N if x['a']]
rij=[]
for l in open(_+'/adel.txt'):
    if not l.strip(): continue
    d,a,b,t=l.rstrip('\n').split('|'); g=[x for x in AD if int(a)<=x['j']<int(b)]; o=[x for x in g if x['z']!='-']
    rij.append([d,len(g),len(o),sum(1 for x in o if x['z'][0] in 'ABC' or x['z'][-1] in 'ABC'),t])
if __name__=='__main__': print(*rij,sep='\n'); print(TEL)
