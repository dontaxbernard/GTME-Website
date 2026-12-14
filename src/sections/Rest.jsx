import { useEffect, useRef, useState } from 'react'
import { PLAN, POSTMORTEM, CASES, ATTESTATION, BENCHMARK, CONTACT, EXPERIENCE, GLOSSARY, HONEST_LINE, PROJECTS, VIDEO, LIMITS, NEXT, OFFBOARD_LINES, PROVEN, RESULTS_ENGINE, RESULTS_STACK, LIVE_RUNS, STACK_MODULES, SKILLS, SUMMARY, DEBUG_STORIES, DELIVERABILITY, CI_LINE } from '../data/demo-data.js'
import { openRole } from '../lib/roles.js'
import { AtCompany, Eyebrow, Section, SimBadge, SoWhat } from './ui.jsx'

export function Boundaries() {
  const box = (x, label, code, opt) => (
    <g>
      <rect x={x} y="40" width="190" height="150" rx="14" fill="var(--surface)" stroke="var(--line-strong)" />
      <text x={x + 16} y="66" fontSize="14" fontWeight="500" fill="var(--text)">{label}</text>
      <text x={x + 16} y="86" fontSize="11.5" fill="var(--text-2)" fontFamily="var(--mono)">{code}</text>
      <text x={x + 16} y="116" fontSize="12" fill="var(--text-2)">Plans, results, snapshots</text>
      <text x={x + 16} y="134" fontSize="12" fill="var(--text-2)">on the company’s own GitHub</text>
      <text x={x + 16} y="170" fontSize="11.5" fill={opt ? 'var(--good)' : 'var(--text-2)'}>{opt ? 'Opted in to sharing' : 'Not sharing'}</text>
    </g>
  )
  return (
    <Section id="data">
      <Eyebrow part="Monocoque">Data and security</Eyebrow>
      <h2>Each company stays in its own cell.</h2>
      <SoWhat id="data" />
      <p className="lead">Only anonymized lessons cross between companies, and only for companies that opt in. Company names, prospect data and keys never do.</p>
      <details className="fold">
      <summary>Show how the data is kept apart</summary>
      <div className="card bound-wide" style={{ overflowX: 'auto' }}>
        <svg viewBox="0 0 900 330" style={{ minWidth: 640, width: '100%' }} role="img" aria-label="Three company workspaces around a shared brain; only anonymized lessons from opted-in companies cross">
          <defs>
            <marker id="bd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)" /></marker>
          </defs>
          {box(20, 'Company A', 'C-01', true)}
          {box(690, 'Company B', 'C-02', true)}
          <rect x="330" y="70" width="240" height="96" rx="14" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="450" y="104" textAnchor="middle" fontSize="15" fontWeight="500" fill="var(--text)">Shared brain</text>
          <text x="450" y="126" textAnchor="middle" fontSize="12" fill="var(--text-2)">Anonymized lessons, codes only</text>
          <text x="450" y="144" textAnchor="middle" fontSize="12" fill="var(--text-2)">No names, no prospect data</text>
          <path d="M210 104 H326" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#bd)" />
          <path d="M690 104 H574" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#bd)" />
          <text x="268" y="96" textAnchor="middle" fontSize="11" fill="var(--text-2)">lessons</text>
          <text x="632" y="96" textAnchor="middle" fontSize="11" fill="var(--text-2)">lessons</text>
          <rect x="355" y="220" width="190" height="90" rx="14" fill="var(--surface)" stroke="var(--line-strong)" strokeDasharray="5 4" />
          <text x="371" y="246" fontSize="14" fontWeight="500" fill="var(--text)">Company C</text>
          <text x="371" y="266" fontSize="11.5" fill="var(--text-2)" fontFamily="var(--mono)">C-03</text>
          <text x="371" y="292" fontSize="11.5" fill="var(--text-2)">Not sharing: nothing crosses</text>
          <path d="M450 216 V172" stroke="var(--bad)" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="462" y="200" fontSize="11" fill="var(--bad)">blocked</text>
        </svg>
      </div>
      {/* Phone layout of the same picture. */}
      <div className="card bound-list">
        <div className="bound-list__brain"><b>Shared brain</b><span>Anonymized lessons, codes only. No names, no prospect data.</span></div>
        {[['Company A', 'C-01', true], ['Company B', 'C-02', true], ['Company C', 'C-03', false]].map(([label, code, opt]) => (
          <div className={`bound-list__co ${opt ? '' : 'is-off'}`} key={code}>
            <div className="bound-list__arrow" style={{ color: opt ? 'var(--accent)' : 'var(--bad)' }}>{opt ? '↑ lessons' : '✕ blocked'}</div>
            <b>{label}</b> <span className="mono muted">{code}</span>
            <p>Plans, results, snapshots on the company’s own GitHub</p>
            <span style={{ color: opt ? 'var(--good)' : 'var(--text-2)' }}>{opt ? 'Opted in to sharing' : 'Not sharing: nothing crosses'}</span>
          </div>
        ))}
      </div>
      <div className="grid g3" style={{ marginTop: 16 }}>
        {[
          ['The company owns its data', 'Plans and results live in a private repository on the company’s own GitHub.'],
          ['No prospect-level data', 'Only segment descriptions and aggregate numbers. Email addresses and phone numbers are blocked automatically. Stack stores contact emails only as SHA-256 hashes.'],
          ['Lead lists stay local', 'The lead-list check prints only counts and row numbers, and saves nothing. It also checks the list against do-not-contact lists and flags too many contacts at one company.'],
          ['Outreach rules built in', 'Fake “RE:” subjects, false urgency, impersonation, hidden opt-outs and purchased consumer lists are banned. Every sequence must confirm an opt-out, a physical address and suppression lists.'],
          ['Keys stay in the keychain', 'Loaded only for that company’s session, never written to a file, log or repository.'],
          ['Locked supply chain', 'Every dependency pinned by hash, every GitHub Action pinned by commit. An automated check keeps the code free of any vendor’s name.'],
        ].map(([t, d]) => (
          <div className="card" key={t}>
            <h3>{t}</h3>
            <p className="small muted" style={{ margin: 0 }}>{d}</p>
          </div>
        ))}
      </div>
      </details>
      <p className="small muted" style={{ marginTop: 14 }}>These are engineering controls, not a legal certification.</p>
      <AtCompany id="data" />
    </Section>
  )
}

export function Exit() {
  const [n, setN] = useState(0)
  const [running, setRunning] = useState(false)
  const timer = useRef()
  const run = () => {
    clearInterval(timer.current)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return setN(OFFBOARD_LINES.length)
    setN(0)
    setRunning(true)
    let k = 0
    timer.current = setInterval(() => {
      k++
      setN(k)
      if (k >= OFFBOARD_LINES.length) {
        clearInterval(timer.current)
        setRunning(false)
      }
    }, 420)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return (
    <Section id="exit">
      <Eyebrow part="Quick-release wheel">Demo 4 · Clean exit</Eyebrow>
      <h2>Leaving a company leaves nothing behind.</h2>
      <SoWhat id="exit" />
      <p className="lead">One command withdraws the company’s lessons, deletes its key and its local data, and prints a receipt. Only the company’s name stays, on a blocklist, so it can never be written into shared lessons.</p>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
        <button className="btn btn--ink" onClick={run} disabled={running}>{n ? 'Run it again' : 'Run the offboarding'}</button>
        <SimBadge />
      </div>
      <div className="term" role="log" aria-live="polite" aria-label="Offboarding output">
        {OFFBOARD_LINES.slice(0, n).map((l, i) => (
          <div key={i} className={l.kind}>{l.t || ' '}</div>
        ))}
        {n === 0 && <div style={{ color: '#85817a' }}>$ _</div>}
      </div>
      <AtCompany id="exit" />
    </Section>
  )
}

export function Results() {
  return (
    <Section id="results" style={{ borderTop: '1px solid var(--line)' }}>
      <Eyebrow>Results and quality</Eyebrow>
      <h2>What the numbers say, and where they come from.</h2>
      <p className="lead">GTM Engine numbers are built and validated in simulation. GTM Stack results are measured on a fictional 2,000-account sample with planted problems and an answer key, re-checked on every code change.</p>
      <div className="results-head">
        <p>Duplicates 3.8% now, 1.3% once 54 safe merges are approved. 80 of 80 planted duplicates found, 0 false hits on clean data.</p>
        <span className="scope-label">Fictional 2,000-account sample</span>
      </div>
      <div className="sowhat__labels" style={{ marginBottom: 12 }}><span className="scope-label">GTM Engine · built and validated in simulation</span></div>
      <div className="stats-band">
        {RESULTS_ENGINE.map((r) => (
          <div key={r.v}><div className="k">{r.k}</div><div className="l">{r.v}</div></div>
        ))}
      </div>
      <div className="sowhat__labels" style={{ margin: '24px 0 12px' }}><span className="scope-label">GTM Stack · real test suite</span></div>
      <div className="stats-band">
        {RESULTS_STACK.map((r) => (
          <div key={r.v}><div className="k">{r.k}</div><div className="l">{r.v}</div></div>
        ))}
      </div>
      <details className="note" style={{ marginTop: 28 }}>
        <summary>Live runs, module results and the benchmark<svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
        <h3 style={{ marginTop: 24 }}>Live runs</h3>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>What ran on a real account</th><th>Result</th></tr></thead>
            <tbody>{LIVE_RUNS.map((r) => <tr key={r.what}><td>{r.what}</td><td className="num">{r.result}</td></tr>)}</tbody>
          </table>
        </div>
        <h3 style={{ marginTop: 24 }}>GTM Stack modules</h3>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>Module</th><th>Result (fictional 2,000-account sample)</th></tr></thead>
            <tbody>
              {STACK_MODULES.map((m) => (
                <tr key={m.n}><td>{m.n}. {m.name}</td><td className="num">{m.result}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 style={{ marginTop: 24 }}>Benchmark against Clay-class tools</h3>
        <p className="small muted">December 2026, independent answer keys, never tuned on.</p>
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>Test</th><th>Result</th></tr></thead>
            <tbody>{BENCHMARK.map((b) => <tr key={b.test}><td>{b.test}</td><td className="num">{b.result}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </Section>
  )
}

export function Status() {
  return (
    <Section id="status">
      <Eyebrow>Status</Eyebrow>
      <h2>Exactly what has and hasn’t been proven yet.</h2>
      <p className="honest-line">{HONEST_LINE.split(' · ').map((t) => <span key={t}>{t}</span>)}</p>
      <p className="lead">Both projects are built and tested. Nothing has been sent to real prospects as of 10 December 2026.</p>
      <div className="cols2">
        <div className="card">
          <h3>Proven, in simulation and read-only</h3>
          <ul className="checklist done">{PROVEN.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
        <div className="card">
          <h3>Next</h3>
          <ul className="checklist next">{NEXT.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>
      </div>
      <h3 id="limits" style={{ marginTop: 40, scrollMarginTop: 90 }}>Known limits</h3>
      <ul className="limits">{LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
    </Section>
  )
}

// Recruiter summary: who I am, where I work, what I use, what I want next.
export function Summary() {
  return (
    <Section id="summary">
      <Eyebrow>In 2 minutes</Eyebrow>
      <h2>The short version.</h2>
      <div className="grid g3">
        {SUMMARY.map((s) => (
          <a className="card summary-card" href={s.href} key={s.k}>
            <span className="muted small">{s.k}</span>
            <h3>{s.t}</h3>
            <p className="small muted">{s.d}</p>
            <span className="summary-card__link">{s.link} →</span>
          </a>
        ))}
      </div>
      <div className="btns" style={{ marginTop: 20 }}>
        {CONTACT.email && <a className="btn btn--ink" href={`mailto:${CONTACT.email}`}>Email me</a>}
        {CONTACT.linkedin && <a className="btn btn--line" href={CONTACT.linkedin} rel="me noopener">LinkedIn</a>}
        {CONTACT.github && <a className="btn btn--line" href={CONTACT.github} rel="me noopener">GitHub</a>}
      </div>
    </Section>
  )
}

export function Plan() {
  return (
    <Section id="plan">
      <Eyebrow>For Chainalysis</Eyebrow>
      <h2>My first 90 days on the Demand Gen team.</h2>
      <p className="lead">Promises I can keep in 90 days, with outbound run alongside Sales at the center.</p>
      <div className="grid g3">
        {PLAN.phases.map((p) => (
          <div className="card" key={p.when}>
            <span className="muted small">{p.when}</span>
            <h3 style={{ marginTop: 6 }}>{p.title}</h3>
            <ul className="plan__list">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            {p.checkpoint && <p className="small" style={{ margin: '10px 0 0' }}><b>Checkpoint:</b> {p.checkpoint}</p>}
          </div>
        ))}
      </div>
      <div className="grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Who, and what to lead with</h3>
          <dl className="story">
            {PLAN.icp.map((i) => (
              <div key={i.who}><dt>{i.who}</dt><dd>Lead with {i.lead}.{i.note ? ` ${i.note}` : ''}</dd></div>
            ))}
          </dl>
        </div>
        <div className="card">
          <h3>How I’d measure it</h3>
          <dl className="story">
            {PLAN.rows.map((r) => (
              <div key={r.k}><dt>{r.k}</dt><dd>{r.v}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  )
}

export function Debugging() {
  return (
    <Section id="debugging">
      <Eyebrow>What broke</Eyebrow>
      <h2>A project that missed its goal, and two things that broke.</h2>
      <article className="card postmortem">
        <span className="case__tag">Post-mortem</span>
        <h3>{POSTMORTEM.title}</h3>
        <dl className="story">
          <dt>The goal</dt><dd>{POSTMORTEM.goal}</dd>
          <dt>What happened</dt><dd>{POSTMORTEM.happened}</dd>
          <dt>Why it failed</dt><dd>{POSTMORTEM.why}</dd>
          <dt>What I would do differently</dt><dd>{POSTMORTEM.differently}</dd>
          <dt>What I kept</dt><dd>{POSTMORTEM.kept}</dd>
        </dl>
      </article>
      <div className="grid g2">
        {DEBUG_STORIES.map((s) => (
          <div className="card" key={s.title}>
            <h3 style={{ marginTop: 0 }}>{s.title}</h3>
            <dl className="story">
              <dt>What happened</dt><dd>{s.before}</dd>
              <dt>What I checked</dt><dd>{s.tried}</dd>
              <dt>The fix</dt><dd>{s.fix}</dd>
              <dt>What I do now</dt><dd>{s.lesson}</dd>
            </dl>
          </div>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 16 }}>{CI_LINE}</p>
    </Section>
  )
}

export function Deliverability() {
  return (
    <Section id="deliverability">
      <Eyebrow>Deliverability and CRM</Eyebrow>
      <h2>How I protect the sending reputation and the CRM.</h2>
      <div className="grid g3">
        {DELIVERABILITY.points.map(([t, d]) => (
          <div className="card" key={t}>
            <h3 style={{ marginTop: 0 }}>{t}</h3>
            <p className="small muted" style={{ margin: 0 }}>{d}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Experience() {
  const E = EXPERIENCE
  return (
    <Section id="experience">
      <Eyebrow>At a glance</Eyebrow>
      <h2>Donta Wade. I sell in a growth segment and build the systems behind pipeline.</h2>
      <ul className="xp-list">
        {E.roles.filter((r) => r.resume !== false).map((r) => (
          <li key={r.title}><b><button type="button" className="xp-open" onClick={() => openRole(r.id)}>{r.title}</button></b><span>{r.org}</span><span className="muted">{r.when}</span></li>
        ))}
        {E.education && <li className="xp-list__edu"><span className="muted">{E.education}</span></li>}
      </ul>
      <div className="strongest"><span className="small muted">Strongest</span><ul className="tags">{E.strongest.map((t) => <li key={t}>{t}</li>)}</ul></div>
      <div className="grid g2">
        <details className="card resume-drop">
          <summary>
            <span><h3 style={{ margin: 0 }}>Experience</h3><span className="small muted">My resume, with every role, date and result</span></span>
            <svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </summary>
          <ul className="resume-drop__roles small">
            {E.roles.filter((r) => r.resume !== false).map((r) => (
              <li key={r.title}><b>{r.title}</b> · {r.org}<span className="muted"> · {r.when}</span></li>
            ))}
          </ul>
          <div className="btns">
            <a className="btn btn--ink btn--sm" href={E.resume} target="_blank" rel="noopener">Open resume (PDF)</a>
            <a className="btn btn--line btn--sm" href={E.resume} download="Donta Wade GTME.pdf">Download</a>
          </div>
        </details>
        <details className="card resume-drop">
          <summary>
            <span><h3 style={{ margin: 0 }}>Skills and tools</h3><span className="small muted">My GTM skills, selling stack and build tools</span></span>
            <svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </summary>
          <div className="skills-drop">
            <h3>Core GTM skills</h3>
            <ul className="tags">{E.coreSkills.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3>Tools I sell with every day</h3>
            <ul className="tags">{E.sellingStack.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3>What I build with</h3>
            <ul className="tags">{E.buildStack.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3>Paid accounts I stress-test on</h3>
            <ul className="tags">{E.paidAccounts.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="small muted" style={{ margin: 0 }}>I pay for these myself to test my systems against real tools and real limits.</p>
          </div>
        </details>
      </div>
      <div className="btns" style={{ marginTop: 20 }}>
        {CONTACT.email && <a className="btn btn--ink" href={`mailto:${CONTACT.email}`}>Email me</a>}
        {CONTACT.linkedin && <a className="btn btn--line" href={CONTACT.linkedin} rel="me noopener">LinkedIn</a>}
        {CONTACT.github && <a className="btn btn--line" href={CONTACT.github} rel="me noopener">GitHub</a>}
      </div>
    </Section>
  )
}

// One Experience role in a dialog, opened from the car's logo decals or the Experience list.
export function RoleDialog() {
  const ref = useRef(null)
  const [id, setId] = useState(null)
  const roles = EXPERIENCE.roles
  const i = roles.findIndex((r) => r.id === id)
  const r = roles[i]
  useEffect(() => {
    const open = (e) => {
      if (!roles.some((x) => x.id === e.detail)) return
      setId(e.detail)
      if (!ref.current.open) ref.current.showModal()
    }
    window.addEventListener('open-role', open)
    return () => window.removeEventListener('open-role', open)
  }, [roles])
  const go = (step) => setId(roles[(i + step + roles.length) % roles.length].id)
  const close = () => ref.current.close()
  const cases = r ? CASES.filter((c) => r.cases?.includes(c.id)) : []
  return (
    <dialog
      ref={ref}
      className="role-dialog"
      aria-labelledby="role-dialog-title"
      onClick={(e) => e.target === ref.current && close()}
      onClose={() => setId(null)}
    >
      {r && (
        <div className="role-dialog__body">
          <div className="role-dialog__top">
            <span className="role-dialog__n">Experience · {i + 1} of {roles.length}</span>
            <button type="button" className="role-dialog__close" onClick={close} aria-label="Close">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
          <h2 id="role-dialog-title">{r.title}</h2>
          <p className="role-dialog__meta">{r.org} <span className="muted">· {r.when}</span></p>
          <p className="role-dialog__what">{r.what}</p>
          <ul className="role-dialog__points">{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
          {cases.length > 0 && (
            <div className="role-dialog__cases">
              {cases.map((c) => (
                <a key={c.id} className="role-dialog__case" href={`#case-${c.id}`} onClick={close}>
                  <b>{c.name}</b>
                  <span className="muted">In my portfolio: the problem, the build and the result</span>
                </a>
              ))}
            </div>
          )}
          <div className="role-dialog__nav">
            <button type="button" className="btn btn--line btn--sm" onClick={() => go(-1)} aria-label={`Previous role: ${roles[(i - 1 + roles.length) % roles.length].org}`}>← Previous</button>
            {r.resume !== false && <a className="btn btn--line btn--sm" href={EXPERIENCE.resume} target="_blank" rel="noopener">Resume (PDF)</a>}
            <button type="button" className="btn btn--line btn--sm" onClick={() => go(1)} aria-label={`Next role: ${roles[(i + 1) % roles.length].org}`}>Next →</button>
          </div>
        </div>
      )}
    </dialog>
  )
}

// Portfolio: each project as problem, build, stack, result, and the assumption or fallback behind it.
export function Portfolio() {
  return (
    <Section id="portfolio">
      <Eyebrow>Portfolio</Eyebrow>
      <h2>Five things I built for pipeline: the problem, the build, the stack and the result.</h2>
      <p className="lead">Results from real work are marked Real result. My personal builds say exactly how they were measured.</p>
      <div className="cases">
        {CASES.map((c) => (
          <article className="card case" key={c.id} id={`case-${c.id}`}>
            <div className="case__head">
              <h3>{c.name}</h3>
              <span className={`case__tag ${c.real ? 'is-real' : ''}`}>{c.real ? 'Real result' : c.where.split(' · ')[1]}</span>
            </div>
            <span className="small muted">{c.where.split(' · ')[0]}</span>
            <dl className="story">
              <dt>Problem</dt><dd>{c.problem}</dd>
              <dt>What I built</dt><dd>{c.built}</dd>
              <dt>Result</dt><dd>{c.result}</dd>
              <dt>Assumptions and fallbacks</dt><dd>{c.fallback}</dd>
            </dl>
            <ul className="tags">{c.stack.map((t) => <li key={t}>{t}</li>)}</ul>
            {c.links.length > 0 && (
              <div className="btns">{c.links.map(([l, h]) => <a key={l} className="btn btn--line btn--sm" href={h} rel={h.startsWith('http') ? 'noopener' : undefined}>{l}</a>)}</div>
            )}
          </article>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 16 }}>What went wrong and what I changed: <a href="#debugging">a post-mortem and two fixes</a>. A short <a href="#walkthrough">video walkthrough</a> of three tools.</p>
    </Section>
  )
}

export function Skills() {
  return (
    <Section id="skills">
      <Eyebrow>Skills</Eyebrow>
      <h2>Where my skills come from.</h2>
      <div className="grid g3">
        {SKILLS.map((s) => (
          <div className="card" id={`skills-${s.id}`} key={s.id}>
            <span className="muted small">{s.org} · {s.role}</span>
            <h3 style={{ marginTop: 6 }}>{s.area}</h3>
            <p className="small muted">{s.summary}</p>
            <ul className="tags">{s.points.map((x) => <li key={x}>{x}</li>)}</ul>
            {s.frameworks && (
              <>
                <h3 style={{ fontSize: 15 }}>Frameworks I sell into</h3>
                <ul className="tags">{s.frameworks.map((x) => <li key={x}>{x}</li>)}</ul>
              </>
            )}
          </div>
        ))}
      </div>
    </Section>
  )
}

// Two-line bio from Donta's resume (2026-12-04) and verified site facts.
const BIO = 'I sell security and compliance software to CISOs, CTOs and CIOs as a Growth Security & Compliance Specialist (GTM) at Vanta, where I\u2019ve built $805K+ in pipeline this year, so I know what a good lead looks like from the receiving end. My marketing work runs from building ICP audiences and reporting campaigns by channel at StandardAero, to campaign reports at the International Emmys, to growing a 190K audience with $0 paid spend. On my own time I build the systems that turn demand into pipeline: lead enrichment and routing, A/B testing and guardrails that keep automation on-script, each labeled honestly, with 0 sends to prospects so far.'

export function About() {
  return (
    <Section id="about" style={{ borderTop: '1px solid var(--line)' }}>
      <div className="grid g2" style={{ alignItems: 'end' }}>
        <div>
          <Eyebrow>About</Eyebrow>
          <h2>Donta Wade</h2>
          <p className="about__where">GTM Engineer in sales · Remote (US) · Los Angeles · San Francisco</p>
          <p className="lead" style={{ marginBottom: 0 }}>{BIO}</p>
        </div>
        <div className="btns" style={{ justifyContent: 'flex-start' }}>
          {CONTACT.email && <a className="btn btn--ink" href={`mailto:${CONTACT.email}`}>Email</a>}
          {CONTACT.linkedin && <a className="btn btn--line" href={CONTACT.linkedin} rel="me noopener">LinkedIn</a>}
          {CONTACT.github && <a className="btn btn--line" href={CONTACT.github} rel="me noopener">GitHub</a>}
        </div>
      </div>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <dl>
          {GLOSSARY.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
        <div className="footer__bottom">
          <span>© 2026 Donta Wade</span>
          <span>{CONTACT.email && <>Contact: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> · </>}All demos use simulated data.</span>
        </div>
        <p className="footer__credit">3D car: <a href="https://sketchfab.com/3d-models/new-f1-car-2026-new-car-a5bd945a823e43ea958edb930548bd3b" rel="noopener">NEW F1 CAR 2026 NEW CAR</a> by Abu Saif. Tires: <a href="https://sketchfab.com/3d-models/f1-rims-p-zero-adfea511f2fd4b6dbac91b92c97f0282" rel="noopener">F1 Rims P Zero</a> by st.Angelo. Helmet: <a href="https://sketchfab.com/3d-models/michael-schumacher-2002-helmet-516fd8f9a9e14aa8aeb675c6f2d9bdd4" rel="noopener">F1 helmet model</a> by Flamestroke, repainted. All licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener license">CC BY 4.0</a>. Livery, decals and engine by me.</p>
      </div>
    </footer>
  )
}

export function Compliance() {
  return (
    <Section id="compliance">
      <Eyebrow part="Monocoque">Self-attested compliance</Eyebrow>
      <h2>Which outreach rules the system enforces, and which it doesn’t.</h2>
      <div className="sowhat">
        <p className="sowhat__line">A company can see which outreach rules are enforced by the system and which still need a person.</p>
        <div className="sowhat__labels">
          <span className="scope-label">Self-attested by {ATTESTATION.by}, {ATTESTATION.date}</span>
          <span className="scope-label">Not audited or certified</span>
        </div>
      </div>
      <p className="lead">Each row is a requirement from US, EU, UK or Canadian outreach rules, how the system handles it, and whether that is fully built, partly built or left to the company.</p>
      <details className="fold">
      <summary>See the rule-by-rule table</summary>
      <div className="table-scroll">
        <table className="tbl attest">
          <thead><tr><th>Requirement</th><th>Rules</th><th>How it’s handled</th><th>Status</th></tr></thead>
          <tbody>
            {ATTESTATION.rows.map((r) => (
              <tr key={r.req}>
                <td>{r.req}</td>
                <td className="small muted">{r.laws}</td>
                <td>{r.how}</td>
                <td><span className={`attest__status attest__status--${r.status === 'Built in' ? 'built' : r.status === 'Partly' ? 'part' : 'company'}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </details>
      <p className="small muted" style={{ marginTop: 14 }}>
        This is a self-attestation of engineering controls, not a legal certification, an audit or legal advice. Each company confirms its own legal basis with its own counsel.
      </p>
      <p className="at-company"><b>At a real company:</b> legal and RevOps would see in one table what is enforced by the system and what stays on their checklist.</p>
    </Section>
  )
}

export function Projects() {
  return (
    <Section id="projects" style={{ borderTop: '1px solid var(--line)' }}>
      <Eyebrow>Project 3 · Tools for reps</Eyebrow>
      <h2>Built for the people doing the selling.</h2>
      <p className="lead">Smaller tools I made for reps, separate from the GTM Engine and GTM Stack.</p>
      <div className="projects">
        {PROJECTS.map((p) => (
          <article className="card project" key={p.id} id={`project-${p.id}`}>
            <div className="project__kind">{p.kind}</div>
            <h3>{p.name}</h3>
            <p className="project__so">{p.soWhat}</p>
            <ol className="project__steps">
              {p.steps.map(([t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}
            </ol>
            <div className="project__stats">
              {p.stats.map(([k, v]) => <div key={v}><b>{k}</b><span>{v}</span></div>)}
            </div>
            <div className="sowhat__labels">{p.tags.map((t) => <span className="scope-label" key={t}>{t}</span>)}</div>
          </article>
        ))}
      </div>
    </Section>
  )
}

export function Walkthrough() {
  const ref = useRef(null)
  const m = VIDEO.loom.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/)
  if (!m && !VIDEO.src) return null
  const seek = (s) => {
    const v = ref.current
    if (!v) return
    v.currentTime = s
    v.play().catch(() => {})
  }
  return (
    <Section id="walkthrough">
      <Eyebrow>Walkthrough</Eyebrow>
      <h2>{VIDEO.title}</h2>
      <p className="lead">{VIDEO.note}</p>
      <div className="video">
        {m ? (
          <iframe
            src={`https://www.loom.com/embed/${m[1]}?hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`}
            title={VIDEO.title}
            loading="lazy"
            allow="fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <video ref={ref} controls playsInline preload="none" poster={VIDEO.poster}>
            <source src={VIDEO.src} type="video/mp4" />
            <a href={VIDEO.src}>Open the video</a>
          </video>
        )}
      </div>
      {!m && VIDEO.chapters?.length > 0 && (
        <ol className="chapters">
          {VIDEO.chapters.map((c) => (
            <li key={c.at}>
              <button type="button" className="chapters__time" onClick={() => seek(c.at)} aria-label={`Play from ${c.time}: ${c.name}`}>
                {c.time}
              </button>
              <h3>{c.name}</h3>
              <p>{c.body}</p>
            </li>
          ))}
        </ol>
      )}
      {VIDEO.footnote && <p className="chapters__note">{VIDEO.footnote}</p>}
    </Section>
  )
}
