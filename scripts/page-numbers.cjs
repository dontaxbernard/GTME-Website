// Renders the built page and prints every number a visitor can read, with context.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(process.argv[2] || 'http://localhost:4173/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  const text = await p.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in'));
    const titles = [...document.querySelectorAll('[title],[aria-label]')].map((e) => (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || ''));
    const svg = [...document.querySelectorAll('svg text')].map((t) => t.textContent);
    return [document.body.innerText, ...titles, ...svg].join('\n');
  });
  const out = {};
  const re = /(?<![\w.])[-−+~]?\d[\d,]*(?:\.\d+)?(?:\s?%|\s?s\b)?/g;
  for (const line of text.split('\n')) for (const m of line.matchAll(re)) {
    const n = m[0].replace(/\s/g, '').replace('−', '-');
    (out[n] ||= []).push(line.trim().slice(0, 90));
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
