import { useEffect, useRef, useState } from 'react'

import { CONTACT, PROJECTS, SKILLS } from '../data/demo-data.js'

const MAIN_PROJECTS = [
  { href: '#engine', name: 'GTM Engine', note: 'Outbound run as experiments' },
  { href: '#stack', name: 'GTM Stack', note: 'The data layer around it' },
]
const OTHER_PROJECTS = PROJECTS.map((p) => ({ href: `#project-${p.id}`, name: p.name, note: p.kind }))
const SECTIONS = [
  ['#summary', 'Summary'],
  ['#portfolio', 'Portfolio'],
  ['#walkthrough', 'Walkthrough'],
  ['#results', 'Results'],
  ['#about', 'About'],
]

const RESUME = '/donta-wade-resume.pdf'
function ResumeList() {
  return (
    <>
      <a className="menu__item" href={RESUME} target="_blank" rel="noopener"><b>Open my resume</b><span>PDF, one page</span></a>
      <a className="menu__item" href={RESUME} download="Donta Wade GTME.pdf"><b>Download</b><span>Donta Wade GTME.pdf</span></a>
      <a className="menu__all" href="#experience">Experience on this page</a>
    </>
  )
}

function SkillList() {
  return (
    <>
      {SKILLS.map((s) => (
        <a key={s.id} className="menu__item" href={`#skills-${s.id}`}>
          <b>{s.area}</b>
          <span>{s.org} · {s.role}</span>
          {s.frameworks && <span className="menu__chips">{s.frameworks.join(' · ')}</span>}
        </a>
      ))}
      <a className="menu__all" href="#skills">See all skills</a>
    </>
  )
}

// A small disclosure menu: click or Enter opens it, Escape or a click outside closes it.
function Menu({ label, className = '', children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div className={`menu ${className} ${open ? 'is-open' : ''}`} ref={ref}>
      <button type="button" className="menu__btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>
        {label}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {open && (
        <div className="menu__panel" onClick={(e) => { if (e.target.closest('a')) setOpen(false) }}>
          {children}
        </div>
      )}
    </div>
  )
}

function ProjectList() {
  return (
    <>
      <div className="menu__group">Main show</div>
      {MAIN_PROJECTS.map((p) => (
        <a key={p.href} className="menu__item" href={p.href}><b>{p.name}</b><span>{p.note}</span></a>
      ))}
      <div className="menu__group">Other projects</div>
      {OTHER_PROJECTS.map((p) => (
        <a key={p.href} className="menu__item" href={p.href}><b>{p.name}</b><span>{p.note}</span></a>
      ))}
      <a className="menu__all" href="#projects">See all projects</a>
    </>
  )
}
export default function Nav() {
  const [tone, setTone] = useState('top')
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || null)
  useEffect(() => {
    const onScroll = () => {
      const stage = document.getElementById('top')
      const end = stage ? stage.offsetTop + stage.offsetHeight - 64 : 0
      const y = window.scrollY
      setTone(y < 40 ? 'top' : y < end ? 'dark' : 'light')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const isDark = theme ? theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  const toggle = () => {
    const next = isDark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch {}
    setTheme(next)
  }
  return (
    <header className={`nav ${tone === 'dark' ? 'is-dark' : tone === 'light' ? 'is-light' : ''}`}>
      <a className="nav__mark" href="#top"><span className="nav__dot" aria-hidden="true">
          {/* "engine" duotone icon from Phosphor Icons (phosphoricons.com), MIT License, Copyright (c) 2023 Phosphor Icons. Picked by Donta 2026-12-11. */}
          <svg viewBox="0 0 256 256" fill="currentColor"><path d="M248,120v48a8,8,0,0,1-8,8H224l-37.66,37.66a8,8,0,0,1-5.65,2.34H103.31a8,8,0,0,1-5.65-2.34L58.34,174.34A8,8,0,0,1,56,168.69V80a8,8,0,0,1,8-8H180.69a8,8,0,0,1,5.65,2.34L224,112h16A8,8,0,0,1,248,120Z" opacity="0.2" /><path d="M240,104H227.31L192,68.69A15.86,15.86,0,0,0,180.69,64H140V40h24a8,8,0,0,0,0-16H100a8,8,0,0,0,0,16h24V64H64A16,16,0,0,0,48,80v52H24V108a8,8,0,0,0-16,0v64a8,8,0,0,0,16,0V148H48v20.69A15.86,15.86,0,0,0,52.69,180L92,219.31A15.86,15.86,0,0,0,103.31,224h77.38A15.86,15.86,0,0,0,192,219.31L227.31,184H240a16,16,0,0,0,16-16V120A16,16,0,0,0,240,104Zm0,64H224a8,8,0,0,0-5.66,2.34L180.69,208H103.31L64,168.69V80H180.69l37.65,37.66A8,8,0,0,0,224,120h16Z" /></svg>
        </span>Donta Wade</a>
      <nav className="nav__links" aria-label="Sections">
        <Menu label="Projects"><ProjectList /></Menu>
        <Menu label="Skills" className="menu--skills"><SkillList /></Menu>
        <Menu label="Experience"><ResumeList /></Menu>
        {SECTIONS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
      </nav>
      <Menu label="Menu" className="menu--mobile">
        <ProjectList />
        <div className="menu__group">Skills</div>
        <SkillList />
        <div className="menu__group">Experience</div>
        <ResumeList />
        <div className="menu__group">On this page</div>
        {SECTIONS.map(([h, t]) => <a key={h} className="menu__item menu__item--plain" href={h}><b>{t}</b></a>)}
      </Menu>
      <div className="nav__right">
        <button className="theme-toggle" onClick={toggle} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {isDark ? <circle cx="12" cy="12" r="5" /> : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
          </svg>
        </button>
        <a className="nav__cta" href={CONTACT.email ? `mailto:${CONTACT.email}` : '#about'}>Get in touch</a>
      </div>
    </header>
  )
}
