// Klikt door de site zoals een bezoeker en kijkt of elke functie doet wat ze moet doen. Eerst: python3 -m http.server 4399
//   NODE_PATH=$(npm root -g) node scripts/controle/klik.js [groep,groep]     (zonder groepen: alles)
const { chromium, devices } = require('playwright');
const U = 'http://localhost:4399/', uit = [];
let fouten = 0;
const ok = (wat, goed, extra = '') => { if (!goed) fouten++; uit.push(`${goed ? 'ok  ' : 'FOUT'}  ${wat}${extra === '' ? '' : `  [${extra}]`}`); };
// een animatie duurt langer als alles tegelijk loopt: wacht tot het zover is, hoogstens 4 seconden
const tot = (p, f) => p.waitForFunction(f, null, { timeout: 4000 }).then(() => true, () => false);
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
const PC = { viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] };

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
  ok('verwantschap met Roger', /van Roger$/.test(await p.textContent('.portret .band')), await p.textContent('.portret .band'));
  await p.click('.gezin a, .feiten a'); await wacht(300);
  ok('na een klik staat de focus in de inhoud', await p.evaluate(() => document.activeElement != document.body));
  await p.click('#modus'); await p.waitForFunction(() => !document.documentElement.classList.contains('wisselt') && document.documentElement.dataset.modus == 'donker', null, { timeout: 6000 }).catch(() => 0);
  ok('donker', await p.evaluate(() => document.documentElement.dataset.modus == 'donker' && !document.documentElement.classList.contains('wisselt')));
  await klaar('boom');
}

// de stamtafel gaat per blad verder terug, tot bij de oudste voorouder
async function verder(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, { viewport: { width: 1800, height: 900 } });
  await naar('#/boom/1'); await wacht(600);
  for (let i = 0; i < 6 && await p.isEnabled('[data-d="1"]'); i++) { await p.click('[data-d="1"]'); await wacht(60); }
  ok('stamtafel: hoogstens zeven generaties naast elkaar', await p.evaluate(() => podium.p.d == 7 && $$('.kolommen span').length == 7));
  await wacht(700); let bladen = 0, breed = 0, overloop = 0; const gezien = new Set;
  for (;;) {
    const s = await p.evaluate(() => [podium.p.it.map(t => t.i), new Set(podium.p.it.filter(t => t.k).map(t => Math.round(t.x))).size, document.documentElement.scrollWidth - innerWidth]);
    s[0].forEach(i => gezien.add(i)); breed = Math.max(breed, s[1]); overloop = Math.max(overloop, s[2]);
    if (!await p.isEnabled('[data-verder="1"]') || bladen > 20) break;
    await p.click('[data-verder="1"]'); bladen++; await wacht(1150);
  }
  ok('verder terug tot het einde, zonder bredere rijen', breed == 7 && overloop <= 0 && await p.evaluate(() => podium.p.b == podium.p.eindeb && podium.p.b + 7 == podium.p.D), bladen + ' bladen');
  ok('onderweg komt iedereen langs', gezien.size == await p.evaluate(() => N.length), gezien.size);
  ok('de knop blijft niet zonder focus achter', await p.evaluate(() => document.activeElement.matches('.verder input')));
  await p.click('[data-verder="-1"]'); await wacht(1150); await p.evaluate(() => scrollTo(0, 420)); await wacht(300);
  const voor = [adres(), await p.evaluate(() => scrollY)];
  await p.evaluate(() => [...$$('.kn')].find(a => +a.style.opacity && a.getBoundingClientRect().top > 400).click()); await wacht(800);
  ok('een naam opent die persoon vooraan', !/^\/boom\/1\b/.test(adres()) && await p.evaluate(() => podium.p.b == 0 && scrollY < 5), adres());
  await p.goBack(); await wacht(900);
  ok('Terug brengt je naar hetzelfde blad en dezelfde plaats', adres() == voor[0] && Math.abs(await p.evaluate(() => scrollY) - voor[1]) < 5, voor.join(', '));
  await p.reload(); await wacht(1100);
  ok('herladen ook', adres() == voor[0] && Math.abs(await p.evaluate(() => scrollY) - voor[1]) < 5);
  await klaar('stamtafel');
}

async function alles(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  await naar('#/heel');
  await p.click('.filters .wissel', { position: { x: 5, y: 5 } }); await wacht(300);
  ok('ordenen per jaar', await p.evaluate(() => V1.s.tijd));
  ok('de adel staat er altijd bij', await p.evaluate(() => /Adel en oudheid/.test($('.tak-lijst').innerText) && !$('[data-adel]')));
  await p.click('[data-h=gen]');
  await p.evaluate(() => { const e = $('.jaarkies input'); e.value = 1650; e.dispatchEvent(new Event('input', { bubbles: true })); });
  ok('wie leefde er in 1650', /1650: ongeveer \d+/.test(await p.textContent('.jaarkies output')), await p.textContent('.jaarkies output'));
  await p.keyboard.press('/'); await wacht(200);
  ok('/ opent het zoeken ook na een klik op een vinkje', await p.evaluate(() => $('#zoek').open)); await p.keyboard.press('Escape');
  await p.evaluate(() => { location.hash = '#/boom/16'; }); await wacht(300);
  await p.goBack(); await wacht(400);
  ok('Terug: de keuzes staan er nog', await p.evaluate(() => !V1.s.tijd && V1.s.jaar == 1650 && $('[data-h=gen]').ariaPressed == 'true' && /1650/.test($('.jaarkies output').textContent)));

  await p.evaluate(() => { location.hash = '#/boom/3'; }); await wacht(200);
  await p.evaluate(() => { location.hash = '#/heel/16'; }); await wacht(600);
  ok('wie op een persoon aankomt, ziet die ook met een ander jaar gekozen', await p.evaluate(() => !V1.s.tijd && !V1.s.jaar && /Augustinus/.test($('main').textContent)));

  await naar('#/heel/16'); await wacht(500); await p.click('[data-inzoom]'); await wacht(1200);
  ok('inzoomen op een tak', await p.evaluate(() => V1.zk() > 2), await p.evaluate(() => V1.zk().toFixed(1)));
  await p.click('.zoomers [data-z="0"]'); await wacht(900);
  ok('Hele boom toont weer alles', await p.evaluate(() => V1.zk() == 1));
  await naar('#/kaart');
  ok('de kaart wijst naar Herentals', /Herentals, \d+ km/.test(await p.textContent('.wijzer')));
  await p.click('.wijzer'); await wacht(1100);
  ok('en brengt je erheen', await p.evaluate(() => $('.wijzer').hidden));
  const jaar = () => p.evaluate(() => $('.tijdvak input').value), voor = await jaar();
  await p.click('[data-speel]'); await wacht(2600);
  ok('de kaart speelt af', voor != await jaar());
  // drie standen: de streek, heel België en heel Europa; een vroege eeuw brengt je vanzelf naar Europa
  await naar('#/namen'); await naar('#/kaart');
  const stand = () => p.evaluate(() => $('.kaart').classList.contains('europa') ? 'europa' : $('.kaart').classList.contains('ver') ? 'belgie' : 'streek');
  const standen = [await stand()];
  for (let n = 0; n < 3; n++) { await p.click('[data-kz="0"]'); await wacht(1300); standen.push(await stand()); }
  ok('de kaart gaat van de streek naar België, naar Europa en terug', standen.join() == 'streek,belgie,europa,streek', standen.join());
  await p.evaluate(() => { const r = $('.tijdvak input'); r.value = 5; r.dispatchEvent(new Event('input')); }); await wacht(1400);
  ok('een vroege eeuw toont Europa met de adel', await stand() == 'europa' && await p.evaluate(() => $$('.plaatsen circle.adel').length > 9), await p.textContent('.tijdvak output'));
  await p.click('.gaten summary');
  ok('de kaart zegt wat er ontbreekt', await p.evaluate(() => $('.gaten').textContent.includes(`van de ${dui(FAM.length)} familieleden`) && /Maria Bosmans/.test($('.gaten').textContent)));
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
  const eerste = async (h, t) => { await naar(h); await p.fill('.werk input', t); await wacht(150); return p.evaluate(() => { const a = $('.lijst details[open] a'); return a?.checkVisibility() ? a.textContent : ''; }); };
  ok('de lijsten vinden ook de adel', await eerste('#/namen/voornamen', 'karel de grote') == 'Karel de Grote' && await eerste('#/namen', 'karel de grote') == 'Karel de Grote');
  ok('het zoekvenster zet wie zo heet vooraan', await p.evaluate(() => { q.value = 'karel de grote'; zoek(); return $('#res a b').textContent; }) == 'Karel de Grote');
  ok('en iemand op zijn volledige naam', /^Aimé .*Caerels$/.test(await eerste('#/namen', 'aimé caerels')));
  await naar('#/namen/zoek'); await p.selectOption('.werk select', 'mogelijk'); await wacht(200);
  ok('werklijst Waarschijnlijk', /waarschijnlijk/.test(await p.textContent('.in')));
  await klaar('alles, kaart en namen');
}

// wat er gebeurt met wie je aanwijst: Groter, Hele tak of Niets
async function aanwijzen(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  const wijs = async (x, y) => { await p.mouse.move(x - 40, y - 20); await p.mouse.move(x, y, { steps: 8 }); await wacht(1100); };
  const inBeeld = () => p.evaluate(() => { const { X, Y } = V1.uit, c = $('.doek canvas'); return !!X && Math.min(...X) >= 0 && Math.max(...X) <= c.clientWidth && Math.min(...Y) >= 0 && Math.max(...Y) <= c.clientHeight; });
  await naar('#/heel'); await wijs(560, 330);
  ok('Groter: wie je aanwijst springt eruit', await p.evaluate(() => V1.uit.hov >= 0 && V1.uit.E[V1.uit.hov] > .8));
  ok('Groter: de hele boom blijft in beeld', await inBeeld());
  ok('Groter: het beeld komt tot rust', await tot(p, () => V1.uit.rust));
  const wie = await p.evaluate(() => { const u = V1.uit, r = $('.doek canvas').getBoundingClientRect(); return [N[u.hov][NM], r.left + u.X[u.hov], r.top + u.Y[u.hov]]; });
  await p.mouse.click(wie[1], wie[2]); await wacht(300);
  ok('Groter: een klik opent wie je aanwijst', (await p.textContent('.kaartje h2')).includes(wie[0]), wie[0]);
  await p.click('.kaartje [data-dicht]'); await p.hover('.kop');
  ok('Groter: weg van de boom is alles weer gewoon', await tot(p, () => !V1.uit.X));
  await p.click('[data-loep=tak]'); await wijs(620, 330);
  ok('Hele tak: de tak klapt open', await p.evaluate(() => V1.uit.open?.wie.size >= 6 && V1.uit.open.wie.has(V1.uit.hov)), await p.evaluate(() => V1.uit.open?.wie.size));
  ok('Hele tak: de hele boom blijft in beeld', await inBeeld());
  await p.click('[data-loep=""]'); await wijs(620, 330);
  ok('Niets: de boom blijft zoals hij is', await p.evaluate(() => !V1.uit.X));
  await p.click('[data-loep=tak]'); await p.reload(); await wacht(600);
  ok('de keuze blijft bewaard', await p.evaluate(() => V1.s.loep == 'tak' && $('[data-loep=tak]').ariaPressed == 'true'));
  await p.click('[data-h=tijd]'); await wijs(1000, 330);
  ok('Hele tak werkt ook bij Jaren', await p.evaluate(() => V1.uit.open?.wie.size >= 6));
  await klaar('aanwijzen');
}

// bij Jaren: kiezen welke jaren je ziet, met de jaartallen in de balk, een periode in één klik, het toetsenbord en het wiel
async function jaren(b) {
  const { p, naar, klaar, wacht } = await open(b, PC);
  const nu = () => p.evaluate(() => V1.jaren.in.join());
  const greep = k => p.evaluate(k => { const r = $$('.greep')[k].getBoundingClientRect(); return [r.left + r.width / 2, r.top + 20]; }, k);
  const klopt = () => p.evaluate(() => { const [a, b] = V1.jaren.in, n = N.filter((q, i) => i && q[J] <= b && eind(i) >= a).length; return $$('.greep b').map(q => q.textContent).join() == a + ',' + b && $('.jaren output').textContent.startsWith(dui(n)); });
  await naar('#/heel'); ok('Generaties heeft geen balk met jaren', await p.isHidden('.jaren'));
  await p.click('[data-h=tijd]'); await wacht(400);
  ok('Jaren begint met alle jaren', await nu() == '200,2000' && await klopt() && await p.isHidden('.jaarkies'));
  await p.click('[data-jaren="1400,1800"]'); await wacht(900);
  ok('een periode in één klik', await nu() == '1400,1800' && await klopt() && await p.evaluate(() => $('[data-jaren="1400,1800"]').ariaPressed == 'true'));
  let [x, y] = await greep(0); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 120, y, { steps: 10 }); const onderweg = await klopt(); await p.mouse.up(); await wacht(900);
  const na = (await nu()).split(',').map(Number);
  ok('een jaartal verslepen', na[0] > 1450 && na[0] % 10 == 0 && na[1] == 1800 && onderweg && await klopt(), na.join());
  await wacht(1000); [x, y] = await greep(0); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(1360, y, { steps: 10 }); await p.mouse.up(); await wacht(500);
  ok('de twee jaartallen gaan niet voorbij elkaar en liggen niet op elkaar', await p.evaluate(() => { const [a, b] = V1.jaren.in, [q, r] = $$('.greep').map(g => g.getBoundingClientRect()); return b - a == 50 && q.right <= r.left && r.right <= innerWidth; }), await nu());
  await p.click('#terug'); await wacht(700); await p.click('#terug'); await wacht(700);
  ok('Terug: weer de vorige periode', await nu() == '1400,1800', await nu());
  await p.evaluate(() => $$('.greep')[1].focus()); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('PageDown'); await wacht(600);
  ok('met de pijltjes en PageDown', await nu() == '1400,1690' && await p.evaluate(() => $$('.greep')[1].getAttribute('aria-valuenow') == '1690'), await nu());
  await p.mouse.move(800, 400); await p.mouse.wheel(0, 240); await wacht(700); const w = await nu();
  ok('het wiel verandert dezelfde jaren', w != '1400,1690' && await klopt(), w);
  await p.click('.zoomers [data-z="0"]'); await wacht(700); ok('Hele boom toont weer alle jaren', await nu() == '200,2000');
  await p.click('[data-jaren="1800,2000"]'); await wacht(900);
  await p.evaluate(() => { const f = CanvasRenderingContext2D.prototype.fillText; window.gezien = new Set; CanvasRenderingContext2D.prototype.fillText = function (...a) { gezien.add(a[0]); return f.apply(this, a); }; });
  ok('bij weinig mensen staan de namen er vanzelf', await tot(p, () => { V1.kleuren(); return ['Adolphus Caerels', 'Octavia Dumolin', 'Isidorus Caerels'].every(q => [...gezien].some(g => String(g).startsWith(q))); }));
  await klaar('Jaren');
}

// links en rechts wisselen: de oudste voorouders links en Roger rechts, op elke boom, en dat blijft zo
async function richting(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  const kant = () => p.evaluate(() => { const r = q => $(q).getBoundingClientRect(); return r('.portret').left > r('.podium').left ? 'rechts' : 'links'; });
  await naar('#/boom/1'); await wacht(500); ok('gewoon staat Roger links', await kant() == 'links');
  await p.click('.werk [data-om]'); await wacht(700);
  ok('Draai om: Roger rechts', await kant() == 'rechts' && await p.evaluate(() => { const x = q => $$('.kn').find(k => k.textContent.includes(q)).getBoundingClientRect().right; return x('Augustinus') < x('Isidorus') && x('Isidorus') < x('Adolphus') && x('Adolphus') < x('Aimé'); }));
  ok('Draai om: niets loopt uit beeld', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.keyboard.press('ArrowLeft'); await wacht(500); ok('Draai om: pijltje links gaat naar de vader', adres() == '/boom/2', adres());
  await p.keyboard.press('ArrowRight'); await wacht(500); ok('en pijltje rechts naar het kind', adres() == '/boom/1', adres());
  await p.click('[data-verder="1"]'); await wacht(900); ok('Oudere generaties schuift verder terug', await p.evaluate(() => /rond 1[67]/.test($('.kolommen').textContent)));
  await naar('#/heel'); await wacht(500);
  ok('de hele boom staat ook omgedraaid', await p.evaluate(() => V1.plaats(0) > .9 && V1.plaats(IX.get('16')) > V1.plaats(IX.get('759'))));
  await p.mouse.move(700, 300); await p.mouse.move(712, 304, { steps: 4 }); await wacht(1100);
  ok('Groter werkt omgedraaid', await p.evaluate(() => V1.uit.hov >= 0 && Math.max(...V1.uit.X) <= $('.doek canvas').clientWidth && Math.min(...V1.uit.X) >= 0));
  await p.click('.filters [data-om]'); await wacht(700); ok('en weer terug', await p.evaluate(() => V1.plaats(0) < .1));
  await p.click('.filters [data-om]'); await wacht(700); await p.goto(U + '#/'); await p.reload(); await wacht(2600);
  ok('de keuze blijft bewaard, ook op de startpagina', await p.evaluate(() => V1.plaats(0) > .9));
  await klaar('richting');
}

// Terug gaat overal één stap terug, ook binnen een pagina
async function terug(b) {
  const { p, naar, adres, klaar, wacht } = await open(b, PC);
  const stand = () => p.evaluate(() => JSON.stringify(hier.stand)), knop = async () => { await p.click('#terug'); await wacht(1000); };
  await p.goto(U); await wacht(1200);
  ok('Terug: op de startpagina is er nog niets om naar terug te gaan', await p.isHidden('#terug'));
  await p.click('.menu a[href="#/heel"]'); await wacht(700); const s = [await stand()];
  await p.mouse.move(700, 300); await p.mouse.move(712, 304, { steps: 4 }); await wacht(700); await p.mouse.down(); await p.mouse.up(); await wacht(400); s.push(await stand());
  await p.click('.kaartje [data-inzoom]'); await wacht(1100); s.push(await stand());
  const tak = await p.evaluate(() => V1.focus);
  await p.click('.kaartje [data-inzoom]'); await wacht(1100);
  ok('de tak van het kind is één vertakking terug', await p.evaluate(t => V1.focus == N[t][K], tak));
  const voor = await stand();
  await p.mouse.move(700, 400); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, -200); await wacht(50); } await wacht(500);
  const gezoomd = await stand() != voor; await knop(); ok('Terug: een reeks keer zoomen is één stap', gezoomd && await stand() == voor);
  const na = []; for (let i = 0; i < 3; i++) { await knop(); na.push(await stand()); }
  ok('Terug: van tak naar persoon naar de hele boom, stap voor stap', na.join() == s.reverse().join(), na.join(' '));
  await p.click('.zoomers [data-z="+"]'); await wacht(500); await p.keyboard.press('Escape'); await wacht(1000);
  ok('Escape zoomt weer uit', await stand() == s[2]);
  await naar('#/kaart'); await wacht(700); const k = await stand();
  await p.click('.pl-lijst [data-n]'); await wacht(900); ok('kaart: een plaats kiezen', await stand() != k);
  await knop(); ok('Terug: de kaart staat weer zoals voordien', await stand() == k);
  await knop(); ok('Terug: van de kaart naar de hele boom', adres() == '/heel');
  await naar('#/boom/16'); await wacht(500); await p.click('.taks'); await wacht(700);
  ok('in de boom staat vooraan een knop naar het kind', adres() == '/boom/8');
  const q = await p.context().newPage(); await q.goto(U + '#/boom/16'); await q.waitForTimeout(700); await q.click('#terug'); await q.waitForTimeout(500);
  ok('wie met een link binnenkomt, gaat met Terug naar de startpagina', q.url().endsWith('#/')); await q.close();
  await klaar('Terug');
}

// wie geen ouders heeft, het paneel naast de hele boom, de mail en de dag op de startpagina
async function rest(b) {
  const { p, naar, klaar, wacht } = await open(b, PC);
  await naar('#/boom/16'); const eind = await p.evaluate(() => N.map((q, i) => i).filter(i => i && !ouders(i).length).map(i => N[i][ID])); let goed = 0;
  const kies = [0, 1, 2, 3].map(k => eind[Math.floor(k * (eind.length - 1) / 3)]);
  for (const id of kies) { await p.evaluate(h => { location.hash = h; }, '#/boom/' + id); await wacht(500); goed += await p.evaluate(() => $$('span.spook').length == 2 && $$('.kn.hier').length == 1 && /Hier stopt deze tak/.test($('.werk').parentNode.textContent) && document.documentElement.scrollWidth <= innerWidth); }
  ok('het einde van een tak toont de tak, en twee lege plaatsen', goed == 4, kies.join(', '));
  await naar('#/heel'); const breed = () => p.evaluate(() => $('.doek').offsetWidth), voor = await breed();
  await p.click('.filters summary');
  ok('het paneel klapt in en de boom krijgt het hele scherm', await tot(p, () => V1.uit.rust) && await breed() > voor + 200 && /Toon opties/.test(await p.innerText('.filters summary')));
  await p.reload(); await wacht(700); ok('en blijft ingeklapt', await breed() > voor + 200);
  await p.click('.filters summary'); await wacht(800); ok('en klapt weer uit', await breed() == voor);
  await p.goto(U + '#/'); await p.reload(); await wacht(250);
  ok('de opening: eerst groeit de boom, de naam komt later', await p.evaluate(() => !!$('.p-start.opent') && getComputedStyle($('.op-knop')).opacity == '0'));
  await wacht(2300); ok('en na ruim twee seconden staat alles er', await p.evaluate(() => getComputedStyle($('.op-knop')).opacity == '1'));
  ok('onderaan staat wie de website maakte', /Victor Van Sande/.test(await p.textContent('.maker')));
  await naar('#/namen'); await naar('#/'); await wacht(300); ok('de opening speelt maar één keer', await p.evaluate(() => !$('.opent')));
  await p.click('[data-mail]'); await wacht(300);
  const link = await p.getAttribute('[data-mail-app]', 'href');
  ok('de mail heeft een onderwerp en de link', /^mailto:\?subject=De%20stamboom.*localhost/.test(link) && /outlook\.live\.com.*localhost/.test(await p.getAttribute('[data-mail-web]', 'href')));
  await p.click('[data-kopie]'); await wacht(200);
  ok('de link kopiëren', await p.evaluate(() => navigator.clipboard.readText()) == U && /gekopieerd/.test(await p.textContent('#mail [role=status]')));
  await p.keyboard.press('Escape'); await wacht(200);
  const kop = () => p.textContent('.dag h2'), vandaag = await kop();
  await p.click('[data-dag="1"]'); const morgen = await kop(); await p.click('[data-dag="0"]');
  ok('volgende dag, en terug naar vandaag', morgen != vandaag && await kop() == vandaag, morgen);
  ok('de dag is nooit leeg en zegt dat het vroeger was', /^Lang geleden, op \d+ /.test((await kop()).trim()) && await p.locator('.dag li').count() > 0, (await kop()).trim());
  await naar('#/boom/75'); await p.click('.menu [data-w=start]'); await wacht(400);
  ok('Home gaat naar de startpagina, op één adres', new URL(p.url()).hash == '#/' && await p.locator('.opening').count() == 1);
  await naar('#/simpel/16');
  ok('eenvoudige versie: van het menu enkel Home', await p.evaluate(() => $$('.menu a').filter(a => a.offsetWidth).map(a => a.innerText.trim()).join()) == 'Home');
  for (const h of ['#/bestaat-niet', '#/boom/99999999']) { await naar(h); ok('fout adres ' + h, /stopt hier/i.test(await p.textContent('h1'))); }
  await klaar('einde van een tak, paneel, mail en dag');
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
  await naar('#/boom/1'); await p.tap('[data-verder="1"]'); await wacht(1200); await p.evaluate(() => scrollBy(0, 700)); await wacht(300);
  ok('gsm: de knoppen om verder terug te gaan lopen mee', await p.evaluate(() => { const r = $('.verder').getBoundingClientRect(), k = $('.kop').getBoundingClientRect(); return podium.p.b > 0 && r.top >= k.bottom - 2 && r.top < k.bottom + 20 && document.documentElement.scrollWidth <= innerWidth; }));
  // een iPhone houdt onderaan 34 px vrij voor het streepje: dat mag enkel de balk onderaan raken
  const cd = await p.context().newCDPSession(p);
  await cd.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34 } }); await wacht(200);
  ok('de knoppen bovenaan zijn even hoog, ook met het streepje van de iPhone', await p.evaluate(() => new Set([...document.querySelectorAll('.rechts .knop, .rechts .ico')].filter(e => e.offsetWidth).map(e => e.offsetHeight)).size == 1));
  await naar('#/heel'); await wacht(300);
  const vinger = (type, ...q) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: q.length ? [{ x: q[0], y: q[1] }] : [] });
  await vinger('touchStart', 150, 360); await wacht(500); await vinger('touchMove', 156, 366); await wacht(900);
  ok('ingedrukt houden maakt de boom groter rond je vinger', await p.evaluate(() => V1.uit.hov >= 0 && !!V1.uit.X)); await vinger('touchEnd'); await wacht(500);
  ok('en loslaten houdt de namen in beeld, zonder kaartje', await p.evaluate(() => !!V1.uit.X && $('.kaartje').hidden && !$('.strook').hidden && +$('.strook').dataset.wie == V1.uit.hov));
  // een laag scherm: het paneel, het kaartje en de vensters blijven tussen de balken, en elke knop erin is te bereiken
  const past = kies => p.evaluate(kies => {
    const v = $(kies), r = v.getBoundingClientRect(), balk = $('.menu').getBoundingClientRect(), venster = v.matches('dialog');
    const boven = venster ? 0 : $('.kop').getBoundingClientRect().bottom, onder = venster || balk.top < 100 ? innerHeight : balk.top;
    const mis = [...v.querySelectorAll('button, a, input, summary')].filter(k => k.offsetWidth).filter(k => {
      k.scrollIntoView({ block: 'nearest' });
      const q = k.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return !e || !(k.contains(e) || e.closest('label')?.contains(k));
    }).map(k => k.textContent.trim().slice(0, 20));
    return r.top >= boven - 1 && r.bottom <= onder + 1 && !mis.length ? '' : `${kies} van ${r.top | 0} tot ${r.bottom | 0}, onbereikbaar: ${mis}`;
  }, kies);
  const mis = [];
  for (const [width, height] of [[393, 671], [360, 560], [667, 320], [852, 330]]) {
    await p.setViewportSize({ width, height });
    await naar('#/heel'); await p.evaluate(() => { $('.filters').open = true; }); await wacht(450); mis.push(await past('.filters'));
    if (width < 700) { await p.touchscreen.tap(width / 2, 78); await wacht(400); mis.push(await p.evaluate(() => $('.filters').open || !$('.kaartje').hidden ? 'een tik op de boom sluit de lade niet' : '')); }
    await naar('#/heel/16'); await wacht(500); mis.push(await past('.kaartje'));
    await p.evaluate(() => $('#zoekknop').click()); await wacht(350); mis.push(await past('#zoek')); await p.evaluate(() => $('#zoek').close());
    await naar('#/'); await p.evaluate(() => $('[data-mail]').click()); await wacht(350); mis.push(await past('#mail')); await p.evaluate(() => $('#mail').close());
  }
  ok('gsm: op een laag of liggend scherm valt niets weg', !mis.some(Boolean), mis.filter(Boolean).join(' / '));
  {
    // Alles met de vingers: schuiven wijst aan, loslaten opent, inzoomen komt bij mensen uit en een veeg glijdt uit
    const c = await b.newContext({ ...devices['iPhone 13'], locale: 'nl-BE' }), p = await c.newPage(), cd = await c.newCDPSession(p), wacht = ms => p.waitForTimeout(ms);
    const raak = (type, ...q) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
    await p.goto(U + '#/heel'); await wacht(1200);
    await p.touchscreen.tap(200, 300); await wacht(900);
    ok('gsm: een tik op de hele boom zoomt eerst in, en de uitleg blijft', await p.evaluate(() => V1.stand.z[0] > 3 && $('.kaartje').hidden && !!$('.veeg')));
    await p.evaluate(() => { $('[data-z="0"]').click() }); await wacht(900);
    const zin = await p.evaluate(() => $('.veeg').checkVisibility());
    await raak('touchStart', [90, 250]);
    for (let i = 1; i < 25; i++) { await raak('touchMove', [90 + i * 2, 250 + i * 4]); await wacht(16) }
    await wacht(400);
    const wie = await p.evaluate(() => V1.uit.hov);
    await raak('touchEnd'); await wacht(500);
    ok('gsm: in Alles schuif je met een vinger over de namen', zin && wie >= 0 && await p.evaluate(() => $('.kaartje').hidden && !$('.strook').hidden && !!V1.uit.X), wie);
    // een tik naast een naam sluit enkel, een tik op de strook opent
    await p.touchscreen.tap(375, 80); await wacht(2000);
    ok('gsm: een tik in een leeg stuk opent niemand', await p.evaluate(() => $('.kaartje').hidden && $('.strook').hidden && !V1.uit.X && V1.stand.v < 0 && V1.stand.z == 0));
    await raak('touchStart', [90, 250]); await raak('touchMove', [96, 270]); await raak('touchMove', [120, 330]); await wacht(600); await raak('touchEnd'); await wacht(300);
    const nu = await p.evaluate(() => +$('.strook').dataset.wie); await p.tap('.strook'); await wacht(500);
    ok('gsm: een tik op de strook opent het kaartje', await p.evaluate(i => i > 0 && V1.stand.v == i && !$('.kaartje').hidden && $('.strook').hidden, nu), nu);
    ok('gsm: lang duwen op de boom selecteert geen tekst', await p.evaluate(() => ['.doek', '.doek canvas', '.kaartje h2', 'h1'].every(q => getComputedStyle($(q)).userSelect == 'none') && !getSelection().toString()));
    await p.evaluate(() => { $('[data-z="0"]').click() }); await wacht(900);
    await raak('touchStart', [150, 250], [240, 350]);
    for (let i = 1; i < 20; i++) { await raak('touchMove', [150 - i * 5, 250 - i * 8], [240 + i * 5, 350 + i * 8]); await wacht(16) }
    await raak('touchEnd'); await wacht(400);
    await raak('touchStart', [300, 400]);
    for (let i = 1; i < 10; i++) { await raak('touchMove', [300 - i * 9, 400 - i * 3]); await wacht(16) }
    await raak('touchEnd');
    const x = await p.evaluate(() => V1.stand.z[2]); await wacht(900);
    ok('gsm: na een veeg glijdt de boom zacht uit', await p.evaluate(x => V1.stand.z[0] > 2 && V1.stand.z[2] < x - .05 && !$('.veeg'), x), x);
    // een tik die de glijdende boom tegenhoudt, opent niemand
    await raak('touchStart', [100, 300]);
    for (let i = 1; i < 10; i++) { await raak('touchMove', [100 + i * 14, 300 + i * 4]); await wacht(16) }
    await raak('touchEnd'); await wacht(60); await p.touchscreen.tap(200, 300); await wacht(500);
    ok('gsm: een tik die de boom tegenhoudt, opent niemand', await p.evaluate(() => $('.kaartje').hidden && V1.stand.v < 0));
    await c.close();
  }
  // met de knop Terug erbij is de menubalk het volst
  const breed = [];
  await naar('#/boom/1');
  for (const width of [320, 340, 360, 393, 480, 621, 640, 668, 683, 753, 768, 821, 901]) {
    await p.setViewportSize({ width, height: 700 }); await wacht(40);
    // een venster op een pc heeft nog een schuifbalk van 15 px, een gsm niet
    if (await p.evaluate(balk => { $('.kop').style.right = balk + 'px'; return $('.rechts').getBoundingClientRect().right > innerWidth - balk - 4 || $('#terug').hidden; }, width > 620 ? 15 : 0)) breed.push(width);
  }
  ok('de menubalk past op elke breedte, ook met Terug', !breed.length, breed.join(' '));
  // de boom op de startpagina is overal aan te wijzen: geen knop ligt erover, en de titel laat de muis door
  const dek = [], af = [];
  await naar('#/');
  for (const [width, height] of [[393, 671], [683, 620], [920, 700], [1024, 768], [1280, 600], [1366, 641], [1440, 900], [1920, 960]]) {
    await p.setViewportSize({ width, height }); await wacht(120);
    if (await p.evaluate(() => {
      const c = $('.opening canvas').getBoundingClientRect(), t = $('.op-titel').getBoundingClientRect();
      const over = [...document.querySelectorAll('.op-knop .knop')].some(k => { const r = k.getBoundingClientRect(); return r.top < c.bottom && r.bottom > c.top; });
      return over || innerWidth > 900 && document.elementFromPoint(t.left + 40, t.top + 40).localName != 'canvas';
    })) dek.push(width + 'x' + height);
    // het masker van de opening knipt op het vak van de titel: de letters moeten daar helemaal in passen
    if (await p.evaluate(() => {
      const h = $('.op-titel h1'), s = getComputedStyle(h), c = document.createElement('canvas').getContext('2d'), m = h.appendChild(document.createElement('i'));
      m.style.cssText = 'display:inline-block;width:0;height:0'; const lijn = m.getBoundingClientRect().bottom; m.remove();
      c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const i = c.measureText('CAERELS'), r = h.getBoundingClientRect();
      return lijn - i.actualBoundingBoxAscent < r.top || lijn + i.actualBoundingBoxDescent > r.bottom;
    })) af.push(width + 'x' + height);
  }
  ok('start: niets ligt over de boom', !dek.length, dek.join(' '));
  ok('start: de naam is nergens afgesneden', !af.length, af.join(' '));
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
  await wacht(1000);
  ok('het boompje toont waar je zit', await p.evaluate(() => { const r = $('.s-waar .sil').getBoundingClientRect(), q = $('.w-punt:not(.begin)').getBoundingClientRect(); return /^1 van de 59/.test($('.s-waar p').textContent) && Math.abs(q.x + q.width / 2 - r.x - r.width * SX(1) / 200) < 2 && Math.abs(q.y + q.height / 2 - r.y - r.height * SY(1) / 100) < 2; }));
  await naar('#/simpel/16');
  ok('gezin, tijd en zekerheid staan erop', await p.evaluate(() => $$('.s-blok').length == 4 && $$('.s-blok li').length > 8 && $$('.s-groot a').length == 4));
  await p.tap('[data-zoeken]'); await wacht(300);
  ok('Zoek een naam opent het zoekvenster', await p.evaluate(() => $('#zoek').open));
  await klaar('eenvoudige versie');
}

(async () => {
  const b = await chromium.launch();
  const enkel = process.argv[2]?.split(',');
  await Promise.all([boom, verder, alles, aanwijzen, jaren, richting, terug, rest, gsm, eenvoudig].filter(t => !enkel || enkel.includes(t.name)).map(t => t(b).catch(e => ok(t.name + ' is gestopt', false, e.message.slice(0, 300)))));
  await b.close();
  console.log(uit.join('\n'));
  process.exit(fouten ? 1 : 0);
})();
