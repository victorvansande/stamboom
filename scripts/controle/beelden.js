// Schermbeelden van elke weergave, en een melding bij overloop of een fout in de console. Eerst: python3 -m http.server 4399
//   NODE_PATH=$(npm root -g) node scripts/controle/beelden.js <uitmap> [pc|"iPhone 13"|"Pixel 7"|...] [/route,/route] [donker] [vol]
const { chromium, devices } = require('playwright');
const [uit = '.', wie = 'pc', lijst, ...opties] = process.argv.slice(2);
const routes = (lijst || '/,/boom/1,/boom/16,/heel,/kaart,/verhalen,/namen,/namen/zoek,/simpel/1,/simpel/16').split(',');
const donker = opties.includes('donker'), vol = opties.includes('vol');
(async () => {
  const b = await chromium.launch(), streek = { locale: 'nl-BE', timezoneId: 'Europe/Brussels' };
  const ctx = await b.newContext({ ...(wie == 'pc' ? { viewport: { width: 1280, height: 800 } } : devices[wie]), ...streek });
  if (donker) await ctx.addInitScript(() => localStorage.setItem('modus', 'donker'));
  let fout = 0;
  await Promise.all(routes.map(async r => {
    const p = await ctx.newPage();
    p.on('pageerror', e => { fout++; console.log(r, 'FOUT', e.message); });
    p.on('console', m => { if (m.type() == 'error') { fout++; console.log(r, 'FOUT', m.text()); } });
    await p.goto('http://localhost:4399/#' + r);
    await p.waitForTimeout(r == '/' ? 2300 : 1200);
    // niet met innerWidth: op een gsm groeit die mee met wat te breed is
    const over = await p.evaluate(() => document.documentElement.scrollWidth) - p.viewportSize().width;
    if (over > 0) { fout++; console.log(r, 'loopt', over, 'px over'); }
    await p.screenshot({ path: `${uit}/${wie.replace(/ /g, '')}${donker ? '-donker' : ''}${r.replace(/\//g, '_')}.png`, fullPage: vol });
    await p.close();
  }));
  await b.close();
  console.log(wie, donker ? 'donker' : 'licht', fout ? fout + ' problemen' : 'in orde');
  process.exit(fout ? 1 : 0);
})();
