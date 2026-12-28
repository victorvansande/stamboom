// Kijkt personen.js na zonder de scripts die het maakten: klopt de boom op zichzelf?
//   node scripts/controle/gegevens.js [alles]
// Fouten geven code 1. Met "alles" staan ook de waarschuwingen erbij: jaartallen die niet samen kunnen (die horen een nota te hebben).
const fs = require('fs'), path = require('path'), vm = require('vm');
const bak = {};
vm.createContext(bak);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../../personen.js'), 'utf8') + ';globalThis.X={N,HUW,BR,PL}', bak);
const { N, HUW, BR, PL } = bak.X;
const [ID, V, NM, GB, GP, OV, OP, J, D, F, M, Z, TK, S, G, K, Y, SRC, NOTA] = Array(20).keys();
const jaar = s => +(String(s).match(/\d{4}(?!.*\d{4})|^\d{3}$/) || [0])[0];
const wie = i => `${N[i][ID]} ${(N[i][V] + ' ' + N[i][NM]).trim()} (${N[i][GB]} tot ${N[i][OV]})`;
const fouten = {}, waarschuwing = {};
const fout = (soort, t) => (fouten[soort] ??= []).push(t), let_op = (soort, t) => (waarschuwing[soort] ??= []).push(t);

const DATUM = /^(± |na |v(oo|óó)r )?(\d\d-)?(\d\d-)?\d{4}$|^\d{3}$|^tussen \d{4} en \d{4}$/, ids = new Set();
N.forEach((p, i) => {
  if (ids.has(String(p[ID]))) fout('dubbele code', wie(i));
  ids.add(String(p[ID]));
  for (const d of [p[GB], p[OV]]) {
    if (d && !(DATUM.test(d) && (p[TK] == 8 || jaar(d) > 999))) fout('vreemde datum', `${d} bij ${wie(i)}`);
    const m = d.match(/^(\d\d)-(\d\d)-(\d{4})$/);
    if (m && new Date(Date.UTC(+m[3], m[2] - 1, +m[1])).getUTCDate() != +m[1]) fout('onbestaande dag', `${d} bij ${wie(i)}`);
  }
  for (const t of [p[V], p[NM], p[GP], p[OP], p[NOTA]]) if (/undefined|null|NaN|\s{2}|^\s|\s$|—|–/.test(t)) fout('vreemde tekst', `${JSON.stringify(t)} bij ${wie(i)}`);
  for (const pl of [p[GP], p[OP]]) if (pl && !PL[pl]) let_op('plaats niet op de kaart', pl);
  for (const s of p[SRC]) if (!BR[s]) fout('onbekende bron', `${s} bij ${wie(i)}`);
  if ('AB'.includes(p[Z]) && !p[SRC].length) fout('bevestigd zonder bron', wie(i));
  if (i && N[p[K]]?.[F] != i && N[p[K]]?.[M] != i) fout('kind en ouder wijzen niet naar elkaar', wie(i));
  if (p[F] >= 0 && p[F] == p[M]) fout('vader is ook moeder', wie(i));
  for (const [o, rol] of [[p[F], 'vader'], [p[M], 'moeder']]) {
    if (o < 0) continue;
    if ((N[o][S] == 'm') != (rol == 'moeder')) fout('man als moeder of omgekeerd', `${wie(i)} < ${rol} ${wie(o)}`);
    const kind = jaar(p[GB]), a = jaar(N[o][GB]), dood = jaar(N[o][OV]);
    if ((kind && a && (kind - a < 12 || kind - a > (rol == 'vader' ? 85 : 60))) || (kind && dood && dood < kind - 1))
      (p[NOTA] ? let_op : fout)('jaartallen die niet samen kunnen' + (p[NOTA] ? '' : ', zonder nota'), `${wie(i)} < ${rol} ${wie(o)}`);
  }
});
for (const [k, h] of Object.entries(HUW)) for (const i of k.split('+').map(Number)) {
  const j = jaar(h[0]);
  if (j && jaar(N[i][GB]) && (j - jaar(N[i][GB]) < 14 || j - jaar(N[i][GB]) > 80)) fout('leeftijd bij het huwelijk', `${j}: ${wie(i)}`);
  if (j && jaar(N[i][OV]) && j > jaar(N[i][OV])) fout('huwelijk na de dood', `${j}: ${wie(i)}`);
}
// niemand mag zijn eigen voorouder zijn, en iedereen moet vanaf Roger te bereiken zijn
const staat = [];
const loop = i => { if (staat[i] == 1) fout('kring', wie(i)); if (staat[i]) return; staat[i] = 1; for (const o of [N[i][F], N[i][M]]) if (o >= 0) loop(o); staat[i] = 2; };
loop(0);
N.forEach((p, i) => staat[i] || fout('niet te bereiken', wie(i)));

const toon = o => Object.entries(o).forEach(([k, l]) => console.log(`\n${k}: ${l.length}\n  ` + [...new Set(l)].slice(0, 40).join('\n  ')));
toon(fouten);
if (process.argv[2] == 'alles') toon(waarschuwing);
const n = Object.values(fouten).flat().length;
console.log(`\n${N.length} mensen, ${N.filter(p => p[TK] != 8).length} in de familie. ${n ? n + ' fouten.' : 'Geen fouten.'}`);
process.exit(n ? 1 : 0);
