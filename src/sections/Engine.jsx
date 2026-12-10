import { useEffect, useMemo, useState } from 'react'
import { GUARD_ACTIONS, LEARNING, LIFECYCLE, LIFECYCLE_EXAMPLE, RULES, SIMULATOR } from '../data/demo-data.js'
import { analyze, betaPdf } from '../lib/stats.js'
import { StepArt } from './StepArt.jsx'
import { AtCompany, Eyebrow, Section, SimBadge, SoWhat, signedPct } from './ui.jsx'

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

function ArmInput({ k, arm, onChange, label }) {
  const set = (field) => (e) => {
    const v = Math.max(0, Math.round(Number(e.target.value) || 0))
    onChange({ ...arm, [field]: field === 'replies' ? Math.min(v, arm.delivered) : v })
  }
  return (
    <div className="arm">
      <div className="arm__head">
        <span className="arm__name"><span className="swatch" style={{ background: ARM_COLORS[k] }} />{label}</span>
        <span className="mono small muted">{pct(arm.replies / Math.max(1, arm.delivered), 1)} positive</span>
      </div>
      <div className="field">
        <label htmlFor={`${k}-del`}>Delivered</label>
        <input type="range" min="0" max="3000" step="10" value={arm.delivered} onChange={set('delivered')} aria-label={`${label} delivered`} />
        <input id={`${k}-del`} type="number" min="0" max="100000" value={arm.delivered} onChange={set('delivered')} />
      </div>
      <div className="field">
        <label htmlFor={`${k}-rep`}>Positive replies</label>
        <input type="range" min="0" max="120" step="1" value={arm.replies} onChange={set('replies')} aria-label={`${label} positive replies`} />
        <input id={`${k}-rep`} type="number" min="0" value={arm.replies} onChange={set('replies')} />
      </div>
      <details className="guardrails">
        <summary>Guardrail inputs</summary>
        {[['bounces', 'Bounces'], ['spam', 'Spam complaints'], ['unsubs', 'Unsubscribes']].map(([f, l]) => (
          <div className="field" key={f} style={{ marginTop: 8 }}>
            <label htmlFor={`${k}-${f}`}>{l}</label>
            <span className="mono small muted">{pct(arm[f] / Math.max(1, arm.delivered), 2)}</span>
            <input id={`${k}-${f}`} type="number" min="0" value={arm[f]} onChange={set(f)} />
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

export function Simulator() {
  const [arms, setArms] = useState(SIMULATOR.defaults)
  const [useC, setUseC] = useState(false)
  const [ended, setEnded] = useState(true)

  const keys = useC ? ['A', 'B', 'C'] : ['A', 'B']
  const list = keys.map((k) => ({ key: k, ...arms[k] }))
  const res = useMemo(() => analyze(list, SIMULATOR, ended), [JSON.stringify(list), ended]) // eslint-disable-line

  // Headline: the best treatment's result.
  const lead = [...res.treatments].sort((a, b) => b.p - a.p)[0]
  const overall = res.controlFails.length ? 'inconclusive' : res.treatments.some((t) => t.outcome === 'win') ? 'win' : res.treatments.every((t) => t.outcome === 'loss') ? 'loss' : 'inconclusive'
  const tierWord = lead.tier ? `${lead.tier} bar (${pct(res.bars[lead.tier], lead.tier === 'high' || res.k > 1 ? 1 : 0)})` : 'no bar'
  let reason
  if (lead.fails.length) reason = `${lead.key} fails a guardrail (${lead.fails.join(', ')} rate above the example setting), so it counts as a loss.`
  else if (lead.outcome === 'win') reason = `${lead.key} beats A with ${pct(lead.p)} probability. That clears the ${tierWord}. Guardrails pass.`
  else if (lead.outcome === 'loss') reason = `${lead.key} beats A with only ${pct(lead.p)} probability, at or below ${pct(1 - res.bars.medium, 1)}. A is better.`
  else reason = `${lead.key} beats A with ${pct(lead.p)} probability. That is short of the medium bar (${pct(res.bars.medium, 1)}), so keep the test running.`

  return (
    <Section id="simulator">
      <Eyebrow part="ECU">Demo 1 · A/B test simulator</Eyebrow>
      <h2>Play the operator. Call a winner, or don’t.</h2>
      <SoWhat id="simulator" />
      <p className="lead">This runs the engine’s method in your browser: a Beta(1,1) prior per arm, 40,000 seeded draws, and confidence tiers at 80%, 90% and 95%. The same inputs always give the same answer.</p>
      <div className="demo">
        <div className="demo__bar">
          <span className="demo__title">Subject-line test · campaign 1042</span>
          <SimBadge />
        </div>
        <div className="sim">
          <div className="sim__inputs">
            <ArmInput k="A" label="Arm A · control" arm={arms.A} onChange={(v) => setArms({ ...arms, A: v })} />
            <ArmInput k="B" label="Arm B · treatment" arm={arms.B} onChange={(v) => setArms({ ...arms, B: v })} />
            {useC && <ArmInput k="C" label="Arm C · treatment" arm={arms.C} onChange={(v) => setArms({ ...arms, C: v })} />}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <label className="toggle"><input type="checkbox" checked={useC} onChange={(e) => setUseC(e.target.checked)} /> Add a third arm</label>
              <label className="toggle"><input type="checkbox" checked={ended} onChange={(e) => setEnded(e.target.checked)} /> Planned end date reached</label>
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
              <div className={`verdict__word ${overall}`}>{overall === 'win' ? 'Win' : overall === 'loss' ? 'Loss' : 'Inconclusive'}</div>
              <p>{reason}</p>
            </div>
            {(res.lowData || res.peeking || res.controlFails.length > 0) && (
              <div className="warnings">
                {res.lowData && <div className="warn"><b>Not enough data</b> for a normal result: every arm needs at least {SIMULATOR.sampleFloor} delivered.</div>}
                {res.peeking && <div className="warn"><b>Peeking</b> The planned end date hasn’t been reached. Reading results early makes false wins more likely.</div>}
                {res.controlFails.length > 0 && <div className="warn"><b>Control guardrail</b> Arm A’s {res.controlFails.join(', ')} rate is above the example setting.</div>}
              </div>
            )}
            <div className="stat-row">
              {res.treatments.map((t) => (
                <div key={t.key}>
                  <div className="k">{pct(t.p, 1)}</div>
                  <div className="l">P({t.key} beats A)</div>
                </div>
              ))}
              {res.treatments.map((t) => (
                <div key={`${t.key}-l`}>
                  <div className="k">{signedPct(t.lift.lo)} to {signedPct(t.lift.hi)}</div>
                  <div className="l">95% interval, relative lift of {t.key}</div>
                </div>
              ))}
              {useC && (
                <div>
                  <div className="k">{keys.map((k, j) => `${k} ${pct(res.pBest[j])}`).join(' · ')}</div>
                  <div className="l">Probability each arm is best</div>
                </div>
              )}
              {useC && (
                <div>
                  <div className="k">{pct(res.bars.medium, 1)}</div>
                  <div className="l">Adjusted medium bar for 2 treatments: 1 − (1 − 90%) ÷ 2</div>
                </div>
              )}
            </div>
            <Curves post={res.post} keys={keys} />
            <p className="small muted" style={{ margin: 0 }}>
              Guardrail limits here are example settings (bounce {pct(SIMULATOR.guardrails.bounce, 1)}, spam {pct(SIMULATOR.guardrails.spam, 1)}, unsubscribe {pct(SIMULATOR.guardrails.unsub, 1)}); the engine’s defaults are 3%, 0.1% and 1%. The real engine tunes them per company, and needs at least 100 delivered per arm before an alarm can stop a test; severe spikes stop a test at any size.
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
      <Eyebrow part="Rev limiter">Demo 2 · Guard explorer</Eyebrow>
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
