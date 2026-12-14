import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { EXPERIENCE, HERO_STATS, PARTS as ALL_PARTS, GUARD_LINE, STATUS, TOUR_IDS } from '../data/demo-data.js'

const PARTS = ALL_PARTS.filter((p) => TOUR_IDS.includes(p.id))
import { INTRO_STOPS, STOPS } from '../three/stops.js'
import StillCar from './StillCar.jsx'
import { decalButtons, openRole } from '../lib/roles.js'

// Logos on the near side of the car that open a role (keys match the decals in Car.jsx).
const CAR_LOGOS = [
  ['vanta', 'Vanta', 'vanta'],
  ['twitch', 'Twitch', 'creator'],
  ['emmys', 'International Emmy Awards', 'emmys'],
  ['tiktok', 'TikTok', 'creator'],
  ['standardaero', 'StandardAero', 'standardaero'],
  ['allied', 'Allied Nationwide Security', 'allied'],
]
const roleTitle = (id) => EXPERIENCE.roles.find((r) => r.id === id)?.title

const Scene = lazy(() => import('../three/Scene.jsx'))

// If the 3D scene fails (a blocked decoder, a lost GPU), keep the page up and
// show the still car instead of letting the error blank the whole site.
class SceneGuard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.error('3D scene failed', e) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const SEG_VH = 42 // scroll length per stop

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

export default function Stage() {
  const ref = useRef(null)
  const progressRef = useRef(0)
  const fadeRef = useRef(null)
  const [stop, setStop] = useState(0)
  const [near, setNear] = useState(true)
  const [mode, setMode] = useState('pending') // pending | 3d | still
  const [lowPower, setLowPower] = useState(false)
  const [still, setStill] = useState(false)
  // The car tour is optional: the hero is one screen until the visitor asks for the tour.
  const [tour, setTour] = useState(false)
  const [touch, setTouch] = useState(false)
  const [can3d, setCan3d] = useState(false)
  const pendingStop = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches
    const saveData = navigator.connection && navigator.connection.saveData
    setStill(reduced)
    setTouch(window.matchMedia('(pointer: coarse)').matches)
    setLowPower(small)
    // Phones show the flat car first and download the 3D car (about 2.5 MB) only when the visitor asks for it.
    setMode(hasWebGL() && !saveData && !small ? '3d' : 'still')
    setCan3d(hasWebGL() && !saveData)
  }, [])

  // Stop rendering the 3D scene while it is scrolled out of view.
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current
        if (!el) return
        const r = el.getBoundingClientRect()
        const total = el.offsetHeight - window.innerHeight
        const t = total < 8 ? 0 : Math.min(1, Math.max(0, -r.top / total))
        const p = t * (STOPS.length - 1)
        progressRef.current = p
        const s = Math.round(p)
        setStop(s)
        setNear(Math.abs(p - s) < 0.32)
        if (fadeRef.current) fadeRef.current.style.opacity = String(Math.max(0, Math.min(1, (p - (STOPS.length - 1.6)) / 0.6)))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const partIndex = stop - INTRO_STOPS
  const part = partIndex >= 0 && partIndex < PARTS.length ? PARTS[partIndex] : null
  const active = part && near ? part.id : null

  useEffect(() => {
    window.dispatchEvent(new Event('resize'))
    if (!tour || pendingStop.current == null) return
    const i = pendingStop.current
    pendingStop.current = null
    requestAnimationFrame(() => goToStop(i))
  }, [tour]) // eslint-disable-line
  const startTour = () => {
    if (can3d) setMode('3d')
    pendingStop.current = 1
    setTour(true)
  }

  const goToStop = (i) => {
    const el = ref.current
    const total = el.offsetHeight - window.innerHeight
    const y = el.offsetTop + (i / (STOPS.length - 1)) * total
    window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <section
      ref={ref}
      id="top"
      className="stage"
      style={{ height: tour ? `calc(100svh + ${(STOPS.length - 1) * SEG_VH}svh)` : '100svh' }}
      aria-label="The engine: scroll to move through each part"
    >
      <div className="stage__sticky">
        <div className="stage__canvas" aria-hidden="true">
          {mode === '3d' ? (
            <SceneGuard fallback={<StillCar />}>
              <Suspense fallback={<StillCar />}>
                <Scene progressRef={progressRef} active={active} lowPower={lowPower} still={still} paused={!inView} />
              </Suspense>
            </SceneGuard>
          ) : mode === 'still' ? (
            can3d ? (
              <button type="button" className="still-load" tabIndex={-1} onClick={() => setMode('3d')}>
                <StillCar />
              </button>
            ) : <StillCar />
          ) : null}
        </div>
        <div className="stage__vignette" />

        {mode === 'still' && can3d && (
          <button type="button" className="logo-hint load-3d" style={{ opacity: stop === 0 ? 1 : 0 }} onClick={() => setMode('3d')}>Load the car in 3D</button>
        )}
        {mode === '3d' && (
          <p className="logo-hint" aria-hidden="true" style={{ opacity: stop === 0 ? 1 : 0 }}>{touch ? 'Tap' : 'Click'} a logo on the car to see that role</p>
        )}

        {/* Keyboard and screen-reader way into the logo decals; the scene keeps each one over its logo. */}
        {mode === '3d' && (
          <div className="decal-keys" style={{ visibility: stop === 0 ? 'visible' : 'hidden' }}>
            {CAR_LOGOS.map(([key, name, role]) => (
              <button
                key={key}
                type="button"
                className="decal-key"
                style={{ display: 'none' }}
                ref={(el) => (el ? decalButtons.set(key, el) : decalButtons.delete(key))}
                onClick={() => openRole(role)}
                aria-label={`${name} logo: open my ${roleTitle(role)} role`}
              >
                <span aria-hidden="true">{name}</span>
              </button>
            ))}
          </div>
        )}

        <a className="btn btn--ghost btn--sm stage__skip" href="#summary" style={{ opacity: stop === 0 ? 0 : 1, pointerEvents: stop === 0 ? 'none' : 'auto' }}>Skip the tour ↓</a>

        <div className="scroll-hint" style={{ opacity: stop === 0 ? 1 : 0, pointerEvents: stop === 0 ? 'auto' : 'none' }}>
          {tour ? <span aria-hidden="true">Scroll to open the engine</span> : <button type="button" className="tour-btn" onClick={startTour}>Take the engine tour</button>}
        </div>

        <div className="hero-copy" style={{ opacity: stop === 0 ? 1 : 0, transition: 'opacity .4s', pointerEvents: stop === 0 ? 'auto' : 'none' }}>
          <div>
            <span className="badge">{STATUS.badge}</span>
            <h1>
              <span className="hero-name">Donta Wade · GTM Engineer · Growth Security & Compliance Specialist (GTM) at Vanta</span>
              Systems that turn demand into pipeline.
            </h1>
            {EXPERIENCE.training?.map((t) => (
              <a key={t.name} className="training" href={t.href} target="_blank" rel="noopener" aria-label={t.status}>
                <span className="training__logo"><img src={t.logo} alt="" width="129" height="20" decoding="async" /></span>
                <span className="training__status">{t.status}</span>
              </a>
            ))}
          </div>
          <div className="hero-copy__right">
            <p className="hero-sub">I build the marketing systems behind pipeline: ICP audiences and segmentation, signal-based outbound with Sales, lead enrichment and routing, lead scoring, A/B testing and reporting by channel, in Python, SQL, Clay, HubSpot and Salesforce.</p>
            <p>Growth Security & Compliance Specialist (GTM) at Vanta, selling to CISOs, CTOs and CIOs. Before that, an AE who closed $1.7M.</p>
            <div className="chips">
              {HERO_STATS.map((s) => (
                <span className="chip" key={s.label} title={s.title}>
                  <b>{s.prefix || ''}{s.value.toLocaleString('en-US')}{s.suffix || ''}</b> {s.label}
                </span>
              ))}
            </div>
            <p className="hero-why">{GUARD_LINE}</p>
            <div className="btns">
              <a className="btn btn--light" href="#summary">2-minute summary</a>
              <a className="btn btn--ghost" href="#experience">Experience</a>
              <a className="btn btn--ghost" href="#stack-inbound">Inbound routing demo</a>
              <a className="btn btn--ghost" href="#limits">Known limits</a>
            </div>
          </div>
        </div>

        {/* Intro caption for stop 1 */}
        <div className={`part-card ${stop === 1 && near ? 'is-on' : ''}`} aria-live="polite">
          {stop === 1 && (
            <>
              <span className="part-card__n">00 · The car</span>
              <h3>Two systems I built, one power unit</h3>
              <p>GTM Stack is the data layer around the engine. The GTM Engine is the experiment core inside it. Next, the {PARTS.length} parts that matter most. Every part has its own demo further down the page.</p>
            </>
          )}
        </div>

        {part && (
          <div className={`part-card ${near ? 'is-on' : ''}`} aria-live="polite">
            <span className="part-card__n">{String(partIndex + 1).padStart(2, '0')} / {PARTS.length}</span>
            <h3>{part.name}</h3>
            <span className="part-card__plain">{part.plain}</span>
            <span className="part-card__sys">{part.system}</span>
            <p>{part.job}</p>
            <div className="part-card__fact">{part.fact}</div>
            <a className="btn btn--light btn--sm" href={`#${part.section}`}>Open the demo ↓</a>
          </div>
        )}

        <nav className={`part-rail ${stop >= INTRO_STOPS && stop < STOPS.length - 1 ? 'is-on' : ''}`} aria-label="Engine parts">
          {PARTS.map((p, i) => (
            <button key={p.id} className={partIndex === i ? 'is-active' : ''} onClick={() => goToStop(i + INTRO_STOPS)}>
              <span>{p.name}</span>
              <span />
            </button>
          ))}
        </nav>
        <div ref={fadeRef} className="stage__fade" />
      </div>
    </section>
  )
}
