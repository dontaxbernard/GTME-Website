// Client-side copy of the engine's method: Beta(1,1) prior per arm,
// seeded Monte Carlo (40,000 draws), Beta draws from two Gamma draws
// (Marsaglia-Tsang). Same seed in, same numbers out.

export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function normal(rand) {
  let u = 0
  while (u === 0) u = rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function gamma(shape, rand) {
  if (shape < 1) {
    const u = rand()
    return gamma(1 + shape, rand) * Math.pow(u, 1 / shape)
  }
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x, v
    do {
      x = normal(rand)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = rand()
    if (u < 1 - 0.0331 * x * x * x * x) return d * v
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

export function beta(a, b, rand) {
  const x = gamma(a, rand)
  const y = gamma(b, rand)
  return x / (x + y)
}

function quantile(sorted, q) {
  const i = (sorted.length - 1) * q
  const lo = Math.floor(i)
  const hi = Math.ceil(i)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo)
}

// Log of the Beta density, for drawing the posterior curves.
function lgamma(z) {
  const g = 7
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z)
  z -= 1
  let x = c[0]
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i)
  const t = z + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}
export function betaPdf(x, a, b) {
  if (x <= 0 || x >= 1) return 0
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + lgamma(a + b) - lgamma(a) - lgamma(b))
}

/**
 * arms: [{ key, delivered, replies, bounces, spam, unsubs }], arms[0] is control.
 */
export function analyze(arms, cfg, endReached) {
  const rand = mulberry32(cfg.seed)
  const n = cfg.draws
  const k = arms.length - 1
  const post = arms.map((a) => ({ a: 1 + a.replies, b: 1 + Math.max(0, a.delivered - a.replies) }))
  const samples = arms.map(() => new Float64Array(n))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < arms.length; j++) samples[j][i] = beta(post[j].a, post[j].b, rand)
  }
  const best = new Array(arms.length).fill(0)
  for (let i = 0; i < n; i++) {
    let bi = 0
    for (let j = 1; j < arms.length; j++) if (samples[j][i] > samples[bi][i]) bi = j
    best[bi]++
  }
  const bar = (tier) => 1 - (1 - tier) / Math.max(1, k)
  const bars = { low: bar(cfg.tiers.low), medium: bar(cfg.tiers.medium), high: bar(cfg.tiers.high) }

  const guard = (a) => {
    const d = Math.max(1, a.delivered)
    const fails = []
    if (a.bounces / d > cfg.guardrails.bounce) fails.push('bounce')
    if (a.spam / d > cfg.guardrails.spam) fails.push('spam')
    if (a.unsubs / d > cfg.guardrails.unsub) fails.push('unsubscribe')
    return fails
  }

  const lowData = arms.some((a) => a.delivered < cfg.sampleFloor)
  const treatments = arms.slice(1).map((arm, idx) => {
    const j = idx + 1
    let wins = 0
    const lifts = new Float64Array(n)
    for (let i = 0; i < n; i++) {
      if (samples[j][i] > samples[0][i]) wins++
      lifts[i] = samples[j][i] / samples[0][i] - 1
    }
    lifts.sort()
    const p = wins / n
    const fails = guard(arm)
    let tier = null
    if (p >= bars.high) tier = 'high'
    else if (p >= bars.medium) tier = 'medium'
    else if (p >= bars.low) tier = 'low'
    let outcome
    if (fails.length) outcome = 'loss'
    else if (p >= bars.medium) outcome = 'win'
    else if (p <= 1 - bars.medium) outcome = 'loss'
    else outcome = 'inconclusive'
    return {
      key: arm.key,
      p,
      lift: { lo: quantile(lifts, 0.025), mid: quantile(lifts, 0.5), hi: quantile(lifts, 0.975) },
      fails,
      tier,
      outcome,
    }
  })
  return {
    post,
    pBest: best.map((b) => b / n),
    bars,
    k,
    lowData,
    peeking: !endReached,
    controlFails: guard(arms[0]),
    treatments,
  }
}
