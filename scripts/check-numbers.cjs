// Fails if the rendered page shows a number that is not in verified-numbers.json.
// Run after `vite build` with `vite preview` serving dist: node scripts/check-numbers.cjs
const { execFileSync } = require('child_process');
const path = require('path');
const table = require('./verified-numbers.json');
const seen = JSON.parse(execFileSync('node', [path.join(__dirname, 'page-numbers.cjs'), process.argv[2] || 'http://localhost:4173/'], { maxBuffer: 1e8 }).toString());
const ok = new Set([...Object.keys(table.claims), ...table.demo.values]);
const bad = Object.entries(seen).filter(([n]) => !ok.has(n));
if (bad.length) {
  console.error('Numbers on the page with no source in verified-numbers.json:');
  for (const [n, ctx] of bad) console.error(`  ${n}  ← "${ctx[0]}"`);
  process.exit(1);
}
console.log(`Number check passed: ${Object.keys(seen).length} distinct numbers, all traced to a source.`);
