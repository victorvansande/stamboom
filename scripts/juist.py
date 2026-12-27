# Hoe juist waren opa's jaartallen: enkel waar een bron een jaar geeft en opa er ook een had
import json,os
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kern.json'))); P,G=D['P'],D['GEN']
def tel(I,streng=True):
    t=e=v=0
    for i in I:
        q=P[i]
        if q.get('nieuw') or not q['src']: continue
        for a,b,c in(('ob','jb','g'),('od','jd','o')):
            if q[a] and q[a].isdigit() and q[b] and (q[c] or not streng): t+=1; d=abs(int(q[a])-q[b]); e+=d==0; v+=d<=5
    return t,e,v
if __name__=='__main__':
    for I in(G,P):
        for s in(True,False): t,e,v=tel(I,s); print(len(I),s,t,e,round(100*e/t,1),round(100*v/t,1))
