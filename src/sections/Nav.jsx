import { useEffect, useState } from 'react'

import { CONTACT } from '../data/demo-data.js'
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
      <a className="nav__mark" href="#top"><span className="nav__dot" aria-hidden="true" />Donta Bernard</a>
      <nav className="nav__links" aria-label="Sections">
        <a href="#lifecycle">Engine</a>
        <a href="#stack">Stack</a>
        <a href="#results">Results</a>
        <a href="#status">Status</a>
        <a href="#projects">Projects</a>
        <a href="#about">About</a>
      </nav>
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
