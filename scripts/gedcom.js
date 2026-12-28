// Maakt documenten/stamboom-caerels.ged uit personen.js, voor wie de boom in een stamboomprogramma wil openen.
//   node scripts/gedcom.js [uit.ged]
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..'), uit = process.argv[2] || path.join(R, 'documenten/stamboom-caerels.ged');
// hulp.js verwacht een pagina: hier volstaat een lege
const leeg = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : leeg, apply: () => leeg, set: () => true });
const bak = { document: leeg, window: leeg, matchMedia: () => ({ matches: false }), innerWidth: 1280, innerHeight: 800, console };
vm.createContext(bak);
const lees = f => fs.readFileSync(path.join(R, f), 'utf8');
vm.runInContext(lees('personen.js') + '\n' + lees('hulp.js') + '\nglobalThis.X={N,HUW,BR,ID,V,NM,GB,GP,OV,OP,F,M,SRC,NOTA,vrouw,jaar,zekerheid,DOOP}', bak);
const { N, HUW, BR, ID, V, NM, GB, GP, OV, OP, F, M, SRC, NOTA, vrouw, jaar, zekerheid, DOOP } = bak.X;

const MND = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const dt = s => {
  const b = s.match(/^tussen (\d+) en (\d+)$/); if (b) return `BET ${b[1]} AND ${b[2]}`;
  const m = s.match(/(?:(\d\d)-)?(\d\d)-(\d{4})/), q = m ? (m[1] ? +m[1] + ' ' : '') + MND[m[2] - 1] + ' ' + m[3] : jaar(s);
  return !q ? '' : (s.startsWith('±') ? 'ABT ' : /^v[oó]+r/.test(s) ? 'BEF ' : s.startsWith('na ') ? 'AFT ' : '') + q;
};
const r = ['0 HEAD', '1 SOUR StamboomCaerels', '1 SUBM @U1@', '1 GEDC', '2 VERS 5.5.1', '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '1 LANG Dutch', '0 @U1@ SUBM', '1 NAME Stamboom Caerels'];
// een regel mag hoogstens 255 tekens tellen, en de volgende gaat midden in een woord verder
const noot = t => t.match(/\S(?:.{0,198}\S)?(?=\S|$)/g).forEach((d, n) => r.push((n ? '2 CONC ' : '1 NOTE ') + d));
const paar = new Map(), als = new Map();
N.forEach((p, i) => { const k = p[F] + '+' + p[M]; if (p[F] >= 0 || p[M] >= 0) paar.has(k) ? paar.get(k)[2].push(i) : paar.set(k, [p[F], p[M], [i]]); });
for (const [k, [a, b]] of paar) for (const q of [a, b]) if (q >= 0) als.set(q, (als.get(q) || []).concat(k));
const nr = new Map([...paar.keys()].map((k, n) => [k, n + 1])), fid = k => `@F${nr.get(k)}@`;
N.forEach((p, i) => {
  r.push(`0 @I${p[ID]}@ INDI`, `1 NAME ${p[V]} /${p[NM]}/`, `1 SEX ${vrouw(i) ? 'F' : 'M'}`);
  for (const [k, d, pl] of [[DOOP.has(i) ? 'CHR' : 'BIRT', p[GB], p[GP]], ['DEAT', p[OV], p[OP]]]) if (d || pl) { r.push('1 ' + k); if (dt(d)) r.push('2 DATE ' + dt(d)); if (pl) r.push('2 PLAC ' + pl); }
  const eigen = p[F] + '+' + p[M]; if (paar.has(eigen)) r.push('1 FAMC ' + fid(eigen));
  for (const k of als.get(i) || []) r.push('1 FAMS ' + fid(k));
  noot(zekerheid(i)[1] + (p[NOTA] ? ' ' + p[NOTA] : '') + (p[SRC].length ? ' Bron: ' + p[SRC].map(s => BR[s]?.[0]).filter(Boolean).join(', ') : ''));
});
for (const [k, [a, b, c]] of paar) {
  r.push(`0 ${fid(k)} FAM`); if (a >= 0) r.push(`1 HUSB @I${N[a][ID]}@`); if (b >= 0) r.push(`1 WIFE @I${N[b][ID]}@`);
  for (const q of c) r.push(`1 CHIL @I${N[q][ID]}@`);
  const h = HUW[k]; if (h) { r.push('1 MARR'); if (dt(h[0])) r.push('2 DATE ' + dt(h[0])); if (h[1]) r.push('2 PLAC ' + h[1]); }
}
r.push('0 TRLR');
fs.writeFileSync(uit, r.join('\r\n') + '\r\n');
console.log(`${N.length} mensen, ${paar.size} gezinnen in ${path.relative(process.cwd(), uit)}`);
