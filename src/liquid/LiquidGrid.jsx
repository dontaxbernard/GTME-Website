// A grid of cards with liquid glass drawn under them. The cards stay ordinary
// links with their normal look until the glass is ready; browsers without
// WebGPU, or where setup fails, simply keep the plain cards. The GPU code is
// loaded only when the browser can use it.

import { useEffect, useRef, useState } from 'react'

export function LiquidGrid({ className = '', children }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const [on, setOn] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = rootRef.current
    if (!canvas || !container || typeof navigator === 'undefined' || !('gpu' in navigator)) return

    let disposed = false
    let renderer
    const fail = (err) => {
      if (disposed) return
      console.warn('Liquid glass is off:', err)
      setOn(false)
      setFailed(true)
    }

    import('./renderer.js')
      .then(({ createRenderer }) => {
        if (disposed) return
        renderer = createRenderer({
          canvas,
          container,
          cards: () => container.querySelectorAll('[data-liquid]'),
        })
        renderer.onFail = fail
        return Promise.resolve(renderer.ready).then(() => {
          if (!disposed) setOn(true)
        })
      })
      .catch(fail)

    return () => {
      disposed = true
      renderer?.dispose()
    }
  }, [])

  return (
    <div ref={rootRef} className={`liquid${on ? ' is-on' : ''}`}>
      {!failed && <canvas ref={canvasRef} className="liquid__canvas" aria-hidden="true" />}
      <div className={className}>{children}</div>
    </div>
  )
}
