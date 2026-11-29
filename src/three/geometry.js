import * as THREE from 'three'

// Loft a body through rounded-rectangle cross sections placed along x.
// Each station: { x, w (half-width), h (height), y (bottom), z (center), n (squareness) }
export function loft(stations, opts = {}) {
  const seg = opts.segments ?? 40
  const pts = []
  const ring = (s) => {
    const out = []
    const n = s.n ?? 3.2
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2
      const c = Math.cos(a)
      const si = Math.sin(a)
      // superellipse
      const zz = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * s.w
      const yy = Math.sign(si) * Math.pow(Math.abs(si), 2 / n) * (s.h / 2)
      out.push(new THREE.Vector3(s.x, s.y + s.h / 2 + yy, (s.z ?? 0) + zz))
    }
    return out
  }
  // Smooth the stations with a Catmull-Rom over each field.
  const sm = []
  const steps = opts.steps ?? 10
  const fields = ['x', 'w', 'h', 'y', 'z', 'n']
  const curves = {}
  fields.forEach((f) => {
    curves[f] = new THREE.CatmullRomCurve3(
      stations.map((s, i) => new THREE.Vector3(i, s[f] ?? (f === 'n' ? 3.2 : 0), 0)),
      false,
      'centripetal',
    )
  })
  const total = (stations.length - 1) * steps
  for (let i = 0; i <= total; i++) {
    const t = i / total
    const s = {}
    fields.forEach((f) => (s[f] = curves[f].getPoint(t).y))
    sm.push(s)
  }
  sm.forEach((s) => pts.push(ring(s)))

  const positions = []
  const uvs = []
  const index = []
  pts.forEach((r, i) => {
    r.forEach((p, j) => {
      positions.push(p.x, p.y, p.z)
      uvs.push(j / seg, i / (pts.length - 1))
    })
  })
  for (let i = 0; i < pts.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * seg + j
      const b = i * seg + ((j + 1) % seg)
      const c = (i + 1) * seg + j
      const d = (i + 1) * seg + ((j + 1) % seg)
      index.push(a, b, c, b, d, c)
    }
  }
  // caps: their own ring copies with a flat uv, so liveries don't smear across them
  const cap = (s, ring, v, flip) => {
    const c = positions.length / 3
    positions.push(s.x, s.y + s.h / 2, s.z ?? 0)
    uvs.push(0.75, v)
    ring.forEach((p) => {
      positions.push(p.x, p.y, p.z)
      uvs.push(0.75, v)
    })
    for (let j = 0; j < seg; j++) {
      const a = c + 1 + j
      const b = c + 1 + ((j + 1) % seg)
      if (flip) index.push(c, a, b)
      else index.push(c, b, a)
    }
  }
  cap(sm[0], pts[0], 0, false)
  cap(sm[sm.length - 1], pts[pts.length - 1], 1, true)

  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// An airfoil-ish wing element, extruded along z.
export function wing(chord, thick, span, camber = 0.04) {
  const s = new THREE.Shape()
  const N = 24
  const top = []
  const bot = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const x = chord * (1 - t)
    const th = 5 * thick * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1015 * t ** 4)
    const cam = camber * chord * Math.sin(Math.PI * t)
    top.push([x - chord / 2, cam + th * chord])
    bot.push([x - chord / 2, cam - th * chord])
  }
  s.moveTo(top[0][0], top[0][1])
  top.forEach(([x, y]) => s.lineTo(x, y))
  bot.reverse().forEach(([x, y]) => s.lineTo(x, y))
  const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, steps: 1 })
  g.translate(0, 0, -span / 2)
  g.computeVertexNormals()
  return g
}

// Tyre profile, lathed around the axle.
export function tyre(radius, width, rimRadius) {
  const pts = []
  const r = radius
  const hw = width / 2
  const shoulder = 0.06
  pts.push(new THREE.Vector2(rimRadius, -hw * 0.92))
  pts.push(new THREE.Vector2(r - shoulder, -hw))
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2)
    pts.push(new THREE.Vector2(r - shoulder + Math.cos(a) * shoulder, -hw + shoulder + Math.sin(a) * shoulder))
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    pts.push(new THREE.Vector2(r - shoulder + Math.cos(a) * shoulder, hw - shoulder + Math.sin(a) * shoulder))
  }
  pts.push(new THREE.Vector2(r - shoulder, hw))
  pts.push(new THREE.Vector2(rimRadius, hw * 0.92))
  const g = new THREE.LatheGeometry(pts, 64)
  g.rotateX(Math.PI / 2)
  return g
}

// A procedural carbon twill for color and roughness.
export function carbonTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const phase = (x + y) % 4 < 2
      const g = ctx.createLinearGradient(x * 8, y * 8, x * 8 + (phase ? 8 : 0), y * 8 + (phase ? 0 : 8))
      g.addColorStop(0, phase ? '#262626' : '#141414')
      g.addColorStop(1, phase ? '#141414' : '#2a2a2a')
      ctx.fillStyle = g
      ctx.fillRect(x * 8, y * 8, 8, 8)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(40, 40)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Heat tint along an exhaust pipe: bright metal at the port, straw and gold,
// then blue and violet where it ran hottest, fading back to steel.
export function heatTintTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 4
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 256, 0)
  g.addColorStop(0, '#d6d3cd')
  g.addColorStop(0.14, '#e3cf9f')
  g.addColorStop(0.3, '#c49255')
  g.addColorStop(0.46, '#8a5a8e')
  g.addColorStop(0.6, '#4b5b9e')
  g.addColorStop(0.78, '#8f97a8')
  g.addColorStop(1, '#cfccc6')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 4)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// Seeded value noise, used as a bump map for fabric, castings and braid.
export function noiseTexture(size = 128, scale = 1, seed = 7) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (rnd() - 0.5) * 255 * scale
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// Diagonal braid for stainless lines.
export function braidTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#7a7a7a'
  ctx.fillRect(0, 0, 32, 32)
  ctx.strokeStyle = '#d8d8d8'
  ctx.lineWidth = 2
  for (let i = -32; i < 64; i += 6) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 32, 32); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(i + 32, 0); ctx.lineTo(i, 32); ctx.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(60, 2)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
