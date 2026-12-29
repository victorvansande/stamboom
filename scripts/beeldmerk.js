// Maakt de iconen uit icoon.svg, en deelbeeld.jpg: het beeld dat WhatsApp, Outlook en Facebook tonen bij de link (1200 x 630).
// Het deelbeeld is de startpagina zelf, dus het aantal voorouders klopt. Gebruik, met de site op poort 4399:
//   NODE_PATH=$(npm root -g) node scripts/beeldmerk.js [map]        daarna ?v= bij de iconen en het deelbeeld in index.html ophogen
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),uit=process.argv[2]||R,SITE=process.env.SITE||'http://localhost:4399';
(async()=>{
  const b=await chromium.launch(),svg=fs.readFileSync(path.join(R,'icoon.svg'),'utf8');
  // vol: zonder ronde hoeken, want een iPhone en Android knippen zelf. schaal: hoeveel plaats het teken in de tegel krijgt
  const icoon=async(naam,maat,vol,schaal=1)=>{const p=await b.newPage({viewport:{width:maat,height:maat}});
    const s=svg.replace('<svg ',`<svg style="display:block;width:${maat}px;height:${maat}px" `).replace(/rx="14"/,vol?'rx="0"':'rx="14"').replace('<g id="merk"',`<g transform="translate(32 32) scale(${schaal}) translate(-32 -32)" id="merk"`);
    await p.setContent(`<body style="margin:0;background:none">${s}`);await p.screenshot({path:path.join(uit,naam),omitBackground:true});await p.close()};
  await icoon('icoon-32.png',32);await icoon('icoon-180.png',180,true,.8);await icoon('icoon-192.png',192);await icoon('icoon-512.png',512);await icoon('icoon-vol-512.png',512,true,.68);
  const p=await b.newPage({viewport:{width:1000,height:525},deviceScaleFactor:1.2,reducedMotion:'reduce',locale:'nl-BE'});
  await p.goto(SITE+'/');await p.waitForFunction(()=>typeof V1!='undefined'&&V1&&document.fonts.status=='loaded');
  await p.addStyleTag({content:`html{scrollbar-gutter:auto!important}body{padding:0!important;overflow:hidden}.kop,.op-knop,.menu,.blok,.maker{display:none!important}
    .opening{height:525px!important;min-height:0!important}.opening canvas{height:100%!important}
    .op-titel{top:40px!important;left:40px!important}.op-titel h1{font-size:98px!important}.op-titel h1::before{content:"Stamboom";display:block;font-size:34px;line-height:1;margin-bottom:12px;color:var(--goud)}
    .op-titel p{font-size:18px!important;line-height:1.4;margin-top:16px!important;max-width:9.5em!important}`});
  await p.evaluate(()=>{$('.op-titel p').textContent=`${dui(N.length-1)} voorouders in ${GENS} generaties`});
  await p.evaluate(()=>dispatchEvent(new Event('resize')));await p.waitForTimeout(900);
  await p.screenshot({path:path.join(uit,'deelbeeld.jpg'),type:'jpeg',quality:88});await b.close();
  console.log('iconen en deelbeeld.jpg,',Math.round(fs.statSync(path.join(uit,'deelbeeld.jpg')).size/1024),'KB');
})();
