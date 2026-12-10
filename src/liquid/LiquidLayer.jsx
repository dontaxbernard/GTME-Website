// Liquid glass under every text box (.card) in the page's main content. One
// canvas, kept over the visible part of <main>, draws only the boxes on
// screen. Boxes keep their normal look until the glass is ready; browsers
// without WebGPU, or where setup fails, keep the plain boxes. The GPU code is
// loaded only when the browser can use it.

import { useEffect, useRef, useState } from 'react'

// Top-level boxes only: a box nested inside another keeps its own fill.
const isTopCard = (el) => !el.parentElement?.closest('.card')

export function LiquidLayer() {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const main = canvas?.parentElement
    if (!canvas || !main || typeof navigator === 'undefined' || !('gpu' in navigator)) return

    let disposed = false
    let renderer
    const root = document.documentElement
    const fail = (err) => {
      if (disposed) return
      console.warn('Liquid glass is off:', err)
      root.classList.remove('liquid-on')
      setFailed(true)
    }

    // Keep the canvas over the viewport, but never past <main>'s edges, so it
    // can't cover the car stage above or the footer below.
    const place = () => {
      const box = main.getBoundingClientRect()
      const vh = window.innerHeight
      const top = Math.max(0, Math.min(-box.top, box.height - vh))
      canvas.style.transform = `translate3d(0, ${Math.round(top)}px, 0)`
    }
    place()

    import('./renderer.js')
      .then(({ createRenderer }) => {
        if (disposed) return
        renderer = createRenderer({
          canvas,
          container: main,
          cards: () => Array.from(main.querySelectorAll('.card')).filter(isTopCard),
          place,
        })
        renderer.onFail = fail
        return Promise.resolve(renderer.ready).then(() => {
          if (!disposed) root.classList.add('liquid-on')
        })
      })
      .catch(fail)

    return () => {
      disposed = true
      root.classList.remove('liquid-on')
      renderer?.dispose()
    }
  }, [])

  if (failed) return null
  return <canvas ref={canvasRef} className="liquid-layer" aria-hidden="true" />
}
