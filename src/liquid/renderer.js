// Liquid glass under real page cards. Adapted from the vgpu Liquid Layout
// example (MIT, Vercel; see LICENSE-vgpu.txt). The example's own cards, its
// Motion frameloop, autoplay script and settings panel are left out: here the
// cards are the site's own links, laid out by CSS, and this module only reads
// where they are each frame and pours glass under them.
//
// Safe to dispose at any point, including before `ready` settles: every await
// checks `disposed` and releases what it made.

import { clock, frame, init, surface } from 'vgpu'

import { clamp, createDynamics } from './liquid-dynamics.ts'
import { createPipeline, DEFAULT_PALETTE } from './liquid-pipeline.ts'

const MAX_DPR = 2
const LIGHT_HEIGHT = 380
const DROP = 22
const DROP_LINGER = 2.5
const TAP_LINGER = 0.9

function bestEffort(cleanup) {
  try {
    cleanup()
  } catch {
    // Teardown keeps going when one step throws.
  }
}

// '#f7f7f4' or 'rgb(247, 247, 244)' -> linear [r, g, b]
export function cssColorToLinear(value) {
  let rgb = null
  const v = (value || '').trim()
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1]
    rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  } else {
    const m = v.match(/rgba?\(([^)]+)\)/i)
    if (m) rgb = m[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number)
  }
  if (!rgb || rgb.some((n) => !Number.isFinite(n))) return null
  return rgb.map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
}

/** The canvas palette from the page's own CSS variables, so both themes match. */
export function readPalette(root = document.documentElement) {
  const css = getComputedStyle(root)
  const base = cssColorToLinear(css.getPropertyValue('--bg'))
  const surfaceColor = cssColorToLinear(css.getPropertyValue('--surface'))
  const line = cssColorToLinear(css.getPropertyValue('--line-strong')) || cssColorToLinear(css.getPropertyValue('--line'))
  if (!base || !surfaceColor || !line) return DEFAULT_PALETTE
  const dark = base[0] + base[1] + base[2] < 1
  return {
    base,
    ink: [...line, dark ? 0.22 : 0.3],
    // What the glass adds on top of the page so its middle reads as the card surface.
    fill: surfaceColor.map((c, i) => Math.max(0, c - base[i] * 0.98)),
    edge: [...line, dark ? 0.55 : 0.75],
  }
}

/**
 * @param {{ canvas: HTMLCanvasElement, container: HTMLElement, cards: () => Iterable<Element> }} options
 */
export function createRenderer({ canvas, container, cards }) {
  let disposed = false
  let gpu
  let output
  let pipeline
  let dynamics
  let raf = 0
  let last = 0
  let time = 0
  let visible = false
  let origin = { left: 0, top: 0, width: 0, height: 0 }
  let pointer = null
  let pointerIdle = Infinity
  // A liquid droplet that trails the mouse (or a tapped finger) and fuses with
  // the cards it touches: the part of the effect that reads as liquid.
  const drop = { x: 0, y: 0, placed: false, until: 0 }
  const light = { x: 0, y: 0, placed: false }
  const cleanups = []

  const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let reducedMotion = motionQuery?.matches ?? false

  const sample = () => {
    const samples = []
    let i = 0
    for (const el of cards()) {
      const rect = el.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) continue
      samples.push({
        id: el.dataset.liquid || String(i),
        layer: 'grid',
        cx: rect.left - origin.left + rect.width / 2,
        cy: rect.top - origin.top + rect.height / 2,
        hw: rect.width / 2,
        hh: rect.height / 2,
        rotation: 0,
        offsetX: 0,
        offsetY: 0,
        scale: el.matches(':hover, :focus-visible') ? 1.025 : 1,
        hue: i % 2 ? 1 : 0,
        present: true,
        hovered: el.matches(':hover, :focus-visible'),
        lifted: false,
      })
      i++
    }
    if (pointer && time < drop.until) {
      samples.push({
        id: 'drop', layer: 'grid', cx: drop.x, cy: drop.y, hw: DROP, hh: DROP, rotation: 0,
        offsetX: 0, offsetY: 0, scale: 1, hue: 0, present: true, hovered: false, lifted: false,
      })
    }
    return samples
  }

  const updateLight = (dt) => {
    pointerIdle += dt
    const { width, height } = origin
    const orbit = time * (reducedMotion ? 0.08 : 0.22)
    let tx = width * (0.5 + 0.34 * Math.cos(orbit))
    let ty = height * (0.24 + 0.12 * Math.sin(orbit * 1.7))
    if (pointer && pointerIdle < 4) {
      tx = pointer.x
      ty = pointer.y
    }
    if (!light.placed) {
      light.x = tx
      light.y = ty
      light.placed = true
    }
    const follow = 1 - Math.exp(-dt / (pointer ? 0.09 : 0.6))
    light.x += (tx - light.x) * follow
    light.y += (ty - light.y) * follow
  }

  const render = (dt) => {
    clock(gpu).advance(dt)
    time += dt
    const rect = canvas.getBoundingClientRect()
    const resized = rect.width !== origin.width || rect.height !== origin.height
    origin = { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
    if (origin.width < 1 || origin.height < 1) return
    updateLight(dt)
    if (pointer) {
      if (!drop.placed) {
        drop.x = pointer.x
        drop.y = pointer.y
        drop.placed = true
      }
      const follow = 1 - Math.exp(-dt / (reducedMotion ? 0.02 : 0.11))
      drop.x += (pointer.x - drop.x) * follow
      drop.y += (pointer.y - drop.y) * follow
    }
    const liquid = dynamics.update(sample(), dt, [origin.width, origin.height], resized)
    pipeline.update({ liquid, light: [light.x, light.y, LIGHT_HEIGHT], dim: 0 })
    const target = output
    const chain = pipeline
    frame(gpu, (current) => chain.encode(current, target))
  }

  const loop = (now) => {
    raf = 0
    if (disposed || !visible) return
    const dt = last ? clamp(now - last, 0, 50) / 1000 : 1 / 60
    last = now
    try {
      render(dt)
    } catch (error) {
      // A frame that throws would throw every frame: stop and let the plain cards show.
      dispose()
      onFail?.(error)
      return
    }
    raf = requestAnimationFrame(loop)
  }

  const start = () => {
    if (!raf && !disposed && visible && pipeline) {
      last = 0
      raf = requestAnimationFrame(loop)
    }
  }

  let onFail = null

  const dispose = () => {
    if (disposed) return
    disposed = true
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    for (const cleanup of cleanups) bestEffort(cleanup)
    bestEffort(() => gpu?.dispose())
  }

  const listen = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts)
    cleanups.push(() => target.removeEventListener(type, fn, opts))
  }

  const initialize = async () => {
    if (disposed) return
    const nextGpu = await init()
    if (disposed) {
      nextGpu.dispose()
      return
    }
    gpu = nextGpu
    output = surface(gpu, canvas, { dpr: [1, MAX_DPR] })
    dynamics = createDynamics({ smoothness: 1, reducedMotion })
    pipeline = createPipeline(gpu, output.size, output.dpr)
    pipeline.setPalette(readPalette())
    await pipeline.prewarm(output)
    if (disposed) return

    const chain = pipeline
    output.onResize(({ width, height, dpr }) => chain.resize([width, height], dpr))

    // Theme: follow the site's toggle and the system setting.
    const repaint = () => pipeline?.setPalette(readPalette())
    const themeWatch = new MutationObserver(repaint)
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    cleanups.push(() => themeWatch.disconnect())
    const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (darkQuery) listen(darkQuery, 'change', repaint)
    if (motionQuery) {
      listen(motionQuery, 'change', () => {
        reducedMotion = motionQuery.matches
        dynamics?.setOptions({ reducedMotion })
      })
    }

    // Light follows a mouse; touch leaves it drifting.
    listen(container, 'pointermove', (event) => {
      if (event.pointerType === 'touch') return
      pointer = { x: event.clientX - origin.left, y: event.clientY - origin.top }
      pointerIdle = 0
      drop.until = time + DROP_LINGER
    })
    listen(container, 'pointerdown', (event) => {
      pointer = { x: event.clientX - origin.left, y: event.clientY - origin.top }
      pointerIdle = 0
      if (event.pointerType === 'touch') {
        drop.placed = false
        drop.until = time + TAP_LINGER
      } else {
        drop.until = time + DROP_LINGER
      }
    })
    listen(container, 'pointerleave', (event) => {
      if (event.pointerType === 'touch') return
      pointer = null
      drop.placed = false
    })

    // Only draw while the cards are on screen.
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        start()
      },
      { rootMargin: '120px 0px' },
    )
    seen.observe(container)
    cleanups.push(() => seen.disconnect())
  }

  const ready = initialize().catch((error) => {
    const wasDisposed = disposed
    dispose()
    if (!wasDisposed) throw error
  })

  return {
    ready,
    dispose,
    set onFail(fn) {
      onFail = fn
    },
  }
}
