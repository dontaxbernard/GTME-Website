import { useEffect } from 'react'
import Nav from './sections/Nav.jsx'
import Stage from './sections/Stage.jsx'
import { LiquidLayer } from './liquid/LiquidLayer.jsx'
import { EngineIntro, Guard, Simulator } from './sections/Engine.jsx'
import { StackIntro } from './sections/Stack.jsx'
import { Plan, RoleDialog, Portfolio, About, Debugging, Experience, Summary, Footer, Projects, Results, Skills, Status, Walkthrough } from './sections/Rest.jsx'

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
        <LiquidLayer />
        <Summary />
        <Plan />
        <Experience />
        <Portfolio />
        <Skills />
        <Walkthrough />
        <EngineIntro />
        <Simulator />
        <Guard />
        <StackIntro />
        <Projects />
        <Debugging />
        <Results />
        <Status />
        <About />
      </main>
      <Footer />
      <RoleDialog />
    </>
  )
}
