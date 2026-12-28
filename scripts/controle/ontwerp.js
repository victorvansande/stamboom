// Kijkt na of style.css de vaste maten uit ONTWERP.md volgt: node scripts/controle/ontwerp.js
// Afgeleid van tools/ontwerp.js in de repo victorvansande/cv. Geeft code 1 bij een afwijking.
const fs = require('fs'), path = require('path');
const lees = f => fs.readFileSync(path.join(__dirname, '../..', f), 'utf8');
let fout = 0;
const meld = (regel, wat) => { fout++; console.log(`style.css:${regel}  ${wat}`); };
lees('style.css').replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' ')).split('\n').forEach((r, i) => {
  // elke eigenschap apart, met de selector ervoor
  for (const m of r.matchAll(/([^{};]*)\{([^{}]*)\}/g)) for (const d of m[2].split(';')) {
    const [naam, ...rest] = d.split(':'), w = rest.join(':'), waar = `${m[1].trim().slice(-60)} { ${d.trim().slice(0, 80)} }`;
    if (!w || naam.trim().startsWith('--')) continue;
    if (naam.trim() == 'border-radius') for (const g of w.matchAll(/([\d.]+)px/g)) if (+g[1] > 2 && !/aanuit/.test(m[1])) meld(i + 1, `hoek ${g[0]}, gebruik --r-xs tot --r-xl: ${waar}`);
    if (/^(row-|column-)?gap$|^(padding|margin)/.test(naam.trim())) for (const g of w.matchAll(/(?<![\w.(-])(\d+(?:\.\d+)?)px/g)) if (+g[1] % 4 && ![1, 2, 6].includes(+g[1])) meld(i + 1, `tussenruimte ${g[0]} is geen stap van 4: ${waar}`);
    if (/cubic-bezier/.test(w) && !/maan/.test(m[1])) meld(i + 1, `losse curve, gebruik een van de vier: ${waar}`);
    if (naam.trim() == 'box-shadow' && !/none|var\(|inset/.test(w)) meld(i + 1, `losse schaduw: ${waar}`);
  }
});
for (const f of ['index.html', 'app.js', 'boom.js', 'hulp.js', 'paginas.js', 'kaart.js', 'verhalen.js', 'veld.js']) lees(f).split('\n').forEach((r, i) => { if (/—|&mdash;/.test(r)) { fout++; console.log(`${f}:${i + 1}  em-dash`); } });
console.log(fout ? `\n${fout} afwijking(en).` : 'Alles volgt de vaste maten.');
process.exit(fout ? 1 : 0);
