const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'scripts', 'serenity-control-center', 'reports');
fs.mkdirSync(OUT, { recursive: true });

const AUDITS = {
  bons: {
    name: 'Bons cadeaux',
    commands: [
      ['cmd', ['/d', '/c', 'serenity-bons-audit.cmd']],
    ]
  },
  reservations: {
    name: 'Réservations',
    commands: [
      ['node', ['--test', 'tests/booking-price.test.cjs', 'tests/booking-transport.test.cjs', 'tests/booking-conversion.test.cjs', 'tests/reservation-phone.test.cjs', 'tests/slot-share-link.test.cjs']]
    ]
  },
  coherence: {
    name: 'Coherence site, Gestion, Firebase et Stripe',
    commands: [
      ['node', ['--test', 'tests/voucher-secure-link.test.cjs', 'tests/voucher-confidentiality.test.cjs', 'tests/no-apps-script-fallback.test.cjs']]
    ]
  },
  publication: {
    name: 'Sécurité de publication',
    commands: [
      ['node', ['--test', 'tests/french-only.test.cjs', 'tests/legacy-language-pages.test.cjs', 'tests/apercu-partage.test.cjs']]
    ]
  },
  responsive: {
    name: 'Responsive et accessibilité',
    commands: [
      ['node', ['--test', 'tests/commun.test.cjs', 'tests/reservation-phone.test.cjs', 'tests/apercu-partage.test.cjs']]
    ]
  },
  performance: {
    name: 'Performance',
    commands: [
      ['node', ['--test', 'tests/promo-notice.test.cjs', 'tests/offer-end.test.cjs']]
    ]
  },
  french: {
    name: 'Qualité du français',
    commands: [
      ['node', ['--test', 'tests/french-only.test.cjs']]
    ]
  }
};

const args = process.argv.slice(2);
const names = args.length === 0 || args.includes('all') ? Object.keys(AUDITS) : args;
const results = [];

for (const key of names) {
  const audit = AUDITS[key];
  if (!audit) {
    results.push({ key, status: 'unknown', stdout: '', stderr: `Audit inconnu: ${key}` });
    continue;
  }
  let stdout = '';
  let stderr = '';
  let status = 0;
  for (const [command, commandArgs] of audit.commands) {
    const result = spawnSync(command, commandArgs, { cwd: ROOT, encoding: 'utf8', shell: false });
    stdout += result.stdout || '';
    stderr += result.stderr || '';
    status = status || result.status || 0;
  }
  results.push({ key, name: audit.name, status, stdout, stderr });
  console.log(`[${status === 0 ? 'OK' : 'ERREUR'}] ${audit.name}`);
}

const report = { generatedAt: new Date().toISOString(), detectionOnly: true, results };
fs.writeFileSync(path.join(OUT, 'control-center.json'), JSON.stringify(report, null, 2));

const html = `<!doctype html><meta charset="utf-8"><title>Serenity Control Center</title>
<style>body{font:16px system-ui;margin:24px}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;text-align:left}.ok{color:#176b42}.bad{color:#9b241f}pre{max-height:260px;overflow:auto;background:#f6f6f6;padding:10px}</style>
<h1>Serenity Control Center</h1><p>Mode détection uniquement — aucune publication automatique.</p>
<table><tr><th>Audit</th><th>Statut</th><th>Sortie</th></tr>${results.map(r => `<tr><td>${r.name || r.key}</td><td class="${r.status === 0 ? 'ok' : 'bad'}">${r.status === 0 ? 'OK' : 'À corriger'}</td><td><pre>${(r.stdout + r.stderr).replace(/[<&]/g, c => ({'<':'&lt;','&':'&amp;'}[c]))}</pre></td></tr>`).join('')}</table>`;
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log(`Rapport: ${path.join(OUT, 'index.html')}`);
