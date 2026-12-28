// Toegankelijkheid van elke weergave met axe-core (npm install axe-core in een map buiten de repo). Eerst: python3 -m http.server 4399
//   NODE_PATH=<map>/node_modules:$(npm root -g) node scripts/controle/axe.js
const { chromium, devices } = require('playwright'), axe = require('axe-core').source;
const ROUTES = ['/', '/boom/1', '/boom/16', '/boom/AO358', '/heel', '/heel/AO358', '/kaart', '/kaart/Brugge', '/verhalen', '/namen', '/namen/voornamen', '/namen/generaties', '/namen/zoek', '/boom/1292', '/simpel/1', '/simpel/16', '/simpel/1292', '/?mail'];
const PROFIEL = { pc: { viewport: { width: 1280, height: 800 } }, tablet: { viewport: { width: 820, height: 1180 } }, iphone: devices['iPhone 13'], galaxy: devices['Galaxy S8'] };
(async () => {
  const b = await chromium.launch(), alles = new Map;
  await Promise.all(Object.entries(PROFIEL).flatMap(([naam, prof]) => ['licht', 'donker'].map(async modus => {
    const ctx = await b.newContext({ ...prof, locale: 'nl-BE' }), p = await ctx.newPage();
    await ctx.addInitScript(m => localStorage.setItem('modus', m), modus);
    await p.goto('http://localhost:4399/');
    await p.addScriptTag({ content: axe });
    for (const r of ROUTES) {
      await p.evaluate(h => { location.hash = h.split('?')[0]; }, r);
      await p.waitForTimeout(r == '/' ? 1500 : 1100);
      if (r.endsWith('?mail')) await p.evaluate(() => document.querySelector('[data-mail]').click());
      const uit = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice', 'experimental'] }));
      for (const v of uit.violations) for (const n of v.nodes) {
        const k = `${v.id}  ${n.target.join(' ')}`;
        if (!alles.has(k)) alles.set(k, []);
        alles.get(k).push(`${naam} ${modus} ${r}`);
      }
    }
    await ctx.close();
  })));
  await b.close();
  for (const [k, l] of [...alles].sort()) console.log(k, `(${l.length}x, bv. ${l[0]})`);
  console.log(alles.size ? `${alles.size} verschillende problemen` : 'Geen problemen gevonden');
  process.exit(alles.size ? 1 : 0);
})();
