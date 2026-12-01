import { useEffect } from 'react'
import Nav from './sections/Nav.jsx'
import Stage from './sections/Stage.jsx'
import { Guard, Learning, Lifecycle, Problem, Simulator } from './sections/Engine.jsx'
import { Accounts, Copilot, DataQuality, Inbound, Reliability, Signals, StackIntro } from './sections/Stack.jsx'
import { About, Boundaries, Debugging, Deliverability, Experience, Summary, Compliance, Exit, Footer, Projects, Results, Skills, Status, Walkthrough } from './sections/Rest.jsx'

export default function App() {
  useEffect(() => {
    const els = document.querySelectorAll('.section .wrap > *')
    els.forEach((e) => e.classList.add('reveal'))
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add('is-in'), io.unobserve(en.target))),
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
  return (
    <>
      <a href="#summary" className="sr-only">Skip the engine tour</a>
      <Nav />
      <Stage />
      <main className="content">
        <Summary />
        <Experience />
        <Skills />
        <Walkthrough />
        <Debugging />
        <Problem />
        <Lifecycle />
        <Simulator />
        <Guard />
        <Learning />
        <StackIntro />
        <DataQuality />
        <Signals />
        <Reliability />
        <Copilot />
        <Inbound />
        <Accounts />
        <Boundaries />
        <Compliance />
        <Exit />
        <Deliverability />
        <Results />
        <Status />
        <Projects />
        <About />
      </main>
      <Footer />
    </>
  )
}
