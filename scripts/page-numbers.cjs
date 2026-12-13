// Renders the built page and prints every number a visitor can read, with context.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(process.argv[2] || 'http://localhost:4173/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  // Folded GTM Stack modules: open each one so its numbers are checked too.
  const folded = [];
  for (const btn of await p.$$('.fold__btn')) {
    await btn.click();
    await p.waitForTimeout(150);
    folded.push(await p.evaluate(() => [...document.querySelectorAll('.fold__panel')].map((e) => e.innerText).join('\n')));
  }
  // Role dialog (opened from the car logos and the Experience list): read every role.
  const roles = await p.$$eval('.xp-open', (b) => b.length);
  if (roles) {
    await p.click('.xp-open');
    await p.waitForTimeout(150);
    const n = await p.evaluate(() => document.querySelectorAll('.role-dialog__n').length && +document.querySelector('.role-dialog__n').textContent.match(/of (\d+)/)[1]);
    for (let i = 0; i < n; i++) {
      folded.push(await p.$eval('.role-dialog', (d) => d.innerText));
      await p.click('.role-dialog__nav button:last-child');
      await p.waitForTimeout(100);
    }
    await p.evaluate(() => document.querySelector('.role-dialog').close());
  }
  let text = await p.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in'));
    const titles = [...document.querySelectorAll('[title],[aria-label]')].map((e) => (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || ''));
    const svg = [...document.querySelectorAll('svg text')].map((t) => t.textContent);
    return [document.body.innerText, ...titles, ...svg].join('\n');
  });
  text = [text, ...folded].join('\n');
  const out = {};
  const re = /(?<![\w.])[-−+~]?\d[\d,]*(?:\.\d+)?(?:\s?%|\s?s\b)?/g;
  for (const line of text.split('\n')) for (const m of line.matchAll(re)) {
    const n = m[0].replace(/\s/g, '').replace('−', '-');
    (out[n] ||= []).push(line.trim().slice(0, 90));
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
