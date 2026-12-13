import { useEffect, useRef, useState } from 'react'
import {
  ACCOUNTS, COPILOT, DUPLICATE_PAIRS, INBOUND, RELIABILITY, SCORECARD, SEQUENCE, SIGNALS, STACK_MODULES,
} from '../data/demo-data.js'
import { AtCompany, Eyebrow, Section, SimBadge, SoWhat } from './ui.jsx'

const SAMPLE = 'Sample data'
const mod = (n) => STACK_MODULES.find((m) => m.n === n)

function Result({ n }) {
  return <div className="result-line">Result on a fictional 2,000-account sample: {mod(n).result}</div>
}

const DEMOS = { 1: DataQuality, 2: Signals, 3: Reliability, 4: Copilot, 5: Inbound }
const OUT = ['merges', 'leads', 'events', 'briefs', 'routing']
const short = (m) => m.name.split(' with')[0].split(' and')[0]

// One module, folded: the header is always visible (name, what it does, the
// headline result); the demo opens below it. Only one is open at a time.
function ModuleFold({ m, open, onToggle }) {
  const Demo = DEMOS[m.n]
  return (
    <div className={`fold ${open ? 'is-open' : ''}`} id={m.anchor}>
      <h3 className="fold__h">
        <button type="button" className="fold__btn" aria-expanded={open} aria-controls={`${m.anchor}-panel`} onClick={onToggle}>
          <span className="fold__n mono">{m.n}</span>
          <span className="fold__main">
            <span className="fold__name">{m.name}</span>
            <span className="fold__does">{m.does}</span>
          </span>
          <span className="fold__out"><i>G</i> {OUT[m.n - 1]}</span>
          <span className="fold__chev" aria-hidden="true" />
        </button>
      </h3>
      {open && (
        <div className="fold__panel" id={`${m.anchor}-panel`} role="region" aria-label={m.name}>
          <div className="fold__part"><Eyebrow part={m.part}>GTM Stack · Module {m.n}</Eyebrow></div>
          <Demo />
        </div>
      )}
    </div>
  )
}

export function StackIntro() {
  const [open, setOpen] = useState(null)
  const openAndShow = (n) => {
    setOpen(n)
    requestAnimationFrame(() => {
      const el = document.getElementById(mod(n).anchor)
      if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    })
  }
  // Links from elsewhere on the page (the car tour's "Open the demo") still
  // point at #stack-data and friends: open that fold when one is followed.
  useEffect(() => {
    const byAnchor = (h) => STACK_MODULES.find((m) => `#${m.anchor}` === h)
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#stack-"]')
      const m = a && byAnchor(a.getAttribute('href'))
      if (!m) return
      e.preventDefault()
      history.replaceState(null, '', `#${m.anchor}`)
      openAndShow(m.n)
    }
    document.addEventListener('click', onClick)
    const first = byAnchor(location.hash)
    if (first) setTimeout(() => openAndShow(first.n), 300)
    return () => document.removeEventListener('click', onClick)
  }, []) // eslint-disable-line
  const nodes = [
    { x: 20, y: 70, w: 150, label: 'CRM', sub: 'HubSpot or Salesforce' },
    { x: 205, y: 70, w: 150, label: 'Read-only connector', sub: 'scheduled sync, no writes' },
    { x: 390, y: 70, w: 150, label: '9-table warehouse', sub: 'joined on account_id' },
  ]
  const mods = STACK_MODULES.map((m, i) => ({ ...m, x: 590, y: 14 + i * 46 }))
  return (
    <Section id="stack" style={{ borderTop: '1px solid var(--line)' }}>
      <Eyebrow>Project 2 · GTM Stack</Eyebrow>
      <h2>The data layer: reads a CRM without changing it.</h2>
      <p className="lead">
        I built GTM Stack to sit around the engine. It grades and cleans go-to-market data, and turns buying signals and inbound requests into routed,
        ready-to-work leads. Every outside call goes through one guarded gateway: reads on an allow-list pass, every write waits for a person’s yes,
        and anything unknown is refused.
      </p>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="demo__bar"><span className="demo__title">How data moves</span><span className="small muted">Open a module below to try its demo</span></div>
        <div className="arch-wrap" style={{ padding: 16, overflowX: 'auto' }}>
          <svg className="arch" viewBox="0 0 900 250" style={{ minWidth: 640 }} role="img" aria-label="CRM to read-only connector to warehouse to five modules">
            <defs>
              <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill="var(--text-2)" />
              </marker>
            </defs>
            {nodes.map((n, i) => (
              <g key={n.label}>
                <rect x={n.x} y={n.y} width={n.w} height="64" rx="10" fill="var(--surface)" stroke="var(--line-strong)" />
                <text x={n.x + n.w / 2} y={n.y + 28} textAnchor="middle" fontSize="14" fontWeight="500" fill="var(--text)">{n.label}</text>
                <text x={n.x + n.w / 2} y={n.y + 47} textAnchor="middle" fontSize="11.5" fill="var(--text-2)">{n.sub}</text>
                {i < nodes.length - 1 && <path d={`M${n.x + n.w} ${n.y + 32}H${nodes[i + 1].x}`} stroke="var(--text-2)" markerEnd="url(#ar)" />}
              </g>
            ))}
            {mods.map((m) => (
              <g key={m.n}>
                <path d={`M540 102 C 565 102, 565 ${m.y + 19}, ${m.x} ${m.y + 19}`} fill="none" stroke="var(--line-strong)" markerEnd="url(#ar)" />
                <a href={`#${m.anchor}`} className={`node ${open === m.n ? 'is-open' : ''}`} aria-label={`Module ${m.n}: ${m.name}`}>
                  <rect x={m.x} y={m.y} width="200" height="38" rx="9" fill="var(--surface-2)" stroke="var(--line-strong)" />
                  <text x={m.x + 12} y={m.y + 24} fontSize="12.5" fill="var(--text)">{m.n}. {short(m)}</text>
                </a>
                <g>
                  <path d={`M790 ${m.y + 19}H830`} stroke="var(--line-strong)" markerEnd="url(#ar)" />
                  <rect x="806" y={m.y + 11} width="16" height="16" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" />
                  <text x="814" y={m.y + 23} textAnchor="middle" fontSize="10" fill="var(--accent)" fontFamily="var(--mono)">G</text>
                </g>
                <text x="840" y={m.y + 23} fontSize="11.5" fill="var(--text-2)">{OUT[m.n - 1]}</text>
              </g>
            ))}
            <text x="20" y="236" fontSize="11.5" fill="var(--text-2)">G = the guard on every arrow that leaves the stack. Writes wait for a person’s yes.</text>
          </svg>
        </div>
        {/* Phone layout: the same flow as a vertical list, so nothing is cut off. */}
        <div className="arch-list">
          <ol className="arch-list__chain">
            {nodes.map((n) => (
              <li key={n.label}><b>{n.label}</b><span>{n.sub}</span></li>
            ))}
          </ol>
          <p className="small muted" style={{ margin: 0 }}>G = the guard on every arrow that leaves the stack. Writes wait for a person’s yes.</p>
        </div>
        <div className="folds">
          {STACK_MODULES.map((m) => (
            <ModuleFold key={m.n} m={m} open={open === m.n} onToggle={() => setOpen(open === m.n ? null : m.n)} />
          ))}
          <div className="fold" id="stack-domain">
            <h3 className="fold__h">
              <div className="fold__btn fold__btn--static">
                <span className="fold__n mono">+</span>
                <span className="fold__main">
                  <span className="fold__name">Domain protection</span>
                  <span className="fold__does">Do-not-email list, bounce and complaint handling, auto-pause at 2% bounces or 0.1% complaints, 3 messages per company per day, domain blocks, and a DNS check before live sends.</span>
                </span>
              </div>
            </h3>
          </div>
        </div>
      </div>
    </Section>
  )
}

function DataQuality() {
  const [crm, setCrm] = useState(null)
  const [prog, setProg] = useState(0)
  const [blocked, setBlocked] = useState(false)
  const [dec, setDec] = useState({})
  useEffect(() => {
    if (!crm) return
    setProg(0)
    let v = 0
    const id = setInterval(() => {
      v += 7 + Math.random() * 9
      setProg(Math.min(100, v))
      if (v >= 100) clearInterval(id)
    }, 90)
    return () => clearInterval(id)
  }, [crm])
  const done = prog >= 100
  const approved = Object.values(dec).filter((d) => d === 'yes').length
  // Each approved sample pair moves the rate one fifth of the way toward 1.3%.
  const rate = SCORECARD.duplicates - (SCORECARD.duplicates - SCORECARD.duplicatesAfter) * (approved / DUPLICATE_PAIRS.length)
  return (
    <>
      <SoWhat id="stack-data" />
      <div className="grid g2">
        <div className="demo">
          <div className="demo__bar"><span className="demo__title">CRM scorecard</span><SimBadge label={SAMPLE} /></div>
          <div className="demo__body">
            <div className="seg" role="group" aria-label="Connect a CRM">
              {['HubSpot', 'Salesforce'].map((c) => (
                <button key={c} aria-pressed={crm === c} onClick={() => { setCrm(c); setBlocked(false) }}>Connect {c}</button>
              ))}
            </div>
            {crm && (
              <div style={{ marginTop: 18 }}>
                <div className="small muted" style={{ marginBottom: 6 }}>{done ? `Imported read-only from ${crm}` : `Reading ${crm}: companies, contacts, deals…`}</div>
                <div className="meter"><span style={{ width: `${prog}%` }} /></div>
              </div>
            )}
            {done && (
              <>
                <div className="kv" style={{ marginTop: 18 }}>
                  <div><div className="k">{SCORECARD.completeness}%</div><div className="l">complete</div></div>
                  <div><div className="k">{rate.toFixed(1)}%</div><div className="l">duplicates</div></div>
                  <div><div className="k">{SCORECARD.safeMerges}</div><div className="l">safe merges proposed</div></div>
                  <div><div className="k">0</div><div className="l">writes to the CRM</div></div>
                </div>
                <div style={{ marginTop: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn--line btn--sm" onClick={() => setBlocked(true)}>Try to write to the CRM</button>
                  {blocked && <span className="v v--deny" role="status">Deny · the connector declares reads only</span>}
                </div>
              </>
            )}
            {!crm && <p className="small muted" style={{ marginTop: 16 }}>Pick a CRM to run a mock import.</p>}
          </div>
        </div>
        <div className="demo">
          <div className="demo__bar"><span className="demo__title">Duplicate review · {approved} of {DUPLICATE_PAIRS.length} approved</span><SimBadge label={SAMPLE} /></div>
          <div className="demo__body" style={{ paddingTop: 6 }}>
            {DUPLICATE_PAIRS.map((p, i) => (
              <div className="pair" key={i}>
                <div className="names">
                  <div>{p.a}</div>
                  <div>{p.b}</div>
                  <div className="why">{p.why}</div>
                </div>
                <div className="acts">
                  <button className="btn btn--line btn--sm" aria-pressed={dec[i] === 'yes'} onClick={() => setDec({ ...dec, [i]: 'yes' })}>Merge</button>
                  <button className="btn btn--line btn--sm" aria-pressed={dec[i] === 'no'} onClick={() => setDec({ ...dec, [i]: 'no' })}>Keep</button>
                </div>
              </div>
            ))}
            <p className="small muted" style={{ margin: '10px 0 0' }}>Nothing merges without approval. Duplicate rate: <span className="mono">{rate.toFixed(1)}%</span>, heading to 1.3% once all 54 safe merges are approved.</p>
          </div>
        </div>
      </div>
      <Result n={1} />
      <AtCompany id="stack-data" />
    </>
  )
}

function Signals() {
  const [sel, setSel] = useState(SIGNALS[0].id)
  const [stage, setStage] = useState(99)
  const s = SIGNALS.find((x) => x.id === sel)
  const headPts = s.headcount >= 50 && s.headcount <= 1000 ? 25 : 0
  const stagePts = /Series (A|B)/.test(s.stage) ? 15 : 0
  const score = s.intent + headPts + stagePts
  const stages = [
    { id: 'fresh', label: 'Fresh', ok: s.fresh, note: s.fresh ? 'Signal is recent' : 'Signal is too old' },
    { id: 'usable', label: 'Account usable', ok: s.usable, note: 'Domain and owner found' },
    { id: 'enrich', label: 'Enrich', ok: true, note: `${s.headcount.toLocaleString()} staff · ${s.stage}` },
    { id: 'score', label: 'Score', ok: score >= 60, note: `${score} vs 60` },
    { id: 'contact', label: 'Contact', ok: !!s.contact, note: s.contact || 'Not reached' },
    { id: 'owner', label: 'Owner', ok: !!s.owner, note: s.owner || 'Not reached' },
    { id: 'sequence', label: 'Sequence', ok: !!s.owner, note: s.owner ? '3 emails ready' : 'Not reached' },
  ]
  const stopIdx = stages.findIndex((x) => !x.ok)
  useEffect(() => {
    setStage(-1)
    let k = -1
    const id = setInterval(() => {
      k++
      setStage(k)
      if (k >= stages.length) clearInterval(id)
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260)
    return () => clearInterval(id)
  }, [sel]) // eslint-disable-line
  return (
    <>
      <SoWhat id="stack-signals" />
      <div className="demo">
        <div className="demo__bar">
          <div className="seg" role="group" aria-label="Pick a signal">
            {SIGNALS.map((x) => (
              <button key={x.id} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>{x.label}</button>
            ))}
          </div>
          <SimBadge label={SAMPLE} />
        </div>
        <div className="demo__body">
          <div className="small muted">{s.account}</div>
          <div className="pipeline">
            {stages.map((st, k) => {
              const reached = k <= stage && (stopIdx === -1 || k <= stopIdx)
              const cls = !reached ? 'is-idle' : st.ok ? 'is-pass' : 'is-stop'
              return (
                <div className={`pipe ${cls}`} key={st.id}>
                  <strong style={{ fontWeight: 500 }}>{st.label}</strong>
                  <span className="s">{reached ? st.note : '…'}</span>
                </div>
              )
            })}
          </div>
          <div className="grid g2">
            <div className="card" style={{ background: 'var(--surface-2)' }}>
              <h3>Score</h3>
              <div className="mono" style={{ fontSize: 14, lineHeight: 1.9 }}>
                intent {s.intent}<br />
                + headcount 50 to 1,000: {headPts}<br />
                + Series A/B: {stagePts}<br />
                = <strong style={{ fontWeight: 500 }}>{score}</strong> {score >= 60 ? '≥' : '<'} 60 threshold
              </div>
              {stopIdx >= 0 && <p className="small" style={{ marginBottom: 0 }}><span className="v v--deny">Stops at {stages[stopIdx].label.toLowerCase()}</span> {stages[stopIdx].note}.</p>}
            </div>
            <div>
              {stopIdx === -1 ? (
                <div className="grid">
                  {SEQUENCE.map((e) => (
                    <div className="email" key={e.day}>
                      <div className="d">{e.day} · to {s.contact}</div>
                      <strong style={{ fontWeight: 500 }}>{e.subject}</strong>
                      <div className="muted small">{e.body}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card small muted">No sequence: the signal stopped before an owner was set, so nothing is queued.</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Result n={2} />
      <AtCompany id="stack-signals" />
    </>
  )
}

function Reliability() {
  const [sw, setSw] = useState({ e503: true, dup: true, forged: true })
  const [run, setRun] = useState(false)
  const [dlq, setDlq] = useState(false)
  const anyOn = sw.e503 || sw.dup || sw.forged
  const w = RELIABILITY.without
  const before = { lost: sw.e503 ? w.lost : 0, doubled: sw.dup ? w.doubled : 0, forged: sw.forged ? w.forged : 0 }
  return (
    <>
      <SoWhat id="stack-reliability" />
      <div className="demo">
        <div className="demo__bar">
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            {[['e503', '503 errors'], ['dup', 'Duplicate webhooks'], ['forged', 'Forged webhook']].map(([k, l]) => (
              <label className="toggle" key={k}><input type="checkbox" checked={sw[k]} onChange={(e) => { setSw({ ...sw, [k]: e.target.checked }); setRun(false) }} /> {l}</label>
            ))}
          </div>
          <SimBadge label={SAMPLE} />
        </div>
        <div className="demo__body">
          <button className="btn btn--ink" onClick={() => setRun(true)}>Break things and run</button>
          <div className="grid g2" style={{ marginTop: 18 }}>
            {[['Without GTM Stack', before], ['With GTM Stack', RELIABILITY.with]].map(([title, c], j) => (
              <div className="card" key={title} style={{ background: j ? 'var(--surface)' : 'var(--surface-2)' }}>
                <h3>{title}</h3>
                <div className="grid g3" style={{ gap: 8 }}>
                  {[['lost', 'lost'], ['doubled', 'doubled'], ['forged', 'forged']].map(([k, l]) => (
                    <div className="counter" key={k}>
                      <div className="k" style={{ color: run && c[k] > 0 ? 'var(--bad)' : run ? 'var(--good)' : 'var(--text-2)' }}>{run ? c[k] : '–'}</div>
                      <div className="small muted">records {l}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {run && anyOn && (
            <div style={{ marginTop: 16 }}>
              <button className="btn btn--line btn--sm" aria-expanded={dlq} onClick={() => setDlq(!dlq)}>{dlq ? 'Close' : 'Open'} the dead-letter queue</button>
              {dlq && (
                <div className="table-scroll" style={{ marginTop: 10 }}>
                  <table className="tbl">
                    <thead><tr><th>Event</th><th>Source</th><th>What happened</th><th>Outcome</th></tr></thead>
                    <tbody>
                      {RELIABILITY.dlq.map((d) => (
                        <tr key={d.id}><td className="num">{d.id}</td><td>{d.source}</td><td>{d.error}</td><td>{d.kept}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Result n={3} />
      <AtCompany id="stack-reliability" />
    </>
  )
}

function Copilot() {
  const [sel, setSel] = useState(COPILOT.requests[0].id)
  const [cite, setCite] = useState(null)
  const r = COPILOT.requests.find((x) => x.id === sel)
  return (
    <>
      <SoWhat id="stack-copilot" />
      <div className="grid split-a">
        <div className="demo">
          <div className="demo__bar">
            <div className="seg" role="group" aria-label="Pick a rep request">
              {COPILOT.requests.map((x) => (
                <button key={x.id} aria-pressed={x.id === sel} onClick={() => { setSel(x.id); setCite(null) }}>{x.label.split(':')[0]}</button>
              ))}
            </div>
            <SimBadge label={SAMPLE} />
          </div>
          <div className="demo__body" aria-live="polite">
            <div className="small muted">{r.label}</div>
            {r.refusal ? (
              <p style={{ fontSize: 17 }}><span className="v v--ask" style={{ marginRight: 8 }}>Refused</span>{r.refusal}</p>
            ) : (
              <>
                <p style={{ fontSize: 17, lineHeight: 1.6 }}>
                  {r.answer.map((a, i) => (
                    <span key={i}>
                      {a.text}
                      {a.cite && <button className="cite" aria-pressed={cite === a.cite} aria-label={`Source ${a.cite}`} onClick={() => setCite(cite === a.cite ? null : a.cite)}>{a.cite}</button>}
                    </span>
                  ))}
                </p>
                <ol className="small muted" style={{ paddingLeft: 18, margin: 0 }}>
                  {r.sources.map((s, i) => (
                    <li key={s} className="mono" style={{ color: cite === i + 1 ? 'var(--accent)' : undefined }}>{s}</li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>
        <div className="demo">
          <div className="demo__bar"><span className="demo__title">Eval gate in CI</span></div>
          <div className="demo__body grid">
            {COPILOT.gate.map((g) => (
              <div key={g.prompt}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span>{g.prompt}</span>
                  <span className={`v v--${g.pass ? 'allow' : 'deny'}`}>{g.pass ? 'Passes' : 'Blocked'}</span>
                </div>
                <div className="meter"><span style={{ width: `${(g.score / 36) * 100}%`, background: g.pass ? 'var(--good)' : 'var(--bad)' }} /></div>
                <div className="mono small muted" style={{ marginTop: 4 }}>{g.score} of 36 golden cases</div>
              </div>
            ))}
            <p className="small muted" style={{ margin: 0 }}>Measured with a deterministic stand-in model. A business’s own model must pass at least 33 of 36 before it is turned on.</p>
          </div>
        </div>
      </div>
      <Result n={4} />
      <AtCompany id="stack-copilot" />
    </>
  )
}

function Inbound() {
  const [outage, setOutage] = useState(false)
  const [t, setT] = useState(null)
  const [approved, setApproved] = useState(false)
  const raf = useRef(0)
  const steps = INBOUND.steps.map((s) => (s.id === 'enrich' && outage ? { ...s, label: 'Enrich: timed out, routed on cached data', warn: true } : s))
  const submit = (e) => {
    e.preventDefault()
    setApproved(false)
    cancelAnimationFrame(raf.current)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return setT(4.4)
    const start = performance.now()
    const tick = (now) => {
      const v = ((now - start) / 1000) * 1.6
      setT(Math.min(4.4, v))
      if (v < 4.4) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const done = t !== null && t >= 4.4
  return (
    <>
      <SoWhat id="stack-inbound" />
      <div className="grid split-b">
        <form className="demo" onSubmit={submit}>
          <div className="demo__bar"><span className="demo__title">Demo request form</span><SimBadge label={SAMPLE} /></div>
          <div className="demo__body">
            <div className="formrow"><label htmlFor="in-name">Name</label><input id="in-name" defaultValue="R.P." /></div>
            <div className="formrow"><label htmlFor="in-mail">Work email</label><input id="in-mail" defaultValue="rp@kestrelhealth.test" /></div>
            <div className="formrow"><label htmlFor="in-topic">Topic</label>
              <select id="in-topic" defaultValue="dq"><option value="dq">CRM data cleanup</option><option value="route">Inbound routing</option><option value="other">Something else</option></select>
            </div>
            <label className="toggle" style={{ marginBottom: 14 }}><input type="checkbox" checked={outage} onChange={(e) => setOutage(e.target.checked)} /> Outage: enrichment hangs</label>
            <button className="btn btn--ink" type="submit" style={{ width: '100%' }}>Submit</button>
            <p className="small muted" style={{ marginBottom: 0 }}>Nothing is sent anywhere. This form runs in your browser.</p>
          </div>
        </form>
        <div className="demo">
          <div className="demo__bar"><span className="demo__title">Routing timeline</span><span className="small muted">Latencies simulated from fixed timings</span></div>
          <div className="demo__body">
            <div className="budget" aria-label="Time budget">
              <div className="budget__fill" style={{ width: `${((t ?? 0) / INBOUND.budget) * 100}%` }} />
              <div className="budget__label"><span>{(t ?? 0).toFixed(2)} s</span><span>6 s budget</span></div>
            </div>
            <div className="tl">
              {steps.map((s) => {
                const isDone = t !== null && t >= s.t
                return (
                  <div className={`tl__row ${isDone ? (s.warn ? 'is-warn' : 'is-done') : ''}`} key={s.id}>
                    <span className="tl__dot" />
                    <span>{s.label}</span>
                    <span className="tl__t">{isDone ? `${s.t.toFixed(2)} s` : ''}</span>
                  </div>
                )
              })}
            </div>
            {done && (
              <div className="grid g2" style={{ marginTop: 14 }}>
                <div className="card" style={{ background: 'var(--surface-2)' }}>
                  <h3>Context packet</h3>
                  <div className="small">Account brief: Kestrel Health, Series B, about 240 staff</div>
                  <div className="small">Prior touches: 1 email reply</div>
                  <div className="small">Likely objection: runs a quarterly cleanup already</div>
                </div>
                <div>
                  <div className="cal" aria-label="Rep calendar, mock">
                    <div className="cal__row"><span>10:00</span><span className="cal__slot busy">Busy</span></div>
                    <div className="cal__row"><span>10:30</span><span className={`cal__slot hold ${approved ? 'is-approved' : ''}`}>{approved ? 'Hold: inbound lead' : 'Awaiting approval'}</span></div>
                    <div className="cal__row"><span>11:00</span><span /></div>
                  </div>
                  {!approved && <button className="btn btn--line btn--sm" style={{ marginTop: 10 }} onClick={() => setApproved(true)}>Approve the hold</button>}
                  <p className="small muted" style={{ marginBottom: 0 }}>Private 30-minute hold. The prospect is not invited and gets no email.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Result n={5} />
      <AtCompany id="stack-inbound" />
    </>
  )
}

export function Accounts() {
  const [state, setState] = useState({})
  const order = ['Connect', 'Test', 'Turn on', 'Disconnect']
  const step = (id, k) => {
    const cur = state[id] ?? -1
    if (k === 3) return setState({ ...state, [id]: -1 })
    if (k === cur + 1) setState({ ...state, [id]: k })
  }
  return (
    <Section id="accounts">
      <Eyebrow part="Ignition">GTM Stack · Bring your own accounts</Eyebrow>
      <h2>Your accounts, your keys, your limits.</h2>
      <SoWhat id="accounts" />
      <p className="lead">Each business connects its own providers. Only a secret reference is saved, never the key. Every provider follows the same four steps, and nothing turns on until its test passes.</p>
      <div className="grid g4">
        {ACCOUNTS.map((a) => {
          const cur = state[a.id] ?? -1
          return (
            <div className="card acct" key={a.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <h3 style={{ margin: 0 }}>{a.title}</h3>
                <span className={`v ${cur >= 2 ? 'v--allow' : 'v--na'}`}>{cur >= 2 ? 'On' : cur === 1 ? 'Tested' : cur === 0 ? 'Connected' : 'Off'}</span>
              </div>
              <div className="prov">{a.providers.map((p) => <span key={p}>{p}</span>)}</div>
              <div className="steps3">
                {order.map((o, k) => (
                  <button key={o} className={k <= cur && k < 3 ? 'is-done' : ''} disabled={k < 3 ? k !== cur + 1 : cur < 0} onClick={() => step(a.id, k)}>{o}</button>
                ))}
              </div>
              <ul>{a.safeguards.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )
        })}
      </div>
      <p className="small muted" style={{ marginTop: 14 }}>Sample data: the steps here are a walk-through, nothing connects.</p>
      <AtCompany id="accounts" />
    </Section>
  )
}
