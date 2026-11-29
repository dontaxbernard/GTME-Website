import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { WebGLPathTracer } from 'three-gpu-pathtracer'

// When the camera has rested on a part for a moment, fade in a path-traced
// still over the live render. Any scroll drops straight back to the live view.
export default function PathStill({ progressRef, from = 2.5, maxSamples = 96, rest = 1.6 }) {
  const { gl, scene, camera } = useThree()
  const pt = useMemo(() => {
    const p = new WebGLPathTracer(gl)
    p.tiles.set(2, 2)
    p.bounces = 4
    p.minSamples = 4
    p.fadeDuration = 700
    p.renderDelay = 0
    p.rasterizeScene = false
    p.dynamicLowRes = false
    p.filteredGlossyFactor = 0.5
    return p
  }, [gl])
  const st = useRef({ last: -1, since: 0, tracing: false, built: false, hidden: [] })
  useEffect(() => () => pt.dispose(), [pt])
  // Skip software renderers outright; they can't trace a frame in useful time.
  const soft = useMemo(() => {
    const ctx = gl.getContext()
    const ext = ctx.getExtension('WEBGL_debug_renderer_info')
    const name = ext ? String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    return /swiftshader|llvmpipe|software/i.test(name)
  }, [gl])

  useFrame((_, dt) => {
    const s = st.current
    if (soft || s.off) return
    const p = progressRef.current
    const moving = Math.abs(p - s.last) > 1e-4
    s.last = p
    if (moving || p < from) {
      s.since = 0
      if (s.tracing) {
        s.tracing = false
        s.hidden.forEach((o) => (o.visible = true))
        s.hidden = []
        pt.reset()
        pt.pausePathTracing = false
      }
      return
    }
    s.since += dt
    if (!s.tracing && s.since > rest) {
      // Shader-only effects (airflow) can't be path traced; hide them for the still.
      scene.traverse((o) => {
        if (o.visible && o.material && o.material.isShaderMaterial) {
          o.visible = false
          s.hidden.push(o)
        }
      })
      try {
        if (!s.built) {
          // Building the BVH is the expensive step, so do it once and reuse it.
          pt.setScene(scene, camera)
          s.built = true
        } else {
          pt.updateCamera()
          pt.updateMaterials()
        }
        pt.reset()
        s.tracing = true
        s.started = performance.now()
      } catch (e) {
        s.hidden.forEach((o) => (o.visible = true))
        s.hidden = []
        s.since = -1e9 // give up on this device
      }
    }
    if (s.tracing) {
      // If the GPU can't produce samples within a few seconds, give up for this visit.
      if (pt.samples < 1 && performance.now() - s.started > 6000) {
        s.tracing = false
        s.off = true
        s.hidden.forEach((o) => (o.visible = true))
        s.hidden = []
        return
      }
      pt.pausePathTracing = pt.samples >= maxSamples
      pt.renderSample()
    }
  }, 2)
  return null
}
