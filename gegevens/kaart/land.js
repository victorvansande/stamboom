const t=require('topojson-client'),w=require('world-atlas/countries-10m.json');
const X=l=>(l-2.62)/(3.62-2.62)*1000,k=1000/((3.62-2.62)*Math.cos(51.1*Math.PI/180)),Y=a=>(51.40-a)*k;
const out={};for(const [n,id] of [['be','056'],['nl','528'],['fr','250']]){const f=t.feature(w,w.objects.countries.geometries.find(g=>g.id==id));let d='';for(const p of f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)for(const r of p){if(!r.some(([a,b])=>a>2.3&&a<4&&b>50.6&&b<51.7))continue;const q=r.map(([a,b])=>[Math.max(-300,Math.min(1300,X(a))),Math.max(-300,Math.min(1100,Y(b)))]);let v='',m=null;for(const [a,b] of q){const s=a.toFixed(1)+' '+b.toFixed(1);if(s!=m)v+=(v?'L':'M')+s;m=s}d+=v+'Z'}out[n]=d}
out.k=k;console.log(JSON.stringify(out))
