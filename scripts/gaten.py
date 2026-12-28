# kandidaat-dopen voor wie geen ouders heeft (of enkel onbevestigde), op naam, periode en afstand
import sys,json,re,math,pickle,os
sys.path.insert(0,'.');sys.path.insert(0,'web');sys.argv=['rabmatch.py']
src=open('rabmatch.py').read().split("if __name__=='__main__':")[0]
if os.path.exists('rec.pkl'):
    a,b=src.split("seen=set(); REC=[]"); b=b[b.index("from collections import defaultdict"):]
    exec(a); REC=pickle.load(open('rec.pkl','rb')); exec(b)
else:
    exec(src); pickle.dump(REC,open('rec.pkl','wb'))
