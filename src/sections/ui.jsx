import { BUSINESS, PARTS } from '../data/demo-data.js'

// Plain-English meaning for each car part name, so the metaphor never costs comprehension.
const PLAIN = Object.fromEntries(PARTS.map((p) => [p.name, p.plain]))
PLAIN.ERS = PLAIN['Energy recovery']
PLAIN.Turbocharger = PLAIN.Turbocharger || PARTS.find((p) => p.id === 'turbo')?.plain

export function Section({ id, children, className = '', style }) {
  return (
    <section id={id} className={`section ${className}`} style={style}>
      <div className="wrap">{children}</div>
    </section>
  )
}

export function Eyebrow({ part, children }) {
  return (
    <div className="eyebrow">
      {part && <span className="eyebrow__part">{part}</span>}
      {part && PLAIN[part] && <span className="eyebrow__plain">= {PLAIN[part]}</span>}
      <span>{children}</span>
    </div>
  )
}

export function SimBadge({ label = 'Simulated data' }) {
  return <span className="sim-badge">{label}</span>
}

export const signedPct = (x, d = 0) => `${x >= 0 ? '+' : '−'}${Math.abs(x * 100).toFixed(d)}%`

// The business layer: sits directly under a demo heading, with the honesty
// labels in the same block so both stay in one viewport.
export function SoWhat({ id }) {
  const b = BUSINESS[id]
  if (!b) return null
  return (
    <div className="sowhat">
      <p className="sowhat__line">{b.soWhat}</p>
      <div className="sowhat__labels"><SimBadge /><span className="scope-label">{b.scope}</span></div>
    </div>
  )
}
export function AtCompany({ id }) {
  const b = BUSINESS[id]
  if (!b) return null
  return <p className="at-company"><b>At a real company:</b> {b.atCompany}</p>
}
