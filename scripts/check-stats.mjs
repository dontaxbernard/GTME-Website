// Fails the build if the playground's math drifts from the independent reference in stats-golden.json
// (written by scripts/stats-reference.py with mpmath and scipy). Also checks input handling.
// Run: node scripts/check-stats.mjs
import { readFileSync } from 'node:fs'
import { analyze, readArms, readCount } from '../src/lib/stats.js'

const golden = JSON.parse(readFileSync(new URL('./stats-golden.json', import.meta.url), 'utf8'))
const fails = []
const near = (a, b, tol) => (a === b) || Math.abs(a - b) <= tol
const t0 = Date.now()

for (const c of golden.cases) {
  const res = analyze(c.arms, { ended: c.ended })
  const bad = (what, got, want) => fails.push(`${c.name}: ${what} is ${got}, reference ${want}`)
  for (const t of res.treatments) {
    if (!near(t.pBeat, c.p_beat[t.key], 1e-6)) bad(`P(${t.key} beats A)`, t.pBeat, c.p_beat[t.key])
    // Lift bounds: compare 1 + lift (the rate ratio) to a relative 2e-5.
    ;[0, 1].forEach((i) => {
      const got = i ? t.lift.hi : t.lift.lo
      const want = c.lift95[t.key][i]
      if (!near(1 + got, 1 + want, 2e-5 * (1 + Math.abs(want)))) bad(`${t.key} lift ${i ? '97.5' : '2.5'}% bound`, got, want)
    })
  }
  if (c.p_best) {
    res.pBest.forEach((v, j) => { if (!near(v, c.p_best[j], 1e-6)) bad(`P(${c.arms[j].key} is best)`, v, c.p_best[j]) })
    const sum = res.pBest.reduce((s, v) => s + v, 0)
    if (!near(sum, 1, 5e-6)) bad('sum of P(best)', sum, 1)
  }
  const e = c.expected
  for (const [k, want] of Object.entries(e.bars)) if (!near(res.bars[k], want, 1e-12)) bad(`${k} bar`, res.bars[k], want)
  if (res.chosen !== e.chosen) bad('judged arm', res.chosen, e.chosen)
  if (res.outcome !== e.outcome) bad('outcome', res.outcome, e.outcome)
  if (res.confidence !== e.confidence) bad('confidence', res.confidence, e.confidence)
  if (res.status !== e.status) bad('status', res.status, e.status)
  if (JSON.stringify(res.caps) !== JSON.stringify(e.caps)) bad('confidence caps', res.caps, e.caps)
  if ((res.split ? res.split.uneven : null) !== e.split_uneven) bad('uneven-split flag', res.split?.uneven, e.split_uneven)
  res.guard.forEach((g, j) => {
    for (const [n, want] of Object.entries(e.guardrails[j])) {
      if (!g[n].measured) continue
      if (g[n].breach !== want.breach || g[n].watch !== want.watch) bad(`arm ${c.arms[j].key} ${n} guardrail`, `${g[n].breach}/${g[n].watch}`, `${want.breach}/${want.watch}`)
      if (want.tail !== null && !near(g[n].tail, want.tail, 1e-9 + 1e-6 * want.tail)) bad(`arm ${c.arms[j].key} ${n} tail`, g[n].tail, want.tail)
    }
  })
  // Nothing shown to a visitor may be NaN.
  const flat = JSON.stringify(res, (k, v) => (typeof v === 'number' && Number.isNaN(v) ? 'NaN!' : v))
  if (flat.includes('NaN!')) fails.push(`${c.name}: a NaN in the result`)
}

// Input handling: what a person might type.
const inputs = [
  ['', false, { error: true }], ['', true, { value: null }], ['12', false, { value: 12 }], ['1,200', false, { value: 1200 }],
  ['12.0', false, { value: 12 }], ['12.5', false, { error: true }], ['-3', false, { error: true }], ['abc', false, { error: true }],
  ['1e3', false, { error: true }], ['20000000', false, { error: true }], [' 7 ', false, { value: 7 }],
]
for (const [raw, optional, want] of inputs) {
  const got = readCount(raw, { optional })
  if (want.error ? !got.error : got.value !== want.value) fails.push(`input "${raw}": got ${JSON.stringify(got)}`)
}
const over = readArms([{ key: 'A', delivered: '100', replies: '120', bounces: '', spam: '', unsubs: '' }, { key: 'B', delivered: '100', replies: '5', bounces: '0', spam: '200', unsubs: '' }])
if (!over.errors['A.replies'] || !over.errors['B.spam'] || over.arms[0].bounces !== null) fails.push(`replies/spam over delivered not refused: ${JSON.stringify(over)}`)

if (fails.length) {
  console.error(`Stats check FAILED (${fails.length}):`)
  for (const f of fails) console.error('  ' + f)
  process.exit(1)
}
console.log(`Stats check passed: ${golden.cases.length} cases match the independent reference, ${inputs.length + 1} input checks (${Date.now() - t0} ms).`)
