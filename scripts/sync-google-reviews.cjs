// Source unique du nombre d'avis Google : google-reviews.json (relevé manuel, gratuit, sans API payante).
// Mise à jour : modifier google-reviews.json (count + checkedAt) puis `node scripts/sync-google-reviews.cjs`.
// Le script réécrit les pages concernées et le gabarit build-en.cjs ; `--check` vérifie sans écrire (utilisé par le test).
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'google-reviews.json'), 'utf8'));
const { count, rating } = data;
if (!Number.isInteger(count) || count < 1 || !(rating >= 1 && rating <= 5)) throw new Error('google-reviews.json invalide');
const fr = rating.toFixed(1).replace('.', ',');
const en = rating.toFixed(1);
const RULES = [
  [/(<b>)[0-9][,.][0-9](<\/b><div><span class="stars">★★★★★<\/span><small>)\d+( avis sur Google<\/small>)/, (m, a, b, c) => `${a}${fr}${b}${count}${c}`, ['avis.html', 'index.html', 'reservation/index.html']],
  [/(★★★★★ )[0-9][,.][0-9]( · )\d+( avis Google<\/a>)/, (m, a, b, c) => `${a}${fr}${b}${count}${c}`, ['contact.html']],
  [/(<b>)[0-9][,.][0-9](<\/b><div><span class="stars">★★★★★<\/span><small>)\d+( Google reviews<\/small>)/, (m, a, b, c) => `${a}${en}${b}${count}${c}`, ['en/index.html', 'scripts/build-en.cjs']],
  [/(★★★★★ )[0-9][,.][0-9]( · )\d+( Google reviews<\/a>)/, (m, a, b, c) => `${a}${en}${b}${count}${c}`, ['en/contact.html', 'scripts/build-en.cjs']],
];
const check = process.argv.includes('--check');
let bad = 0;
for (const [re, fn, files] of RULES) {
  for (const f of files) {
    const p = path.join(root, f);
    const src = fs.readFileSync(p, 'utf8');
    if (!re.test(src)) { console.error(`motif introuvable : ${f}`); bad++; continue; }
    const out = src.replace(new RegExp(re.source, 'g'), fn);
    if (out !== src) { if (check) { console.error(`à synchroniser : ${f}`); bad++; } else fs.writeFileSync(p, out); }
  }
}
process.exit(bad ? 1 : 0);
