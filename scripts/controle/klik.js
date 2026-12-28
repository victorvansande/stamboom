// Klikt door de site zoals een bezoeker en kijkt of elke functie doet wat ze moet doen. Eerst: python3 -m http.server 4399
//   NODE_PATH=$(npm root -g) node scripts/controle/klik.js
const { chromium, devices } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const U = 'http://localhost:4399/', uit = [];
let fouten = 0;
const ok = (wat, goed, extra = '') => { if (!goed) fouten++; uit.push(`${goed ? 'ok  ' : 'FOUT'}  ${wat}${extra === '' ? '' : `  [${extra}]`}`); };
const streek = { locale: 'nl-BE', timezoneId: 'Europe/Brussels' };

async function open(b, opties) {
  const ctx = await b.newContext({ ...streek, ...opties }), p = await ctx.newPage(), stuk = [];
  p.on('pageerror', e => stuk.push(e.message));
  p.on('console', m => { if (m.type() == 'error') stuk.push(m.text()); });
  const naar = async h => { await p.goto(U + h); await p.waitForTimeout(500); };
  const adres = () => decodeURIComponent(p.url().split('#')[1] || '');
  const klaar = async naam => { ok('geen fouten in de console: ' + naam, !stuk.length, stuk.join(' | ')); await ctx.close(); };
  return { p, naar, adres, klaar, wacht: ms => p.waitForTimeout(ms) };
}
const PC = { viewport: { width: 1280, height: 800 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] };

async function boom(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  await naar('#/boom/1');
  const vorm = '.werk [aria-label=Vorm]';
  await p.click(vorm, { position: { x: 6, y: 6 } }); await wacht(500);
  ok('schakelaar naar tijdlijn, ook in de marge', await p.evaluate(() => vorm == 'tijd'));
  await p.click(vorm, { position: { x: 6, y: 6 } }); await wacht(700);
  await p.keyboard.press('ArrowRight'); await wacht(300);
  ok('pijl rechts gaat naar de vader', adres() == '/boom/2');
  await p.keyboard.press('ArrowLeft'); await wacht(300);
  ok('pijl links gaat naar het kind', adres() == '/boom/1');
  await p.keyboard.press('/'); await wacht(300);
  ok('/ opent het zoeken, met de laatst bekeken mensen', await p.evaluate(() => $('#zoek').open && /laatst bekeken/i.test($('#res').innerText)));
  await p.keyboard.type('caerels 1805'); await wacht(200);
  ok('zoeken meldt hoeveel er zijn', /gevonden/.test(await p.textContent('#telling')), await p.textContent('#telling'));
  await p.click('#res a'); await wacht(400);
  ok('zoekresultaat opent en het venster sluit', adres() == '/boom/16' && await p.evaluate(() => !$('#zoek').open));
  const klembord = () => p.evaluate(() => navigator.clipboard.readText());
  await p.click('[data-vraag]'); await wacht(200);
  ok('Weet jij meer', /We zoeken dit/.test(await klembord()));
  await p.click('.daden [data-deel]'); await wacht(200);
  ok('Deel', (await klembord()).endsWith('#/boom/16'));
  ok('verwantschap met Roger', /van Roger$/.test(await p.textContent('.portret .band')), await p.textContent('.portret .band'));
  await p.click('.gezin a, .feiten a'); await wacht(300);
  ok('na een klik staat de focus in de inhoud', await p.evaluate(() => document.activeElement != document.body));
  await p.click('#modus'); await wacht(1500);
  ok('donker', await p.evaluate(() => document.documentElement.dataset.modus == 'donker' && !document.documentElement.classList.contains('eclips')));
  await klaar('boom');
}

async function alles(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  await naar('#/heel');
  await p.click('.filters .wissel', { position: { x: 5, y: 5 } }); await wacht(300);
  ok('ordenen per jaar', await p.evaluate(() => V1.s.tijd));
  ok('de adel staat er altijd bij', await p.evaluate(() => /Adel en oudheid/.test($('.tak-lijst').innerText) && !$('[data-adel]')));
  await p.evaluate(() => { const e = $('.jaarkies input'); e.value = 1650; e.dispatchEvent(new Event('input', { bubbles: true })); });
  ok('wie leefde er in 1650', /1650: ongeveer \d+/.test(await p.textContent('.jaarkies output')), await p.textContent('.jaarkies output'));
  await p.keyboard.press('/'); await wacht(200);
  ok('/ opent het zoeken ook na een klik op een vinkje', await p.evaluate(() => $('#zoek').open)); await p.keyboard.press('Escape');
  await p.evaluate(() => { location.hash = '#/boom/16'; }); await wacht(300);
  await p.goBack(); await wacht(400);
  ok('Terug: de keuzes staan er nog', await p.evaluate(() => V1.s.tijd && V1.s.jaar == 1650 && $('[data-h=tijd]').ariaPressed == 'true' && /1650/.test($('.jaarkies output').textContent)));

  await p.evaluate(() => { location.hash = '#/boom/3'; }); await wacht(200);
  await p.evaluate(() => { location.hash = '#/heel/16'; }); await wacht(600);
  ok('wie op een persoon aankomt, ziet die ook met een ander jaar gekozen', await p.evaluate(() => V1.s.tijd && !V1.s.jaar && /Augustinus/.test($('main').textContent)));

  await naar('#/heel'); await p.mouse.move(700, 300); await p.mouse.move(720, 320, { steps: 4 }); await wacht(500);
  ok('het vergrootglas volgt de muis', await p.evaluate(() => V1.glas.aan && V1.glas.k > 4));
  await p.evaluate(() => $('[data-glas]').click()); await p.mouse.move(740, 330, { steps: 4 }); await wacht(300);
  ok('het vergrootglas kan uit', await p.evaluate(() => !V1.glas.aan)); await p.evaluate(() => $('[data-glas]').click());
  await naar('#/heel/16'); await wacht(500); await p.click('[data-inzoom]'); await wacht(1200);
  ok('inzoomen op een tak', await p.evaluate(() => V1.zk() > 2), await p.evaluate(() => V1.zk().toFixed(1)));
  await p.click('.zoomers [data-z="0"]'); await wacht(900);
  ok('Alles toont weer de hele boom', await p.evaluate(() => V1.zk() == 1));
  await naar('#/kaart');
  ok('de kaart wijst naar Herentals', /Herentals, \d+ km/.test(await p.textContent('.wijzer')));
  await p.click('.wijzer'); await wacht(1100);
  ok('en brengt je erheen', await p.evaluate(() => $('.wijzer').hidden));
  const jaar = () => p.evaluate(() => $('.tijdvak input').value), voor = await jaar();
  await p.click('[data-speel]'); await wacht(2600);
  ok('de kaart speelt af', voor != await jaar());
  await naar('#/kaart/Brugge');
  ok('de kaart opent op een plaats', /Brugge/.test(await p.textContent('.pl-kop')));
  await p.click('.pl-kop button'); await wacht(200);
  ok('de focus gaat mee naar de lijst met plaatsen', await p.evaluate(() => document.activeElement.matches('.pl-lijst button')));

  await naar('#/kaart/100%');
  ok('een kapot adres geeft de startpagina', /Caerels/.test(await p.textContent('main')));

  await naar('#/namen');
  await p.fill('.werk input', 'van'); await p.click('[data-o="1"]');
  const rij = p.locator('.lijst summary').nth(9); await rij.click(); await wacht(200);
  const naam = await rij.locator('b').textContent(), y = await p.evaluate(() => scrollY);
  await p.locator('.lijst details[open] a').first().click(); await wacht(400);
  ok('van de lijst naar de boom', adres().startsWith('/boom/'));
  await p.goBack(); await wacht(400);
  ok('Terug: zelfde filter, volgorde, open rij en plaats', await p.evaluate(([n, y]) => $('.werk input').value == 'van' && $('[data-o="1"]').ariaPressed == 'true' && $('.lijst details[open] b')?.textContent == n && Math.abs(scrollY - y) < 5, [naam, y]), naam);
  await p.fill('.werk input', 'de'); await wacht(300); await p.evaluate(() => scrollTo(0, 900)); await wacht(400);
  await p.reload(); await wacht(400);
  ok('herladen: zelfde filter en plaats, ook zonder te klikken', await p.evaluate(() => $('.werk input').value == 'de' && Math.abs(scrollY - 900) < 5));
  await p.goBack(); await wacht(400); await p.goForward(); await wacht(400);
  ok('Terug en Vooruit van de browser: idem', await p.evaluate(() => $('.werk input').value == 'de' && Math.abs(scrollY - 900) < 5));
  await naar('#/namen/zoek'); await p.selectOption('.werk select', 'mogelijk'); await wacht(200);
  ok('werklijst Waarschijnlijk', /waarschijnlijk/.test(await p.textContent('.in')));
  await klaar('alles, kaart en namen');
}

async function meenemen(b) {
  const { p, naar, klaar } = await open(b, PC), map = fs.mkdtempSync(path.join(os.tmpdir(), 'stamboom-'));
  await naar('#/verhalen');
  const haal = async soort => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`[data-mee=${soort}]`)]), f = path.join(map, d.suggestedFilename()); await d.saveAs(f); return fs.readFileSync(f, 'utf8'); };
  const n = await p.evaluate(() => N.length), ged = (await haal('ged')).split('\r\n'), csv = (await haal('csv')).split('\r\n');
  ok('GEDCOM bevat iedereen', ged.filter(r => / INDI$/.test(r)).length == n, n);
  ok('GEDCOM: geen regel langer dan 255 tekens', ged.every(r => r.length <= 255), Math.max(...ged.map(r => r.length)));
  ok('GEDCOM: elke regel heeft een niveau, en begin en einde kloppen', ged.every(r => /^\d /.test(r)) && ged[0] == '0 HEAD' && ged.at(-1) == '0 TRLR');
  const bekend = new Set(ged.filter(r => /^0 @/.test(r)).map(r => r.split(' ')[1]));
  ok('GEDCOM: elke verwijzing bestaat', ged.filter(r => /^1 (HUSB|WIFE|CHIL|FAMC|FAMS|SUBM) /.test(r)).every(r => bekend.has(r.split(' ')[2])));
  const DATUM = /^((ABT|BEF|AFT) )?((\d{1,2} )?[A-Z]{3} )?\d{3,4}$|^BET \d{4} AND \d{4}$/;
  const vreemd = ged.filter(r => r.startsWith('2 DATE ') && !DATUM.test(r.slice(7)));
  ok('GEDCOM: datums volgen de norm', !vreemd.length, vreemd.slice(0, 3).join(' | '));
  ok('lijst voor Excel bevat iedereen', csv.length == n + 1);
  await klaar('meenemen');
}

async function gsm(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, devices['iPhone 13']);
  await naar('#/boom/1');
  await p.evaluate(() => scrollTo(0, 500)); await wacht(300);
  const y = await p.evaluate(() => scrollY);
  await p.evaluate(() => $('.kn[href$="/2"]').click()); await wacht(900);
  ok('gsm: een andere persoon begint bovenaan', adres() == '/boom/2' && await p.evaluate(() => scrollY < 5));
  await p.goBack(); await wacht(900);
  ok('gsm: Terug in de boom brengt je naar waar je was', adres() == '/boom/1' && Math.abs(await p.evaluate(() => scrollY) - y) < 5, y);
  await klaar('gsm');
}

async function eenvoudig(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, devices['iPhone 13']);
  await naar('#/simpel/1');
  const maat = () => p.evaluate(() => getComputedStyle($('.s-kern p')).fontSize), voor = await maat();
  await p.tap('[data-letter=".15"]'); await p.tap('[data-letter=".15"]');
  ok('grotere letters zonder overloop', voor != await maat() && await p.evaluate(() => document.documentElement.scrollWidth) <= p.viewportSize().width);
  ok('niets leest nog voor', await p.evaluate(() => !$('[data-voor],[data-verder]')));
  await p.tap('.s-ouder'); await wacht(700);
  ok('de vader opent zijn blad', adres() == '/simpel/2', adres());
  await naar('#/simpel/16');
  ok('gezin, tijd en zekerheid staan erop', await p.evaluate(() => $$('.s-blok').length == 4 && $$('.s-blok li').length > 8 && $$('.s-groot a').length == 4));
  await p.tap('[data-zoeken]'); await wacht(300);
  ok('Zoek een naam opent het zoekvenster', await p.evaluate(() => $('#zoek').open));
  await klaar('eenvoudige versie');
}

(async () => {
  const b = await chromium.launch();
  await Promise.all([boom, alles, meenemen, gsm, eenvoudig].map(t => t(b).catch(e => ok(t.name + ' is gestopt', false, e.message.slice(0, 300)))));
  await b.close();
  console.log(uit.join('\n'));
  process.exit(fouten ? 1 : 0);
})();
