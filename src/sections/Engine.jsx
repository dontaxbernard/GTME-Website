import { useEffect, useMemo, useState } from 'react'
import { GUARD_ACTIONS, LEARNING, LIFECYCLE, LIFECYCLE_EXAMPLE, RULES, SIMULATOR } from '../data/demo-data.js'
import { GUARDRAIL_NAMES, RULES as STATS_RULES, analyze, betaPdf, readArms } from '../lib/stats.js'
import { StepArt } from './StepArt.jsx'
import { AtCompany, Eyebrow, Section, SimBadge, SoWhat } from './ui.jsx'

// Project 1 header: what I built, in first person, with the build notes that
// used to be their own sections (method, lessons, isolation, exit) folded in.
const ENGINE_NOTES = [
  ['A fixed test routine', 'Every outbound change is planned, sealed before it starts, measured with the same statistics every time, and kept as a lesson. Nobody can change the rules after the results come in.'],
  ['Lessons that carry across companies', 'A lesson has to hold up before it is kept. Only anonymized codes and aggregate numbers travel between companies; company names never do.'],
  ['Each company in its own cell', 'No prospect-level data sits in the engine, and real email addresses and phone numbers are blocked.'],
  ['A clean exit', 'One offboarding command deletes a company’s key and local data, withdraws its lessons and prints a removal receipt.'],
]
export function EngineIntro() {
  return (
    <Section id="engine" style={{ borderTop: '1px solid var(--line)' }}>
      <Eyebrow>Project 1 · GTM Engine</Eyebrow>
      <h2>Outbound, planned and measured like an experiment.</h2>
      <p className="lead">Most outbound teams change a subject line, see a good week and call it a win. I built the GTM Engine so every change runs as a real test instead: planned, sealed, measured the same way every time, and checked by a guard before anything runs. It’s built and validated in simulation. The two demos below run its real rules.</p>
      <div className="notes">
        {ENGINE_NOTES.map(([t, d]) => (
          <details className="note" key={t}>
            <summary>{t}<svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
            <p className="small muted">{d}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}

export function Problem() {
  const items = [
    ['Spend on losers', 'Budget and send volume go to campaigns that were never actually winning.'],
    ['Decided on too little data', 'Winners get called after a few days, while a lucky streak still looks real.'],
    ['Knowledge walks out', 'What the team learned leaves with the person who ran the campaign.'],
    ['Every company starts at zero', 'Lessons never carry safely to the next company.'],
  ]
  return (
    <Section id="problem">
      <Eyebrow>The problem</Eyebrow>
      <h2>Outbound spends money on guesses and loses what it learns.</h2>
      <p className="lead">I built the GTM Engine to replace that with a fixed routine: plan the test, seal it, measure it the same way every time, and keep the lesson.</p>
      <div className="problem-grid">
        {items.map(([t, d], i) => (
          <div className="card" key={t}>
            <span className="n">0{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Lifecycle() {
  const [i, setI] = useState(0)
  const s = LIFECYCLE[i]
  const last = LIFECYCLE.length - 1
  const onKey = (e) => {
    if (e.key === 'ArrowRight') setI((v) => Math.min(last, v + 1))
    if (e.key === 'ArrowLeft') setI((v) => Math.max(0, v - 1))
  }
  return (
    <Section id="lifecycle">
      <Eyebrow part="ECU">How it works</Eyebrow>
      <h2>Six steps, the same for every test.</h2>
      <SoWhat id="lifecycle" />
      <p className="lead">Follow one made-up test through all six steps. Tap a step, or use Next.</p>
      <div className="lc-example">
        <span>Example test</span>
        <strong>{LIFECYCLE_EXAMPLE}</strong>
      </div>
      <div className="stepper" role="tablist" aria-label="The six steps of every test" onKeyDown={onKey}>
        {LIFECYCLE.map((st, k) => (
          <button key={st.step} role="tab" aria-selected={k === i} aria-controls="step-panel" tabIndex={k === i ? 0 : -1} onClick={() => setI(k)} className={k < i ? 'is-done' : ''}>
            <span className="num">0{k + 1}</span>
            <span className="name">{st.step}</span>
            <span className="short">{st.short}</span>
            <span className="bar" />
          </button>
        ))}
      </div>
      <div className="card step-card" id="step-panel" role="tabpanel" aria-live="polite">
        <div className="step-card__art"><StepArt index={i} /></div>
        <div className="step-card__body">
          <h3>{String(i + 1).padStart(2, '0')} · {s.step}: {s.title}</h3>
          <p className="step-card__does">{s.does}</p>
          <div className="step-card__example">
            <span>In the example</span>
            <p>{s.example}</p>
          </div>
          <div className="prevents">
            <span>What this stops</span>
            <strong style={{ fontWeight: 500 }}>{s.prevents}</strong>
          </div>
          <div className="step-card__nav">
            <button type="button" className="btn btn--line" onClick={() => setI(i - 1)} disabled={i === 0}>← Back</button>
            <span className="mono small muted">{i + 1} of {LIFECYCLE.length}</span>
            {i < last
              ? <button type="button" className="btn btn--ink" onClick={() => setI(i + 1)}>Next: {LIFECYCLE[i + 1].step} →</button>
              : <button type="button" className="btn btn--line" onClick={() => setI(0)}>Start over</button>}
          </div>
        </div>
      </div>
      <AtCompany id="lifecycle" />
    </Section>
  )
}

const ARM_COLORS = { A: '#85817a', B: '#3859f9', C: '#c2410c' }
const pct = (x, d = 0) => `${(x * 100).toFixed(d)}%`
// A probability for display: never rounds up to 100% or down to 0% unless it is exactly that.
const prob = (x, d = 1) => {
  const s = (x * 100).toFixed(d)
  if (x < 1 && Number(s) >= 100) return `>${(100 - 10 ** -d).toFixed(d)}%`
  if (x > 0 && Number(s) <= 0) return `<${(10 ** -d).toFixed(d)}%`
  return `${s}%`
}
// A probability next to the bar it is judged against: one more decimal when one decimal would blur the two.
const probVs = (x, bar) => prob(x, Math.abs(x - bar) < 0.0005 ? 2 : 1)
const lift = (x) => {
  if (!Number.isFinite(x)) return 'no upper limit'
  const v = x * 100
  // One decimal for small lifts, and near −100% so a lift that isn't a total loss never reads as one.
  const d = Math.abs(v) < 10 || (v < -99 && v > -100) ? 1 : 0
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  return `${v >= 0 ? '+' : '−'}${s}%`
}
const count = (n) => n.toLocaleString('en-US')
const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const gname = (ns) => list(ns.map((n) => GUARDRAIL_NAMES[n]))

const FIELDS = [['delivered', 'Delivered'], ['replies', 'Positive replies']]
const GUARD_FIELDS = [['bounces', 'Bounces'], ['spam', 'Spam complaints'], ['unsubs', 'Unsubscribes']]

function ArmInput({ k, arm, onChange, label, errors, rate }) {
  const set = (field) => (e) => onChange({ ...arm, [field]: e.target.value })
  const num = (v) => {
    const n = Number(String(v).replace(/,/g, ''))
    return Number.isFinite(n) && n > 0 ? n : 0
  }
  const del = num(arm.delivered)
  const sliderMax = { delivered: Math.max(3000, del), replies: Math.max(20, Math.min(del, 300)) }
  const measured = GUARD_FIELDS.filter(([f]) => String(arm[f]).trim() !== '')
  const gsum = measured.length
    ? GUARD_FIELDS.map(([f, l]) => (String(arm[f]).trim() === '' ? `${l.toLowerCase()} not measured` : `${arm[f]} ${l.toLowerCase()}`)).join(' · ')
    : 'not measured'
  return (
    <div className="arm">
      <div className="arm__head">
        <span className="arm__name"><span className="swatch" style={{ background: ARM_COLORS[k] }} />{label}</span>
        <span className="mono small muted">{rate == null ? '–' : `${pct(rate, rate < 0.001 && rate > 0 ? 2 : 1)} positive`}</span>
      </div>
      {FIELDS.map(([f, l]) => (
        <div key={f}>
          <div className="field">
            <label htmlFor={`${k}-${f}`}>{l}</label>
            <input type="range" min="0" max={sliderMax[f]} step={f === 'delivered' ? 10 : 1} value={Math.min(num(arm[f]), sliderMax[f])} onChange={set(f)} aria-label={`${label} ${l.toLowerCase()}`} />
            <input id={`${k}-${f}`} type="text" inputMode="numeric" autoComplete="off" value={arm[f]} onChange={set(f)} aria-invalid={!!errors[`${k}.${f}`]} aria-describedby={errors[`${k}.${f}`] ? `${k}-${f}-err` : undefined} />
          </div>
          {errors[`${k}.${f}`] && <p className="field__err" id={`${k}-${f}-err`}>{errors[`${k}.${f}`]}</p>}
        </div>
      ))}
      <details className="guardrails">
        <summary>Guardrails: {gsum}</summary>
        <p className="small muted" style={{ margin: '8px 0 0' }}>Leave a box empty if you don’t track it. An empty box counts as not measured, never as zero.</p>
        {GUARD_FIELDS.map(([f, l]) => (
          <div key={f}>
            <div className="field field--short" style={{ marginTop: 8 }}>
              <label htmlFor={`${k}-${f}`}>{l}</label>
              <input id={`${k}-${f}`} type="text" inputMode="numeric" autoComplete="off" placeholder="not measured" value={arm[f]} onChange={set(f)} aria-invalid={!!errors[`${k}.${f}`]} />
            </div>
            {errors[`${k}.${f}`] && <p className="field__err">{errors[`${k}.${f}`]}</p>}
          </div>
        ))}
      </details>
    </div>
  )
}

// True when the screen is phone-width, so charts can redraw with fewer units
// per pixel and keep their labels readable.
function useNarrow(q = '(max-width: 560px)') {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [q])
  return narrow
}

function Curves({ post, keys }) {
  const narrow = useNarrow()
  const W = narrow ? 340 : 560
  const H = narrow ? 180 : 200
  const fs = narrow ? 13 : 11
  // Plot range: around the posteriors' bulk.
  const means = post.map((p) => p.a / (p.a + p.b))
  const hi = Math.min(1, Math.max(...means) * 2.4 + 0.01)
  const xs = Array.from({ length: 180 }, (_, i) => (i / 179) * hi)
  const ys = post.map((p) => xs.map((x) => betaPdf(x, p.a, p.b)))
  const maxY = Math.max(...ys.flat().filter(Number.isFinite), 1)
  const path = (arr) => arr.map((y, i) => `${i ? 'L' : 'M'}${(i / 179) * (W - 40) + 30},${H - 24 - (y / maxY) * (H - 44)}`).join(' ')
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * hi)
  return (
    <svg className="curves" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Posterior curves of the positive reply rate for each arm">
      <line x1="30" x2={W - 10} y1={H - 24} y2={H - 24} stroke="var(--line-strong)" />
      {ticks.map((t) => (
        <text key={t} x={30 + (t / hi) * (W - 40)} y={H - 6} fontSize={fs} textAnchor={t === hi ? 'end' : t === 0 ? 'start' : 'middle'} fill="var(--text-2)" fontFamily="var(--mono)">{pct(t, 1)}</text>
      ))}
      {ys.map((arr, j) => (
        <g key={keys[j]}>
          <path d={`${path(arr)} L${W - 10},${H - 24} L30,${H - 24} Z`} fill={ARM_COLORS[keys[j]]} opacity="0.1" />
          <path d={path(arr)} fill="none" stroke={ARM_COLORS[keys[j]]} strokeWidth="2" />
        </g>
      ))}
      {keys.map((k, j) => (
        <g key={k} transform={`translate(${W - 10 - (keys.length - j) * (narrow ? 64 : 70)}, 6)`}>
          <rect width="10" height="10" rx="2" fill={ARM_COLORS[k]} />
          <text x="15" y="9" fontSize={narrow ? 13 : 11.5} fill="var(--text-2)">Arm {k}</text>
        </g>
      ))}
    </svg>
  )
}

const TIER_NEXT = { insufficient: 'low', low: 'medium', medium: 'high' }

// Plain-language reading of the result. Every number comes from the analysis, nothing is typed here.
function explain(res, arms) {
  const t = res.treatments.find((x) => x.key === res.chosen)
  const bar = res.bars.medium
  const k = res.k
  const barText = `the ${pct(bar, k > 1 ? 1 : 0)} a win needs${k > 1 ? ` with ${k} challengers` : ''}`
  const range = `${lift(t.lift.lo)} to ${lift(t.lift.hi)}`
  const parts = []

  if (res.status === 'too-early' || res.callable === false) {
    const why = res.blockers.map((b) => (b.kind === 'days' ? 'the planned 7 days haven’t passed' : `arm ${b.key} has ${count(b.got)} delivered and every arm needs ${count(STATS_RULES.minDeliveredToCall)}`))
    parts.push(`Too early to call: ${list(why)}. Calling a test before then makes false wins more likely.`)
    parts.push(`So far, ${t.key} beats A with ${probVs(t.pBeat, bar)} probability (a win will need ${pct(bar, k > 1 ? 1 : 0)}).`)
    return parts
  }
  if (!res.guardrailsOk) {
    const who = res.treatments.map((x) => `${x.key}’s ${gname(x.breaches)} rate`)
    parts.push(`${list(who)} ${who.length > 1 ? 'are' : 'is'} clearly over the limit, so the test is a loss whatever the replies say.`)
    if (res.callable && res.blockers.length) parts.push('A clear breach like this may stop a test early.')
    return parts
  }
  if (res.outcome === 'win') {
    parts.push(`${t.key} beats A with ${probVs(t.pBeat, bar)} probability, above ${barText}.`)
    const wide = (1 + t.lift.hi) / Math.max(1e-12, 1 + t.lift.lo) > 2 || !Number.isFinite(t.lift.hi)
    if (t.lift.lo <= 0) parts.push(`${t.key} is probably better, but the 95% interval for its reply rate relative to A, ${range}, still includes no gain or a loss.`)
    else if (wide) parts.push(`The direction is clear, but the size isn’t: ${t.key}’s reply rate is likely ${range} relative to A (95% interval).`)
    else parts.push(`${t.key}’s reply rate is likely ${range} relative to A (95% interval).`)
  } else if (res.outcome === 'loss') {
    parts.push(`${t.key} beats A with only ${probVs(t.pBeat, 1 - bar)} probability, at or below ${pct(1 - bar, k > 1 ? 1 : 0)}. A is better.`)
  } else {
    parts.push(`${t.key} beats A with ${probVs(t.pBeat, bar)} probability. That is between ${pct(1 - bar, k > 1 ? 1 : 0)} and ${pct(bar, k > 1 ? 1 : 0)}, so neither arm wins. Keep the test running or stop it as inconclusive.`)
  }
  // Why the confidence is what it is.
  const [ca, cb] = res.compared
  const conf = res.confidence
  if (res.minPositive < STATS_RULES.minPositive) {
    const low = [ca, cb].filter((key) => arms.find((a) => a.key === key).replies < STATS_RULES.minPositive)
    parts.push(`${list(low.map((key) => `${key} has ${arms.find((a) => a.key === key).replies} positive replies`))}, and each compared arm needs at least ${STATS_RULES.minPositive} for any confidence.`)
  } else if (res.caps.length) {
    const why = []
    if (res.caps.includes('watch')) why.push(`${t.key}’s ${gname(t.watch)} rate is over its limit, though not clearly (it could still be chance), so the engine allows one re-check after complaints have had 7 more days to arrive`)
    if (res.caps.includes('unmeasured')) why.push('some guardrails weren’t measured, so the win isn’t proven safe')
    parts.push(`Confidence is capped at low: ${list(why)}.`)
  } else if (conf === 'high') {
    // nothing to add: high is the top tier
  } else {
    const next = TIER_NEXT[conf]
    const need = []
    if (Math.max(t.pBeat, 1 - t.pBeat) < res.bars[next]) need.push(`${pct(res.bars[next], k > 1 ? 1 : 0)} certainty`)
    if (res.minDelivered < STATS_RULES.tiers[next].minDelivered) need.push(`${count(STATS_RULES.tiers[next].minDelivered)} delivered in each compared arm (the smaller has ${count(res.minDelivered)})`)
    parts.push(`${next[0].toUpperCase() + next.slice(1)} confidence would need ${list(need)}.`)
  }
  if (res.outcome === 'win' && (conf === 'insufficient' || conf === 'low')) parts.push('A win below medium confidence is recorded, but isn’t strong enough to reuse as a lesson.')
  return parts
}

export function Simulator() {
  const [raw, setRaw] = useState(() => Object.fromEntries(Object.entries(SIMULATOR.defaults).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([f, n]) => [f, String(n)]))])))
  const [useC, setUseC] = useState(false)
  const [ended, setEnded] = useState(true)

  const keys = useC ? ['A', 'B', 'C'] : ['A', 'B']
  const { arms, errors } = useMemo(() => readArms(keys.map((k) => ({ key: k, ...raw[k] }))), [JSON.stringify(raw), useC]) // eslint-disable-line
  const valid = Object.keys(errors).length === 0
  const rateOf = (k, i) => (errors[`${k}.delivered`] || errors[`${k}.replies`] || !arms[i].delivered ? null : arms[i].replies / arms[i].delivered)
  const res = useMemo(() => (valid ? analyze(arms, { ended }) : null), [valid, JSON.stringify(arms), ended]) // eslint-disable-line

  const word = !res ? 'Check the inputs' : { win: 'Win', loss: 'Loss', inconclusive: 'Inconclusive', 'too-early': 'Too early' }[res.status]
  const cls = !res ? 'inconclusive' : res.status === 'too-early' ? 'inconclusive' : res.status
  const reason = res ? explain(res, arms) : ['Fix the highlighted boxes. Nothing is calculated from numbers that can’t be real.']

  const warnings = []
  if (res) {
    const unmeasured = arms.filter((a) => a.bounces == null || a.spam == null || a.unsubs == null).map((a) => a.key)
    if (unmeasured.length) warnings.push(['Guardrails not measured', `for arm ${list(unmeasured)}. Enter bounces, spam complaints and unsubscribes to check them.`])
    if (res.controlNoReplies) warnings.push(['No control replies', 'Arm A has no positive replies, so relative lift has a very wide or open upper end. Read it as a direction only.'])
    if (res.controlBreaches.length) warnings.push(['Control guardrail', `Arm A’s ${gname(res.controlBreaches)} rate is clearly over its limit. That doesn’t end the test, but check the list and the setup.`])
    for (const t of res.treatments) if (t.key !== res.chosen && t.watch.length) warnings.push(['Watch', `Arm ${t.key}’s ${gname(t.watch)} rate is over its limit, but on too few events to tell from chance.`])
    if (res.split?.uneven) warnings.push(['Uneven arms', `The largest arm has ${res.split.ratio.toFixed(1)}× the delivered of the smallest. That’s fine if the split was planned. If you meant an even split, sends aren’t being assigned evenly and the comparison may be biased.`])
  }

  return (
    <Section id="simulator">
      <Eyebrow part="ECU">GTM Engine · Demo 1 · A/B test simulator</Eyebrow>
      <h2>Play the operator. Call a winner, or don’t.</h2>
      <SoWhat id="simulator" />
      <p className="lead">Enter any counts. It uses the engine’s model and rules: a Beta(1,1) prior per arm, a win only at 90% probability of beating the control, and confidence tiers that also need enough sends and replies. Every probability is computed exactly, with no random draws, so the same inputs always give the same answer.</p>
      <div className="demo">
        <div className="demo__bar">
          <span className="demo__title">Subject-line test · campaign 1042</span>
          <SimBadge />
        </div>
        <div className="sim">
          <div className="sim__inputs">
            <ArmInput k="A" label="Arm A · control" arm={raw.A} errors={errors} rate={rateOf('A', 0)} onChange={(v) => setRaw({ ...raw, A: v })} />
            <ArmInput k="B" label="Arm B · treatment" arm={raw.B} errors={errors} rate={rateOf('B', 1)} onChange={(v) => setRaw({ ...raw, B: v })} />
            {useC && <ArmInput k="C" label="Arm C · treatment" arm={raw.C} errors={errors} rate={rateOf('C', 2)} onChange={(v) => setRaw({ ...raw, C: v })} />}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <label className="toggle"><input type="checkbox" checked={useC} onChange={(e) => setUseC(e.target.checked)} /> Add a third arm</label>
              <label className="toggle"><input type="checkbox" checked={ended} onChange={(e) => setEnded(e.target.checked)} /> Planned 7 days have passed</label>
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              Primary metric: positive replies ÷ delivered.{' '}
              <span className="tip" title="Opens are unreliable to measure and never count as success. The engine judges arms on positive replies only." tabIndex={0}>
                Why not opens?
              </span>
            </p>
          </div>
          <div className="sim__out">
            <div className="verdict" aria-live="polite">
              <div className="verdict__top">
                <span className="small muted">Result</span>
                <SimBadge />
              </div>
              <div className={`verdict__word ${cls}`}>{word}</div>
              {res && res.status !== 'too-early' && res.guardrailsOk && <div className="verdict__conf">Confidence: <b>{res.confidence}</b></div>}
              {reason.map((r) => <p key={r}>{r}</p>)}
            </div>
            {warnings.length > 0 && (
              <div className="warnings">
                {warnings.map(([b, t]) => <div className="warn" key={b + t}><b>{b}</b> {t}</div>)}
              </div>
            )}
            {res && (
              <div className="stat-row">
                {res.treatments.map((t) => (
                  <div key={t.key}>
                    <div className="k">{prob(t.pBeat)}</div>
                    <div className="l">P({t.key} beats A)</div>
                  </div>
                ))}
                {res.treatments.map((t) => (
                  <div key={`${t.key}-l`}>
                    <div className="k">{lift(t.lift.lo)} to {lift(t.lift.hi)}</div>
                    <div className="l">95% interval, relative lift of {t.key}</div>
                  </div>
                ))}
                {res.pBest && (
                  <div>
                    <div className="k">{keys.map((k, j) => `${k} ${prob(res.pBest[j])}`).join(' · ')}</div>
                    <div className="l">Probability each arm is best</div>
                  </div>
                )}
                <div>
                  <div className="k">{pct(res.bars.medium, res.k > 1 ? 1 : 0)}</div>
                  <div className="l">{res.k > 1 ? `Win bar for ${res.k} challengers: 1 − (1 − 90%) ÷ ${res.k}` : 'Win bar: P(beats A) needed'}</div>
                </div>
              </div>
            )}
            {res && <Curves post={res.posts} keys={keys} />}
            <p className="small muted" style={{ margin: 0 }}>
              How it decides: confidence is low at 80% certainty and 300 delivered per compared arm, medium at 90% and 500, high at 95% and 1,000 (bars adjusted when there are more challengers), and every tier needs at least 5 positive replies per compared arm. Guardrail limits are the engine’s defaults: bounces 3% of sent, spam complaints 0.1% and unsubscribes 1% of delivered. A rate over its limit counts as a breach only when chance can’t explain it (exact binomial test at 5%). A test can’t be called before 7 days and 300 delivered per arm, except as a loss on a clear guardrail breach. A real company tunes these limits. Every probability here is checked against independent high-precision math in each build.
            </p>
          </div>
        </div>
      </div>
      <AtCompany id="simulator" />
    </Section>
  )
}

export function Guard() {
  const [mode, setMode] = useState('company')
  const [sel, setSel] = useState(GUARD_ACTIONS[0].id)
  const action = GUARD_ACTIONS.find((a) => a.id === sel)
  const r = action[mode]
  const firedIdx = RULES.findIndex((x) => x.id === r.rule)
  const label = { allow: 'Allow', ask: 'Ask', deny: 'Deny' }
  return (
    <Section id="guard">
      <Eyebrow part="Rev limiter">GTM Engine · Demo 2 · Guard explorer</Eyebrow>
      <h2>Try to get an unsafe action past the guard.</h2>
      <SoWhat id="guard" />
      <p className="lead">Every action is checked against 14 rules before it runs, plus a catch-all that blocks the action if the guard itself errors or the input is malformed. Rules run in order and the first deny wins. The guard fails closed: if anything looks wrong, the action is blocked.</p>
      <div className="demo">
        <div className="demo__bar">
          <div className="seg" role="group" aria-label="Session mode">
            <button aria-pressed={mode === 'company'} onClick={() => setMode('company')}>Company session</button>
            <button aria-pressed={mode === 'review'} onClick={() => setMode('review')}>Weekly review session</button>
          </div>
          <SimBadge />
        </div>
        <div className="guard">
          <div className="guard__list" role="group" aria-label="Example actions">
            {GUARD_ACTIONS.map((a) => (
              <button key={a.id} aria-pressed={a.id === sel} onClick={() => setSel(a.id)}>
                <span>{a.label}</span>
                <span className={`v v--${a[mode].verdict}`}>{label[a[mode].verdict]}</span>
              </button>
            ))}
          </div>
          <div className="guard__result" aria-live="polite">
            <div className="small muted">Action</div>
            <h3 style={{ marginTop: 4 }}>{action.label}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 6px' }}>
              <span className={`v v--${r.verdict}`} style={{ fontSize: 15, padding: '5px 14px' }}>{label[r.verdict]}</span>
              <span className="mono small">Rule {r.rule}</span>
            </div>
            <p style={{ margin: '6px 0 0' }}>{r.why}</p>
            <div className="rules" aria-label="Rules checked in order">
              {RULES.map((x, k) => (
                <span key={x.id} className={`rule ${k < firedIdx ? 'is-passed' : ''} ${k === firedIdx ? `is-fired ${r.verdict}` : ''}`} title={x.checks}>
                  {x.id}
                </span>
              ))}
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>Green rules passed, the filled rule decided. Rules after it never ran.</p>
          </div>
        </div>
      </div>
      <details style={{ marginTop: 16 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 500 }}>All 14 rules, both session modes</summary>
        <div className="table-scroll" style={{ marginTop: 12 }}>
          <table className="rule-table">
            <thead><tr><th>Rule</th><th>What it checks</th><th>Company session</th><th>Review session</th></tr></thead>
            <tbody>
              {RULES.map((x) => (
                <tr key={x.id}>
                  <td>{x.id}</td>
                  <td>{x.checks}</td>
                  <td><VerdictCell v={x.company} /></td>
                  <td><VerdictCell v={x.review} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <AtCompany id="guard" />
    </Section>
  )
}

function VerdictCell({ v }) {
  if (v === 'n/a') return <span className="v v--na">n/a</span>
  if (v === 'deny or ask') return <span className="v v--deny">Deny or ask</span>
  return <span className={`v v--${v}`}>{v[0].toUpperCase() + v.slice(1)}</span>
}

export function Learning() {
  const [cos, setCos] = useState(LEARNING.companies)
  const on = cos.filter((c) => c.on)
  const wins = on.filter((c) => c.result === 'win')
  const contra = on.find((c) => c.result === 'loss' && c.tier === 'high' && wins.some((w) => w.segment === c.segment))
  let status, why, cls
  if (contra) {
    status = 'Blocked'
    cls = 'loss'
    why = `A high-confidence contradiction in an overlapping segment (${contra.segment}) blocks the lesson.`
  } else if (wins.length >= 2) {
    status = 'Established'
    cls = 'win'
    why = `${wins.length} companies agree independently, so the lesson is established in the shared brain.`
  } else if (wins.length === 1) {
    status = 'Held'
    cls = 'inconclusive'
    why = 'One company, one result. The lesson is held, and the hold expires automatically unless another company agrees.'
  } else {
    status = 'No lesson'
    cls = ''
    why = 'No company has a result for this idea yet.'
  }
  const packet = on.map((c) => `{ company: "${c.code}", segment: "${c.segment.toLowerCase()}", result: "${c.result}", tier: "${c.tier}" }`).join('\n') || '(nothing shared)'
  return (
    <Section id="learning">
      <Eyebrow part="ERS">Demo 3 · Learning across companies</Eyebrow>
      <h2>A lesson has to earn its place.</h2>
      <SoWhat id="learning" />
      <p className="lead">Turn company results on and off and watch the lesson’s status change. Only anonymized codes and aggregate numbers travel between companies; company names never do.</p>
      <div className="learn">
        <div className="grid" style={{ alignContent: 'start' }}>
          {cos.map((c, i) => (
            <div className={`co ${c.on ? '' : 'is-off'}`} key={c.code}>
              <div>
                <div style={{ fontWeight: 500 }}>{c.label}: {c.segment.toLowerCase()}</div>
                <div className="small muted">
                  <span className={`v v--${c.result}`} style={{ marginRight: 8 }}>{c.result === 'win' ? 'Win' : 'Loss'}</span>
                  {c.tier} confidence · <span className="co__code">{c.code}</span>
                </div>
              </div>
              <button className="switch" role="switch" aria-checked={c.on} aria-label={`Include ${c.label}`} onClick={() => setCos(cos.map((x, k) => (k === i ? { ...x, on: !x.on } : x)))} />
            </div>
          ))}
        </div>
        <div className="lesson" aria-live="polite">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <span className="small muted">Lesson: “{LEARNING.idea}”</span>
            <SimBadge />
          </div>
          <div className={`lesson__status verdict__word ${cls}`} style={{ fontSize: 34 }}>{status}</div>
          <p style={{ margin: 0 }}>{why}</p>
          <div className="small muted" style={{ marginTop: 16 }}>What crosses into the shared brain</div>
          <div className="packet">{packet}</div>
        </div>
      </div>
      <AtCompany id="learning" />
    </Section>
  )
}
