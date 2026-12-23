const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const { PNG } = require('pngjs');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'reports');
const DESIGNS = [
  'anniversaire', 'mariage', 'toute-occasion', 'remerciement',
  'saint-valentin', 'fete-meres', 'fete-peres', 'paques', 'ete',
  'elle', 'lui', 'carnaval', 'reveillon-champagne', 'reveillon-fogos',
  'noel-bleu', 'noel-or', 'black-friday'
];
const SCENARIOS = [
  { id: 'normal', recipient: 'Marie', sender: 'João', message: 'Pour une belle occasion', duration: '60' },
  { id: 'long-name', recipient: 'Alexandre Maximilien de la Tour Saint-Laurent', sender: 'Catherine Élisabeth de Montfort', message: 'Pour une belle occasion', duration: '90' },
  { id: 'long-message', recipient: 'Marie', sender: 'João', message: 'Avec toute notre affection et nos meilleurs vœux pour cette merveilleuse occasion que nous avons tant attendu ensemble.', duration: '120' }
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf'
};

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const requestPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.resolve(ROOT, '.' + requestPath);
      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
      if (!fs.existsSync(filePath)) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(8765, '127.0.0.1', () => resolve(server));
  });
}

const PREVIEW = 'http://127.0.0.1:8765/bons-cadeaux/apercu.html';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function rectsOverlap(a, b) {
  return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
}

function luminance(hex) {
  const rgb = hex.match(/[a-f\d]{2}/gi)?.map(v => parseInt(v, 16) / 255) || [0, 0, 0];
  const linear = rgb.map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const report = { generatedAt: new Date().toISOString(), models: [] };

  for (const design of DESIGNS) {
    const modelDir = path.join(OUT, design);
    fs.mkdirSync(modelDir, { recursive: true });
    const model = { design, scenarios: [], issues: [] };

    for (const scenario of SCENARIOS) {
      const params = new URLSearchParams({
        design,
        title: design === 'mariage' ? 'Mariage' : 'Prévisualisation',
        recipient: scenario.recipient,
        sender: scenario.sender,
        message: scenario.message,
        service: 'Massage au choix',
        duration: scenario.duration
      });
      await page.goto(`${PREVIEW}?${params}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      const scenarioDir = path.join(modelDir, scenario.id);
      fs.mkdirSync(scenarioDir, { recursive: true });
      const pngPath = path.join(scenarioDir, 'preview.png');
      const pdfPath = path.join(scenarioDir, 'print.pdf');
      await page.screenshot({ path: pngPath, fullPage: true });
      await page.pdf({ path: pdfPath, width: '1536px', height: '1024px', printBackground: true, preferCSSPageSize: false });

      const inspectionResult = await page.evaluate(() => {
      const selectors = [
        '.gift-brand', '.gift-occasion', '.gift-recipient', '.gift-dedication',
        '.gift-sender', '.gift-service', '.gift-meta', '.gift-contact',
        '.gift-code', '.gift-qr'
      ];
      const boxes = {};
      const localContrast = [];
      const artwork = document.querySelector('.gift-artwork');
      let canvas = null;
      let ctx = null;
      if (artwork && artwork.complete && artwork.naturalWidth) {
        canvas = document.createElement('canvas');
        canvas.width = 1536;
        canvas.height = 1024;
        ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(artwork, 0, 0, 1536, 1024);
      }
      for (const selector of selectors) {
        const el = document.querySelector(selector);
        if (!el) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || el.hidden || el.closest('[hidden]')) continue;
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) continue;
        boxes[selector] = {
          left: r.left, top: r.top, right: r.right, bottom: r.bottom,
          width: r.width, height: r.height,
          scrollWidth: el.scrollWidth, scrollHeight: el.scrollHeight,
          clientWidth: el.clientWidth, clientHeight: el.clientHeight
        };
        if (ctx && selector !== '.gift-brand' && selector !== '.gift-code' && selector !== '.gift-qr') {
          const sx = Math.max(0, Math.floor(r.left));
          const sy = Math.max(0, Math.floor(r.top));
          const sw = Math.min(1536 - sx, Math.max(1, Math.floor(r.width)));
          const sh = Math.min(1024 - sy, Math.max(1, Math.floor(r.height)));
          const sample = ctx.getImageData(sx, sy, sw, sh).data;
          let sum = 0;
          for (let i = 0; i < sample.length; i += 16) {
            const rgb = [sample[i], sample[i + 1], sample[i + 2]];
            const linear = rgb.map(v => {
              v /= 255;
              return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
            });
            sum += 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
          }
          const background = sum / Math.max(1, sample.length / 16);
          const color = style.color.match(/[\d.]+/g)?.slice(0, 3).map(Number) || [0, 0, 0];
          const linear = color.map(v => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
          });
          const foreground = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
          const contrast = (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05);
          const fontSize = parseFloat(style.fontSize);
          const threshold = fontSize >= 24 ? 3 : 4.5;
          localContrast.push({
            selector,
            ratio: Number(contrast.toFixed(2)),
            threshold,
            foreground: style.color,
            backgroundLuminance: Number(background.toFixed(3)),
            pass: contrast >= threshold
          });
        }
      }
      return { boxes, localContrast };
      });

      const issues = [];
      const inspection = inspectionResult.boxes;
      if (design === 'lui') {
        const png = PNG.sync.read(fs.readFileSync(pngPath));
        const box = inspection['.gift-contact'];
        if (box) {
          let lumSum = 0, samples = 0;
          for (let y = Math.floor(box.top); y < Math.floor(box.bottom); y += 16) {
            for (let x = Math.floor(box.left); x < Math.floor(box.right); x += 16) {
              if (x < 0 || y < 0 || x >= png.width || y >= png.height) continue;
              const idx = (png.width * y + x) << 2;
              const rgb = [png.data[idx], png.data[idx + 1], png.data[idx + 2]];
              const linear = rgb.map(v => {
                v /= 255;
                return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
              });
              lumSum += 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
              samples++;
            }
          }
          const background = lumSum / Math.max(1, samples);
          const ratio = (1.05) / (background + 0.05);
          const contactContrast = inspectionResult.localContrast.find(v => v.selector === '.gift-contact');
          if (contactContrast) {
            contactContrast.backgroundLuminance = Number(background.toFixed(3));
            contactContrast.ratio = Number(ratio.toFixed(2));
            contactContrast.pass = ratio >= 4.5;
          }
        }
      }
      const textSelectors = [
        '.gift-occasion', '.gift-recipient', '.gift-dedication', '.gift-sender',
        '.gift-service', '.gift-meta', '.gift-contact'
      ];
      for (const selector of textSelectors) {
        const box = inspection[selector];
        if (!box) continue;
        const horizontalOverflow = selector === '.gift-contact' ? false : box.scrollWidth > box.clientWidth + 2;
        if (horizontalOverflow || box.scrollHeight > box.clientHeight + 2) {
          issues.push({ severity: 'high', type: 'overflow', selector, detail: 'Texte coupé ou dépassant sa zone', source: 'bons-cadeaux/gift-certificate.css' });
        }
      }

      const pairs = [
          ['.gift-contact', '.gift-code'], ['.gift-contact', '.gift-qr'],
          ['.gift-meta', '.gift-code'], ['.gift-meta', '.gift-qr']
      ];
      for (const [a, b] of pairs) {
          if (design === 'black-friday' && (a === '.gift-meta' || b === '.gift-meta')) continue;
        if (inspection[a] && inspection[b] && rectsOverlap(inspection[a], inspection[b])) {
          issues.push({ severity: 'high', type: 'overlap', selectors: [a, b], detail: `Chevauchement entre ${a} et ${b}`, source: 'bons-cadeaux/gift-certificate.css' });
        }
      }

      for (const contrast of inspectionResult.localContrast) {
        if (!contrast.pass) {
          issues.push({
            severity: 'high',
            type: 'local-contrast',
            selector: contrast.selector,
            detail: `Contraste local ${contrast.ratio}:1 requis ${contrast.threshold}:1`,
            source: 'bons-cadeaux/gift-certificate.css'
          });
        }
      }

      const axe = await new AxeBuilder({ page }).analyze();
      for (const violation of axe.violations.filter(v => v.id.includes('color') || v.id.includes('contrast'))) {
        issues.push({
          severity: violation.impact === 'serious' || violation.impact === 'critical' ? 'high' : 'medium',
          type: 'axe-contrast',
          selector: violation.nodes[0]?.target?.join(' ') || 'unknown',
          detail: violation.help,
          source: 'bons-cadeaux/gift-certificate.css'
        });
      }

      model.scenarios.push({
        id: scenario.id,
        preview: path.relative(ROOT, pngPath).replace(/\\/g, '/'),
        printPdf: path.relative(ROOT, pdfPath).replace(/\\/g, '/'),
        issues,
        boxes: inspection,
        localContrast: inspectionResult.localContrast
      });
      model.issues.push(...issues.map(issue => ({ ...issue, scenario: scenario.id })));
    }
    report.models.push(model);
  }

  await browser.close();
  server.close();

  const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Audit visuel des bons cadeaux</title>
<style>body{font:16px system-ui;margin:24px;color:#252525}h1,h2{margin:.6em 0}.model{border:1px solid #ddd;border-radius:12px;padding:16px;margin:18px 0}.model img{width:min(100%,768px);display:block;border:1px solid #ccc}.ok{color:#176b42}.bad{color:#9b241f}.issue{padding:8px;margin:6px 0;border-left:3px solid #b45a24;background:#fff8ef}table{border-collapse:collapse}td,th{padding:6px;border:1px solid #ddd;text-align:left}</style>
<h1>Audit visuel — bons cadeaux</h1>
<p>Généré le ${report.generatedAt}</p>
<p><b>Mode:</b> détection uniquement — aucune correction, aucune publication.</p>
${report.models.map(m => `<section class="model"><h2>${m.design}</h2>
${m.scenarios.map(s => {
  const previewRel = path.relative(OUT, path.join(ROOT, s.preview)).replace(/\\/g, '/');
  const pdfRel = path.relative(OUT, path.join(ROOT, s.printPdf)).replace(/\\/g, '/');
  return `<h3>${s.id}</h3><img src="${previewRel}" alt="${m.design} — ${s.id}"><p><a href="${pdfRel}">PDF d'impression</a></p>`;
}).join('')}
<p class="${m.issues.length ? 'bad' : 'ok'}">${m.issues.length ? m.issues.length + ' problème(s)' : 'Aucun problème détecté'}</p>
${m.issues.map(i => `<div class="issue"><b>${i.severity} — ${i.type}</b> — ${i.detail}${i.selector ? ` (${i.selector})` : ''}<br><small>${i.source || 'source inconnue'} · scénario ${i.scenario}</small></div>`).join('')}
</section>`).join('')}
</html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`Audit terminé : ${report.models.length} modèles — ${OUT}`);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
