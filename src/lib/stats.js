// A/B test math for the playground.
//
// Model: each arm's positive-reply rate gets a Beta(1,1) prior, so after s positive replies out of n delivered
// its posterior is Beta(1 + s, 1 + n - s). Every probability and interval below is computed from those
// posteriors by numerical integration on fine grids, not by random draws, so the answer is the same on every
// run and accurate to about 1e-6. scripts/stats-reference.py checks it against independent high-precision
// references (mpmath, scipy); scripts/check-stats.mjs runs those cases in every build.
//
// The decision rules (win bars, confidence tiers, sample minimums, guardrail limits, early-stop rules) follow
// the GTM Engine's defaults. Where the engine's rule is statistically off, this file says so and does the
// correct thing instead.

export const RULES = {
  // Win-probability bars and the delivered emails per arm each confidence tier needs.
  tiers: {
    low: { pBeat: 0.8, minDelivered: 300 },
    medium: { pBeat: 0.9, minDelivered: 500 },
    high: { pBeat: 0.95, minDelivered: 1000 },
  },
  // Fewest positive replies an arm in the comparison needs before any confidence tier.
  minPositive: 5,
  // A test can't be called before every arm has this many delivered and the planned days have passed.
  minDeliveredToCall: 300,
  minDays: 7,
  // Guardrail limits (engine defaults): bounces per contacted, spam complaints and unsubscribes per delivered.
  guardrails: { bounce: 0.03, spam: 0.001, unsub: 0.01 },
  // Over a limit counts as a breach only if chance at the limit would give that many events at most 5% of the time.
  guardrailAlpha: 0.05,
  // A breach may stop a test early once the arm has this many delivered, or at any size when it is extreme.
  guardrailMinDelivered: 100,
  extreme: { spam: { least: 3, times: 10 }, bounce: { least: 10, times: 3 } },
  // Largest count the playground accepts in one box.
  maxCount: 10_000_000,
}

export const GUARDRAIL_NAMES = { bounce: 'bounce', spam: 'spam complaint', unsub: 'unsubscribe' }

// ------------------------------------------------------------------------------------------------ //
// Input checks
// ------------------------------------------------------------------------------------------------ //

/** Reads one input box. Returns { value } for a whole number, { value: null } for an empty optional box, or { error }. */
export function readCount(raw, { optional = false } = {}) {
  const text = String(raw ?? '').trim().replace(/,/g, '')
  if (text === '') return optional ? { value: null } : { error: 'Enter a number.' }
  if (!/^\d+(\.0+)?$/.test(text)) {
    if (/^-/.test(text)) return { error: 'Can’t be negative.' }
    if (/^\d*\.\d+$/.test(text)) return { error: 'Use a whole number.' }
    return { error: 'Use a whole number.' }
  }
  const value = Number(text)
  if (!Number.isSafeInteger(value) || value > RULES.maxCount) return { error: `At most ${RULES.maxCount.toLocaleString('en-US')}.` }
  return { value }
}

/**
 * raw: [{ key, delivered, replies, bounces, spam, unsubs }] as typed (strings or numbers); raw[0] is the control.
 * Returns { arms, errors }: arms holds numbers (guardrail counts may be null for "not measured"), errors maps
 * "key.field" to a message. Analysis should run only when errors is empty.
 */
export function readArms(raw) {
  const errors = {}
  const arms = raw.map((r) => {
    const out = { key: r.key }
    for (const f of ['delivered', 'replies', 'bounces', 'spam', 'unsubs']) {
      const res = readCount(r[f], { optional: f !== 'delivered' && f !== 'replies' })
      if (res.error) errors[`${r.key}.${f}`] = res.error
      out[f] = res.error ? null : res.value
    }
    if (out.delivered != null && out.replies != null && out.replies > out.delivered) {
      errors[`${r.key}.replies`] = 'More positive replies than delivered.'
    }
    for (const f of ['spam', 'unsubs']) {
      if (out.delivered != null && out[f] != null && out[f] > out.delivered) errors[`${r.key}.${f}`] = 'More than delivered.'
    }
    return out
  })
  return { arms, errors }
}

// ------------------------------------------------------------------------------------------------ //
// Special functions
// ------------------------------------------------------------------------------------------------ //

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
  -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]

export function lgamma(z) {
  if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z)
  z -= 1
  let x = LANCZOS[0]
  for (let i = 1; i < 9; i++) x += LANCZOS[i] / (z + i)
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

/** Density of Beta(a, b), for drawing the curves. */
export function betaPdf(x, a, b) {
  if (x < 0 || x > 1) return 0
  const lp = logKernel(x, a, b)
  if (!Number.isFinite(lp)) return 0
  return Math.exp(lp + lgamma(a + b) - lgamma(a) - lgamma(b))
}

function logKernel(x, a, b) {
  // (a-1) log x + (b-1) log(1-x), with 0 * log 0 taken as 0.
  const l1 = a === 1 ? 0 : (a - 1) * Math.log(x)
  const l2 = b === 1 ? 0 : (b - 1) * Math.log1p(-x)
  return l1 + l2
}

/** P(X >= events) for X ~ Binomial(trials, limit): the exact upper tail. */
export function binomialUpperTail(events, trials, limit) {
  if (events <= 0 || limit >= 1) return 1
  if (limit <= 0 || events > trials) return 0
  const lp = Math.log(limit)
  const lq = Math.log1p(-limit)
  const base = lgamma(trials + 1)
  // Sum from the largest term outward so nothing underflows before it matters.
  const mode = Math.max(events, Math.floor((trials + 1) * limit))
  const logTerm = (i) => base - lgamma(i + 1) - lgamma(trials - i + 1) + i * lp + (trials - i) * lq
  const top = logTerm(mode)
  let total = 0
  for (let i = mode; i <= trials; i++) {
    const t = Math.exp(logTerm(i) - top)
    total += t
    if (t < total * 1e-17) break
  }
  for (let i = mode - 1; i >= events; i--) {
    const t = Math.exp(logTerm(i) - top)
    total += t
    if (t < total * 1e-17) break
  }
  return Math.min(1, total * Math.exp(top))
}

// erfc with |error| < 1.2e-7 (Numerical Recipes erfcc), enough for a 0.001 cut-off.
function erfc(x) {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.5 * z)
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))))
  return x >= 0 ? r : 2 - r
}

/** Upper tail of a chi-square with 1 or 2 degrees of freedom. */
export function chiSquareTail(x, df) {
  if (x <= 0) return 1
  if (df === 1) return erfc(Math.sqrt(x / 2))
  if (df === 2) return Math.exp(-x / 2)
  throw new Error('df must be 1 or 2')
}

// ------------------------------------------------------------------------------------------------ //
// Posteriors on a grid
// ------------------------------------------------------------------------------------------------ //

const GRID = 4001 // points per posterior
const SPAN = 40 // standard deviations each side; Beta tails past this are below 1e-15

/** Beta(a, b) on a grid wide enough to hold all its mass: x, normalized density, and CDF. */
export function posterior(successes, trials) {
  const a = 1 + successes
  const b = 1 + trials - successes
  const mean = a / (a + b)
  const sd = Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1)))
  const lo = Math.max(0, mean - SPAN * sd)
  const hi = Math.min(1, mean + SPAN * sd)
  const h = (hi - lo) / (GRID - 1)
  const x = new Float64Array(GRID)
  const lp = new Float64Array(GRID)
  let max = -Infinity
  for (let i = 0; i < GRID; i++) {
    x[i] = i === GRID - 1 ? hi : lo + i * h
    lp[i] = logKernel(x[i], a, b)
    if (lp[i] > max) max = lp[i]
  }
  const pdf = new Float64Array(GRID)
  for (let i = 0; i < GRID; i++) pdf[i] = Number.isFinite(lp[i]) ? Math.exp(lp[i] - max) : 0
  // Normalize and accumulate with Simpson's rule on each pair of intervals, trapezoid in between.
  const cdf = cumulative(x, pdf)
  const z = cdf[GRID - 1]
  for (let i = 0; i < GRID; i++) {
    pdf[i] /= z
    cdf[i] /= z
  }
  return { a, b, mean, sd, lo, hi, x, pdf, cdf, logZ: Math.log(z) + max }
}

// Cumulative integral of y over x: exact for a quadratic on each pair of intervals (Simpson), with the midpoint
// value taken from a quadratic through three points so odd indices stay third-order accurate too.
function cumulative(x, y) {
  const n = x.length
  const c = new Float64Array(n)
  for (let i = 1; i < n; i++) {
    const h = x[i] - x[i - 1]
    // Quadratic through (i-1, i, i+1) or (i-2, i-1, i) integrated over [x[i-1], x[i]].
    if (i + 1 < n) c[i] = c[i - 1] + (h / 12) * (5 * y[i - 1] + 8 * y[i] - y[i + 1])
    else c[i] = c[i - 1] + (h / 12) * (-y[i - 2] + 8 * y[i - 1] + 5 * y[i])
  }
  return c
}

/** Exact posterior density at any x (normalized with the grid's own integral). */
function densityAt(p, x) {
  if (x < 0 || x > 1) return 0
  const lp = logKernel(x, p.a, p.b)
  return Number.isFinite(lp) ? Math.exp(lp - p.logZ) : 0
}

/** Posterior CDF at any x: cubic Hermite interpolation of the grid CDF, using the density as its slope. */
function cdfAt(p, x) {
  if (x <= p.lo) return 0
  if (x >= p.hi) return 1
  const h = (p.hi - p.lo) / (GRID - 1)
  let i = Math.min(GRID - 2, Math.floor((x - p.lo) / h))
  while (i > 0 && p.x[i] > x) i--
  while (i < GRID - 2 && p.x[i + 1] < x) i++
  const x0 = p.x[i]
  const x1 = p.x[i + 1]
  const w = x1 - x0
  const t = (x - x0) / w
  const t2 = t * t
  const t3 = t2 * t
  const v = (2 * t3 - 3 * t2 + 1) * p.cdf[i] + (t3 - 2 * t2 + t) * w * p.pdf[i] + (-2 * t3 + 3 * t2) * p.cdf[i + 1] + (t3 - t2) * w * p.pdf[i + 1]
  return Math.min(1, Math.max(0, v))
}

/**
 * Integral of g over the union of the given ranges [{ lo, hi, h }]. The union is cut at every range's ends; each
 * piece gets the finest step of the ranges that cover it, and composite Simpson's rule on that uniform step.
 * So every curve in g is integrated at least as finely as its own grid, wherever it has mass.
 */
function integrate(ranges, g) {
  // Every density here lives on [0, 1] and may jump to zero at its ends, so never step across them.
  const cuts = [...new Set(ranges.flatMap((r) => [Math.min(1, r.lo), Math.min(1, r.hi)]))].sort((a, b) => a - b)
  let total = 0
  for (let c = 0; c + 1 < cuts.length; c++) {
    const a = cuts[c]
    const b = cuts[c + 1]
    if (!(b > a)) continue
    const mid = (a + b) / 2
    const cover = ranges.filter((r) => r.lo <= mid && r.hi >= mid)
    if (!cover.length) continue // no curve has mass here
    const h = Math.min(...cover.map((r) => r.h))
    let n = Math.max(2, Math.ceil((b - a) / h))
    if (n % 2) n++
    const step = (b - a) / n
    let s = g(a) + g(b)
    for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * step)
    total += (s * step) / 3
  }
  return total
}

const range = (p, scale = 1) => ({ lo: p.lo * scale, hi: p.hi * scale, h: ((p.hi - p.lo) / (GRID - 1)) * scale })

// Quadrature error can leave a probability a hair outside [0, 1].
const clamp01 = (v) => Math.min(1, Math.max(0, v))

/** P(rate of t > rate of c). */
export function probBeats(t, c) {
  return clamp01(integrate([range(t), range(c)], (x) => densityAt(t, x) * cdfAt(c, x)))
}

/** P(each arm has the highest rate). */
export function probBest(posts) {
  const ranges = posts.map((p) => range(p))
  return posts.map((p, j) => clamp01(integrate(ranges, (x) => {
    const f = densityAt(p, x)
    if (f === 0) return 0
    let prod = f
    for (let i = 0; i < posts.length; i++) if (i !== j) prod *= cdfAt(posts[i], x)
    return prod
  })))
}

/** P(rate_t / rate_c <= q), integrating over the control's rate. */
function ratioCdf(t, c, q) {
  // Over the control's rate x; the treatment's CDF at q x changes fastest across its own range divided by q.
  return integrate([range(c), range(t, 1 / q)], (x) => densityAt(c, x) * cdfAt(t, q * x))
}

/** The q-th quantile of the relative lift rate_t / rate_c - 1. Infinity if it is past a 10^12 ratio. */
export function liftQuantile(t, c, prob) {
  let lo = 1
  let hi = 1
  if (ratioCdf(t, c, 1) < prob) {
    while (ratioCdf(t, c, hi) < prob) {
      lo = hi
      hi *= 4
      if (hi > 1e12) return Infinity
    }
  } else {
    while (ratioCdf(t, c, lo) >= prob) {
      hi = lo
      lo /= 4
      if (lo < 1e-12) return -1
    }
  }
  for (let i = 0; i < 48; i++) {
    const mid = Math.sqrt(lo * hi)
    if (ratioCdf(t, c, mid) < prob) lo = mid
    else hi = mid
    if (hi / lo - 1 < 1e-9) break
  }
  return Math.sqrt(lo * hi) - 1
}

// ------------------------------------------------------------------------------------------------ //
// Guardrails
// ------------------------------------------------------------------------------------------------ //

function guardrailCounts(arm) {
  // Bounces are counted against everything sent (delivered + bounced); complaints and unsubscribes against delivered.
  return {
    bounce: arm.bounces == null ? null : [arm.bounces, arm.delivered + arm.bounces],
    spam: arm.spam == null ? null : [arm.spam, arm.delivered],
    unsub: arm.unsubs == null ? null : [arm.unsubs, arm.delivered],
  }
}

/** Per guardrail: measured?, rate, over the limit?, clear breach?, on watch (over but could be chance)? */
export function checkGuardrails(arm, rules = RULES) {
  const out = {}
  for (const [name, pair] of Object.entries(guardrailCounts(arm))) {
    const limit = rules.guardrails[name]
    if (pair == null) {
      out[name] = { measured: false, limit }
      continue
    }
    const [events, of] = pair
    const rate = of ? events / of : 0
    const over = of > 0 && rate > limit
    const tail = over ? binomialUpperTail(events, of, limit) : 1
    const breach = over && tail <= rules.guardrailAlpha
    out[name] = { measured: true, events, of, rate, limit, over, tail, breach, watch: over && !breach }
  }
  return out
}

function breachMayStopEarly(arm, g, rules) {
  const breaches = Object.keys(g).filter((n) => g[n].breach)
  if (!breaches.length) return false
  if (arm.delivered >= rules.guardrailMinDelivered) return true
  return Object.entries(rules.extreme).some(([n, { least, times }]) => g[n].measured && g[n].events >= least && g[n].rate >= times * rules.guardrails[n])
}

// ------------------------------------------------------------------------------------------------ //
// The full analysis
// ------------------------------------------------------------------------------------------------ //

/**
 * arms: [{ key, delivered, replies, bounces, spam, unsubs }] with whole numbers (guardrail counts may be null),
 * arms[0] the control. ended: the planned run time has passed.
 */
export function analyze(arms, { ended = true, rules = RULES } = {}) {
  if (arms.length < 2) throw new Error('need a control and at least one treatment')
  const control = arms[0]
  const posts = arms.map((a) => posterior(a.replies, a.delivered))
  const pBest = arms.length > 2 ? probBest(posts) : null
  const k = arms.length - 1
  const bar = (p) => 1 - (1 - p) / Math.max(1, k)
  const bars = Object.fromEntries(Object.entries(rules.tiers).map(([t, v]) => [t, bar(v.pBeat)]))
  const guard = arms.map((a) => checkGuardrails(a, rules))
  const rate = (a) => (a.delivered ? a.replies / a.delivered : 0)

  const treatments = arms.slice(1).map((arm, idx) => {
    const j = idx + 1
    const g = guard[j]
    return {
      key: arm.key,
      index: j,
      pBeat: probBeats(posts[j], posts[0]),
      rate: rate(arm),
      relative: rate(control) > 0 ? rate(arm) / rate(control) - 1 : null,
      absolute: rate(arm) - rate(control),
      lift: { lo: liftQuantile(posts[j], posts[0], 0.025), hi: liftQuantile(posts[j], posts[0], 0.975) },
      breaches: Object.keys(g).filter((n) => g[n].breach),
      watch: Object.keys(g).filter((n) => g[n].watch),
      unmeasured: Object.keys(g).filter((n) => !g[n].measured),
    }
  })

  // Judge the strongest treatment that passes its guardrails (all of them if none pass).
  const passing = treatments.filter((t) => !t.breaches.length)
  const pool = passing.length ? passing : treatments
  const chosen = pool.reduce((best, t) => (t.pBeat > best.pBeat ? t : best), pool[0])
  const p = chosen.pBeat
  const guardrailsOk = passing.length > 0

  let outcome
  if (!guardrailsOk) outcome = 'loss'
  else if (p >= bars.medium) outcome = 'win'
  else if (p <= 1 - bars.medium) outcome = 'loss'
  else outcome = 'inconclusive'

  // Confidence: how sure the call is, judged on the two arms being compared. (The engine takes the minimums over
  // every arm, so a third arm with few replies lowers confidence in a comparison it isn't part of.)
  const compared = [control, arms[chosen.index]]
  const minDelivered = Math.min(...compared.map((a) => a.delivered))
  const minPositive = Math.min(...compared.map((a) => a.replies))
  const certainty = Math.max(p, 1 - p)
  let confidence = 'insufficient'
  if (minPositive >= rules.minPositive) {
    for (const tier of ['high', 'medium', 'low']) {
      if (certainty >= bars[tier] && minDelivered >= rules.tiers[tier].minDelivered) {
        confidence = tier
        break
      }
    }
  }
  const caps = []
  const capLow = () => {
    if (confidence === 'medium' || confidence === 'high') confidence = 'low'
  }
  if (outcome === 'win' && chosen.watch.length) {
    capLow()
    caps.push('watch')
  }
  const controlUnmeasured = Object.keys(guard[0]).filter((n) => !guard[0][n].measured)
  if (outcome === 'win' && (chosen.unmeasured.length || controlUnmeasured.length)) {
    capLow()
    caps.push('unmeasured')
  }

  // Can the test be called now? (the engine's peeking rules)
  const blockers = []
  if (!ended) blockers.push({ kind: 'days' })
  for (const a of arms) if (a.delivered < rules.minDeliveredToCall) blockers.push({ kind: 'delivered', key: a.key, got: a.delivered })
  const earlyStop = treatments.every((t) => breachMayStopEarly(arms[t.index], guard[t.index], rules))
  const callable = !blockers.length || (earlyStop && outcome === 'loss')

  // Uneven arms: only a warning, because a planned uneven split is valid; an unplanned one points at a broken split.
  let split = null
  const total = arms.reduce((s, a) => s + a.delivered, 0)
  if (total > 0 && arms.every((a) => a.delivered > 0)) {
    const exp = total / arms.length
    const chi = arms.reduce((s, a) => s + (a.delivered - exp) ** 2 / exp, 0)
    const pSplit = chiSquareTail(chi, arms.length - 1)
    const ratio = Math.max(...arms.map((a) => a.delivered)) / Math.min(...arms.map((a) => a.delivered))
    split = { ratio, p: pSplit, uneven: pSplit < 0.001 && ratio >= 1.2 }
  }

  return {
    posts: posts.map((q) => ({ a: q.a, b: q.b })),
    pBest,
    k,
    bars,
    guard,
    treatments,
    chosen: chosen.key,
    pBeat: p,
    guardrailsOk,
    outcome,
    confidence,
    caps,
    minDelivered,
    minPositive,
    compared: compared.map((a) => a.key),
    blockers,
    earlyStop,
    callable,
    status: callable ? outcome : 'too-early',
    controlNoReplies: control.replies === 0,
    controlBreaches: Object.keys(guard[0]).filter((n) => guard[0][n].breach),
    split,
  }
}
