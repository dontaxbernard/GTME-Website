import { Fragment, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Decal, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import ModelCar, { Helmet, NearTires } from './ModelCar.jsx'
import { loft, wing, tyre, carbonTexture, heatTintTexture, noiseTexture, braidTexture } from './geometry.js'

const BLUE = new THREE.Color('#3859f9')

// Decals drawn to canvas: text and simple marks only, no logos of other brands.
function decalTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
// Logos in one warm light tone so they sit in the livery
const LOGO_TONE = '#ddd8cf'
const SANS = 'system-ui, -apple-system, "Segoe UI", Arial, sans-serif'
function useDecals() {
  return useMemo(() => {
    const word = (text, color) => decalTexture(1024, 160, (x, w, h) => {
      x.fillStyle = color
      x.font = `600 104px ${SANS}`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.letterSpacing = '6px'
      x.fillText(text, w / 2, h / 2 + 4)
    })
    const roundel = decalTexture(512, 512, (x) => {
      x.fillStyle = '#eef773'
      x.beginPath()
      x.arc(256, 256, 236, 0, Math.PI * 2)
      x.fill()
      x.fillStyle = '#1b1a18'
      x.font = `700 230px ${SANS}`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText('DB', 256, 270)
    })
    const hv = decalTexture(256, 256, (x) => {
      x.fillStyle = '#eef773'
      x.beginPath()
      x.moveTo(128, 18)
      x.lineTo(240, 228)
      x.lineTo(16, 228)
      x.closePath()
      x.fill()
      x.fillStyle = '#1b1a18'
      x.beginPath()
      ;[[140, 70], [96, 150], [126, 150], [112, 210], [164, 124], [134, 124], [150, 70]].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)))
      x.closePath()
      x.fill()
    })
    return {
      engine: word('GTM ENGINE', '#f4f3f0'),
      stack: word('GTM STACK', '#f4f3f0'),
      noStep: word('NO STEP', '#9f9b93'),
      roundel,
      hv,
      // Companies Donta has worked with, as single-tone marks (files in public/decals)
      logo: Object.fromEntries(['vanta-mono', 'standardaero', 'twitch', 'tiktok', 'amp', 'emmys', 'allied'].map((n) => {
        const t = new THREE.TextureLoader().load(`/decals/${n}.png`)
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        return [n, t]
      })),
    }
  }, [])
}

// The car body is the downloaded model (ModelCar.jsx); the coded engine sits inside it.
const MODEL = true
// Decals for the model, in car space. Each is projected along dir onto the
// first surface it hits from the from point. Vanta stays on the rear wing endplates.
// role: the Experience role the logo opens when clicked or tapped (RoleDialog).
// key names the decal for its keyboard button; only the near side (z > 0) gets one.
const side = (x, y, w, h, map, color, role, key) => [1, -1].map((s) => ({ from: [x, y, s * 3], dir: [0, 0, -s], w, h, map, color, role, key: role && s > 0 ? key : undefined }))
const DECALS = {
  rest: (D) => [
    ...side(-2.42, 0.8, 0.46, 0.122, D.logo['vanta-mono'], '#e6e1d8', 'vanta', 'vanta'),
    ...side(2.2, 0.36, 0.26, 0.08, D.logo.amp, '#e6e1d8'),
    ...side(1.35, 0.5, 0.17, 0.17, D.roundel),
    ...side(0.66, 0.5, 0.32, 0.172, D.logo.emmys, '#e6e1d8', 'emmys', 'emmys'),
    ...side(0.22, 0.56, 0.15, 0.175, D.logo.allied, '#f4f1ea', 'allied', 'allied'),
  ],
  shell: (D) => [
    { from: [-0.95, 0.6, 3], dir: [0, 0, -1], w: 0.62, h: 0.1, map: D.engine },
    { from: [-0.95, 0.6, -3], dir: [0, 0, 1], w: 0.62, h: 0.1, map: D.stack },
    ...side(-0.25, 0.56, 0.5, 0.182, D.logo.standardaero, '#2b8cff', 'standardaero', 'standardaero'),
    ...side(-0.75, 0.8, 0.17, 0.196, D.logo.tiktok, LOGO_TONE, 'creator', 'tiktok'),
    ...side(-1.4, 0.66, 0.17, 0.192, D.logo.twitch, '#9146ff', 'creator', 'twitch'),
  ],
}
// Built once per texture set, so the projected decals aren't rebuilt on every render.
let decalCache = null
const decalsFor = (D) => (decalCache?.D === D ? decalCache : (decalCache = { D, rest: DECALS.rest(D), shell: DECALS.shell(D) }))

// Livery in warm, Clay-like tones: a warm near-black paint with a thin oat
// pinstripe on top and a fruit-gradient stripe along each side. No marks.
function liveryTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const x = c.getContext('2d')
  x.fillStyle = '#211f1c'
  x.fillRect(0, 0, 1024, 512)
  // u runs around the body (0 = left side, 0.25 = top, 0.5 = right side), v runs nose to tail
  const grad = x.createLinearGradient(0, 0, 0, 512)
  ;[['#3859f9', 0], ['#8b5cf6', 0.28], ['#cc089e', 0.5], ['#fa6900', 0.74], ['#eef773', 1]].forEach(([col, t]) => grad.addColorStop(t, col))
  x.fillStyle = grad
  ;[1018, 506].forEach((u) => x.fillRect(u, 0, 6, 512))
  x.fillRect(0, 0, 1, 512)
  x.fillStyle = '#d1cdc7'
  x.fillRect(254, 0, 4, 512)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function useMaterials() {
  return useMemo(() => {
    const carbonMap = carbonTexture()
    const heat = heatTintTexture()
    const grain = noiseTexture(128, 0.6, 11)
    grain.repeat.set(8, 8)
    const fine = noiseTexture(64, 0.35, 3)
    fine.repeat.set(20, 20)
    const braid = braidTexture()
    const livery = liveryTexture()
    return {
      paint: new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: livery, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 }),
      oat: new THREE.MeshPhysicalMaterial({ color: '#d1cdc7', roughness: 0.4, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
      tangerine: new THREE.MeshPhysicalMaterial({ color: '#fa6900', roughness: 0.38, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }),
      carbon: new THREE.MeshPhysicalMaterial({ color: '#6a6a6a', map: carbonMap, bumpMap: carbonMap, bumpScale: 0.35, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 }),
      braided: new THREE.MeshStandardMaterial({ color: '#9a9a9a', map: braid, bumpMap: braid, bumpScale: 0.6, metalness: 0.85, roughness: 0.38 }),
      bolt: new THREE.MeshStandardMaterial({ color: '#b9b9bd', metalness: 1, roughness: 0.25 }),
      anodized: new THREE.MeshStandardMaterial({ color: '#2b2f3a', metalness: 0.8, roughness: 0.3 }),
      carbonMatte: new THREE.MeshStandardMaterial({ color: '#202020', roughness: 0.6, metalness: 0.2, envMapIntensity: 1.2 }),
      shell: new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: livery, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6, transparent: true, opacity: 1, depthWrite: true }),
      shellWire: new THREE.MeshBasicMaterial({ color: '#3859f9', wireframe: true, transparent: true, opacity: 0, depthWrite: false }),
      chrome: new THREE.MeshStandardMaterial({ color: '#e6e6e6', metalness: 1, roughness: 0.14 }),
      steel: new THREE.MeshStandardMaterial({ color: '#9a9a9a', metalness: 1, roughness: 0.32 }),
      header: new THREE.MeshStandardMaterial({ color: '#ffffff', map: heat, metalness: 1, roughness: 0.2, emissive: '#ff5a1f', emissiveIntensity: 0.04 }),
      headerHot: new THREE.MeshStandardMaterial({ color: '#f2ece6', map: heat, metalness: 1, roughness: 0.24, emissive: '#ff4d12', emissiveIntensity: 0.1 }),
      hose: new THREE.MeshPhysicalMaterial({ color: '#0e0e0f', roughness: 0.32, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      wire: new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.55, metalness: 0.2 }),
      castAl: new THREE.MeshStandardMaterial({ color: '#8d8d90', metalness: 0.9, roughness: 0.42, bumpMap: fine, bumpScale: 0.4 }),
      block: new THREE.MeshStandardMaterial({ color: '#46464a', metalness: 0.75, roughness: 0.36 }),
      cream: new THREE.MeshPhysicalMaterial({ color: '#e9e3d6', metalness: 0, roughness: 0.66, sheen: 0.5, sheenRoughness: 0.6, bumpMap: grain, bumpScale: 0.5 }),
      tyre: new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.88, metalness: 0 }),
      rim: new THREE.MeshStandardMaterial({ color: '#1e1e20', metalness: 0.8, roughness: 0.35 }),
      dark: new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: 0.9 }),
      glow: new THREE.MeshStandardMaterial({ color: '#2a0d04', emissive: '#ff6a2a', emissiveIntensity: 1.4, roughness: 0.6 }),
      grille: new THREE.MeshStandardMaterial({ color: '#77736c', metalness: 0.9, roughness: 0.4 }),
      accentTag: new THREE.MeshStandardMaterial({ color: '#8d93a6', metalness: 0.3, roughness: 0.45 }),
      clipRed: new THREE.MeshStandardMaterial({ color: '#a3261b', roughness: 0.5 }),
      clipGold: new THREE.MeshStandardMaterial({ color: '#b8902f', metalness: 0.8, roughness: 0.35 }),
      plank: new THREE.MeshStandardMaterial({ color: '#5b4a36', roughness: 0.85, metalness: 0 }),
      helmet: new THREE.MeshPhysicalMaterial({ color: '#a9a7a2', roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }),
      visor: new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.05, metalness: 0.6, clearcoat: 1 }),
      sidewall: new THREE.MeshStandardMaterial({ color: '#eef773', roughness: 0.7, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }),
      mirror: new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 1, roughness: 0.05 }),
    }
  }, [])
}

// Wraps one engine part. While active its materials glow blue; when another
// part is active it dims slightly so the focus reads.
function Part({ id, active, children }) {
  const ref = useRef()
  const mats = useRef([])
  useLayoutEffect(() => {
    const list = []
    ref.current.traverse((o) => {
      if (o.isMesh && !o.userData.noHighlight) {
        o.material = o.material.clone()
        list.push({ m: o.material, e: o.material.emissive ? o.material.emissive.clone() : null, ei: o.material.emissiveIntensity ?? 0, f: (o.material.metalness ?? 0) > 0.8 ? 0.45 : 1 })
      }
    })
    mats.current = list
  }, [])
  useFrame(({ clock }) => {
    const on = active === id
    const k = on ? 0.2 + 0.1 * Math.sin(clock.elapsedTime * 3) : 0
    mats.current.forEach(({ m, e, ei, f }) => {
      if (!m.emissive) return
      if (on) {
        m.emissive.copy(BLUE)
        m.emissiveIntensity = k * f
      } else {
        m.emissive.copy(e)
        m.emissiveIntensity = ei
      }
    })
  })
  return <group ref={ref} name={id}>{children}</group>
}

function pipe(points, radius, tubular = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return new THREE.TubeGeometry(curve, tubular, radius, 12, false)
}

export default function Car({ active, coverRef, lowPower, still }) {
  const M = useMaterials()
  const D = useDecals()
  // CC0 PBR maps from ambientCG (see public/textures/CREDITS.md), desktop only
  useEffect(() => {
    if (lowPower) return
    const loader = new THREE.TextureLoader()
    const load = (path, repeat, srgb) => {
      const t = loader.load(path)
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      t.repeat.set(...repeat)
      t.anisotropy = 8
      if (srgb) t.colorSpace = THREE.SRGBColorSpace
      return t
    }
    const set = (m, props) => {
      Object.assign(m, props)
      m.needsUpdate = true
    }
    set(M.carbon, {
      map: load('/textures/carbon/color.jpg', [6, 6], true),
      normalMap: load('/textures/carbon/normal.jpg', [6, 6]),
      normalScale: new THREE.Vector2(0.3, 0.3),
      roughnessMap: load('/textures/carbon/roughness.jpg', [6, 6]),
      bumpMap: null,
      color: new THREE.Color('#bdbdbd'),
      roughness: 0.55,
    })
    const brushed = (m) => set(m, {
      normalMap: load('/textures/brushed/normal.jpg', [3, 3]),
      roughnessMap: load('/textures/brushed/roughness.jpg', [3, 3]),
      bumpMap: null,
    })
    brushed(M.castAl)
    brushed(M.steel)
    set(M.tyre, {
      normalMap: load('/textures/rubber/normal.jpg', [14, 1]),
      roughnessMap: load('/textures/rubber/roughness.jpg', [14, 1]),
      normalScale: new THREE.Vector2(0.6, 0.6),
    })
  }, [lowPower, M])
  const spin = useRef([])
  const engineRef = useRef()
  useFrame((_, dt) => {
    if (MODEL && engineRef.current) engineRef.current.visible = (coverRef.current?.position.y ?? 0) > 0.03
    if (still) return
    // a slow roll, gentle enough to read as alive rather than driving
    spin.current.forEach((w) => w && (w.rotation.z -= dt * 0.7))
  })

  const g = useMemo(() => {
    const tub = loft([
      { x: 3.02, w: 0.05, h: 0.08, y: 0.31, n: 2.4 },
      { x: 2.6, w: 0.12, h: 0.16, y: 0.3, n: 2.6 },
      { x: 1.9, w: 0.2, h: 0.24, y: 0.3, n: 2.8 },
      { x: 1.2, w: 0.3, h: 0.36, y: 0.24, n: 3 },
      { x: 0.6, w: 0.38, h: 0.48, y: 0.12, n: 3.6 },
      { x: 0.0, w: 0.4, h: 0.5, y: 0.1, n: 3.6 },
      { x: -0.35, w: 0.38, h: 0.48, y: 0.1, n: 3.6 },
      { x: -0.7, w: 0.36, h: 0.42, y: 0.1, n: 3.6 },
    ])
    const cover = loft([
      { x: -0.02, w: 0.16, h: 0.3, y: 0.62, n: 2.4 },
      { x: -0.3, w: 0.34, h: 0.68, y: 0.3, n: 3 },
      { x: -0.9, w: 0.42, h: 0.66, y: 0.16, n: 3.4 },
      { x: -1.6, w: 0.32, h: 0.52, y: 0.14, n: 3.2 },
      { x: -2.2, w: 0.15, h: 0.36, y: 0.18, n: 2.8 },
      { x: -2.45, w: 0.05, h: 0.18, y: 0.26, n: 2.4 },
    ])
    const pod = (side) =>
      loft([
        { x: 0.56, w: 0.11, h: 0.2, y: 0.21, z: side * 0.5, n: 5 },
        { x: 0.4, w: 0.17, h: 0.26, y: 0.18, z: side * 0.52, n: 4.4 },
        { x: -0.15, w: 0.19, h: 0.28, y: 0.15, z: side * 0.5, n: 3.8 },
        { x: -0.8, w: 0.13, h: 0.21, y: 0.12, z: side * 0.43, n: 3 },
        { x: -1.55, w: 0.05, h: 0.11, y: 0.09, z: side * 0.32, n: 2.6 },
      ])
    const gearbox = loft([
      { x: -1.55, w: 0.16, h: 0.28, y: 0.18, n: 4 },
      { x: -2.0, w: 0.13, h: 0.24, y: 0.2, n: 4 },
      { x: -2.45, w: 0.08, h: 0.16, y: 0.24, n: 3.4 },
    ], { segments: 24, steps: 6 })
    const frontWing = wing(0.3, 0.07, 1.84, 0.05)
    // Upper front flaps stop short of the neutral centre section under the nose
    const frontFlaps = [
      { geo: wing(0.2, 0.07, 0.66, 0.07), x: 2.64, y: 0.125, r: -0.22 },
      { geo: wing(0.16, 0.07, 0.64, 0.08), x: 2.5, y: 0.175, r: -0.42 },
      { geo: wing(0.13, 0.07, 0.6, 0.09), x: 2.4, y: 0.235, r: -0.62 },
    ]
    const rearMain = wing(0.32, 0.09, 1.0, 0.07)
    const rearFlap = wing(0.18, 0.08, 1.0, 0.08)
    const beamA = wing(0.14, 0.09, 0.86, 0.06)
    const beamB = wing(0.11, 0.08, 0.86, 0.07)
    const tyreF = tyre(0.36, 0.34, 0.24)
    const tyreR = tyre(0.37, 0.42, 0.24)
    const halo = pipe([[-0.22, 0.6, 0.33], [-0.02, 0.84, 0.31], [0.28, 0.9, 0.0], [-0.02, 0.84, -0.31], [-0.22, 0.6, -0.33]], 0.028, 64)
    const haloPost = pipe([[0.62, 0.6, 0], [0.48, 0.76, 0], [0.3, 0.9, 0]], 0.03, 16)
    // header pipes: 3 per bank into the turbo
    const headers = []
    ;[1, -1].forEach((side) => {
      ;[-0.82, -1.06, -1.3].forEach((x, i) => {
        headers.push(
          pipe([
            [x, 0.5, side * 0.27],
            [x - 0.04, 0.44, side * 0.36],
            [x - 0.12 - i * 0.04, 0.32, side * 0.34],
            [-1.46, 0.34, side * 0.2],
            [-1.6, 0.42, side * 0.07],
          ], 0.03, 48),
        )
      })
    })
    const intakeTrunk = pipe([[-0.1, 0.86, 0], [-0.36, 0.84, 0], [-0.68, 0.74, 0], [-0.92, 0.66, 0]], 0.085, 48)
    const tail = pipe([[-1.66, 0.44, 0], [-1.98, 0.5, 0], [-2.4, 0.56, 0], [-2.66, 0.58, 0]], 0.042, 48)
    const plate = (pts) => {
      const sh = new THREE.Shape()
      sh.moveTo(pts[0][0], pts[0][1])
      pts.slice(1).forEach(([x, y]) => sh.lineTo(x, y))
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 })
      geo.translate(0, 0, -0.006)
      return geo
    }
    const frontPlate = plate([[-0.46, 0], [0.28, 0], [0.3, 0.05], [0.12, 0.15], [-0.28, 0.3], [-0.44, 0.29], [-0.48, 0.14]])
    const rearPlate = plate([[-0.3, 0], [0.18, 0.02], [0.3, 0.5], [0.22, 0.6], [-0.28, 0.56], [-0.33, 0.2]])
    const nosePylon = plate([[2.7, 0.1], [2.98, 0.1], [2.97, 0.31], [2.72, 0.33]])
    // Swan-neck pylon: hooks over the main plane and grips it from above
    const swan = plate([[-2.12, 0.34], [-2.2, 0.34], [-2.27, 0.62], [-2.34, 0.88], [-2.44, 0.92], [-2.54, 0.9], [-2.54, 0.97], [-2.42, 1.0], [-2.29, 0.94], [-2.2, 0.66]])
    const sharkFin = plate([[-0.55, 0.9], [-0.9, 0.8], [-1.6, 0.64], [-2.2, 0.52], [-2.28, 0.7], [-1.6, 0.77], [-0.9, 0.88], [-0.6, 0.97]])
    const fence = plate([[0, 0], [0.42, 0], [0.4, 0.05], [0.08, 0.1], [-0.02, 0.08]])
    // Floor: narrow at the front, wide under the pods, pinched before the rear wheels
    const floorShape = new THREE.Shape()
    const fl = [[1.3, 0.24], [1.0, 0.42], [0.7, 0.66], [0.4, 0.73], [-1.2, 0.73], [-1.5, 0.6], [-1.72, 0.52], [-2.38, 0.52]]
    floorShape.moveTo(fl[0][0], fl[0][1])
    fl.slice(1).forEach(([x, z]) => floorShape.lineTo(x, z))
    ;[...fl].reverse().forEach(([x, z]) => floorShape.lineTo(x, -z))
    const floor = new THREE.ExtrudeGeometry(floorShape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 2 })
    floor.rotateX(Math.PI / 2)
    floor.translate(0, 0.075, 0)
    // Edge wing along each floor edge
    const edgeWing = wing(0.07, 0.09, 1.5, 0.12)
    edgeWing.rotateY(Math.PI / 2)
    const spoke = new THREE.BoxGeometry(0.018, 0.17, 0.012)
    spoke.translate(0, 0.135, 0)
    // Soft, pillowy fuel cell
    const fuelCell = loft([
      { x: -0.22, w: 0.19, h: 0.36, y: 0.2, n: 4.5 },
      { x: -0.25, w: 0.245, h: 0.45, y: 0.155, n: 6 },
      { x: -0.59, w: 0.245, h: 0.45, y: 0.155, n: 6 },
      { x: -0.62, w: 0.19, h: 0.36, y: 0.2, n: 4.5 },
    ], { segments: 40, steps: 6 })
    // Intake plenum riding in the vee
    const plenum = loft([
      { x: -0.74, w: 0.05, h: 0.06, y: 0.63, n: 2.4 },
      { x: -0.8, w: 0.085, h: 0.11, y: 0.6, n: 3 },
      { x: -1.36, w: 0.085, h: 0.11, y: 0.6, n: 3 },
      { x: -1.42, w: 0.05, h: 0.06, y: 0.625, n: 2.4 },
    ], { segments: 28, steps: 6 })
    // Wiring harness and coolant hoses for density
    const harness = []
    ;[1, -1].forEach((sd) => {
      harness.push(pipe([[-0.62, 0.5, sd * 0.2], [-0.78, 0.62, sd * 0.24], [-1.0, 0.66, sd * 0.25], [-1.25, 0.64, sd * 0.25], [-1.42, 0.55, sd * 0.2]], 0.009, 40))
      harness.push(pipe([[-0.64, 0.46, sd * 0.16], [-0.85, 0.58, sd * 0.19], [-1.1, 0.6, sd * 0.2], [-1.38, 0.5, sd * 0.17]], 0.007, 40))
    })
    const hoses = []
    ;[1, -1].forEach((sd) => {
      hoses.push(pipe([[-0.26, 0.36, sd * 0.42], [-0.5, 0.48, sd * 0.36], [-0.7, 0.44, sd * 0.27], [-0.8, 0.32, sd * 0.2]], 0.022, 32))
      hoses.push(pipe([[-0.3, 0.2, sd * 0.44], [-0.55, 0.16, sd * 0.36], [-0.78, 0.2, sd * 0.22]], 0.018, 24))
    })
    // Exhaust collectors: three primaries merge into one per bank
    const collectors = [1, -1].map((sd) => pipe([[-1.4, 0.34, sd * 0.24], [-1.5, 0.36, sd * 0.17], [-1.58, 0.42, sd * 0.08]], 0.042, 20))
    // Dense plumbing: seeded so every visitor sees the same engine.
    let seed = 20261129
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const lines = []
    const N = lowPower ? 14 : 36
    for (let i = 0; i < N; i++) {
      const sd = i % 2 ? 1 : -1
      const x0 = -0.66 - rnd() * 0.8
      const x1 = Math.max(-1.5, Math.min(-0.66, x0 + (rnd() - 0.5) * 0.7))
      const z0 = sd * (0.16 + rnd() * 0.16)
      const z1 = sd * (0.12 + rnd() * 0.2)
      const y0 = 0.2 + rnd() * 0.36
      const y1 = 0.2 + rnd() * 0.4
      const lift = 0.05 + rnd() * 0.12
      const out = sd * (0.03 + rnd() * 0.06)
      const pts = [
        [x0, y0, z0],
        [x0 + (x1 - x0) * 0.33, Math.max(y0, y1) + lift, z0 + out],
        [x0 + (x1 - x0) * 0.66, Math.max(y0, y1) + lift * 0.7, z1 + out],
        [x1, y1, z1],
      ]
      const kind = i % 5 === 0 ? 'braided' : i % 3 === 0 ? 'hose' : 'wire'
      const r = kind === 'hose' ? 0.012 + rnd() * 0.008 : kind === 'braided' ? 0.009 : 0.004 + rnd() * 0.004
      lines.push({ geo: pipe(pts, r, 40), kind, a: pts[0], b: pts[3], mid: pts[1] })
    }
    return { frontFlaps, beamA, beamB, nosePylon, swan, sharkFin, fence, floor, edgeWing, spoke, lines, fuelCell, plenum, harness, hoses, collectors, frontPlate, rearPlate, tub, cover, podL: pod(1), podR: pod(-1), gearbox, frontWing, rearMain, rearFlap, tyreF, tyreR, halo, haloPost, headers, intakeTrunk, tail }
  }, [lowPower])

  const wheels = [
    { x: 1.78, z: 0.8, r: 0.36, t: g.tyreF },
    { x: 1.78, z: -0.8, r: 0.36, t: g.tyreF },
    { x: -1.86, z: 0.78, r: 0.37, t: g.tyreR },
    { x: -1.86, z: -0.78, r: 0.37, t: g.tyreR },
  ]

  const UP = new THREE.Vector3(0, 1, 0)
  const arm = (from, to, w = 0.026, t = 0.009, mat = M.carbonMatte) => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const len = a.distanceTo(b)
    const dir = b.clone().sub(a).normalize()
    let side = new THREE.Vector3().crossVectors(dir, UP)
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
    side.normalize()
    const nrm = new THREE.Vector3().crossVectors(side, dir).normalize()
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, dir, nrm))
    return (
      <mesh key={`${from}${to}`} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} scale={[w, len, t]} material={mat} castShadow>
        <cylinderGeometry args={[1, 1, 1, 12]} />
      </mesh>
    )
  }
  const corners = [1, -1]

  return (
    <group>
      {!MODEL && (<>
      {/* Monocoque: tub, nose, cockpit, halo */}
      <Part id="tub" active={active}>
        <mesh geometry={g.tub} material={M.paint} castShadow receiveShadow>
          <Decal position={[2.05, 0.55, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.2, 0.2, 0.2]} map={D.roundel} userData={{ noHighlight: true }} />
          {[1, -1].map((s) => (
            <Decal key={s} position={[0.64, 0.4, s * 0.38]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.06, 0.06, 0.2]} map={D.hv} userData={{ noHighlight: true }} />
          ))}
        </mesh>
        <mesh position={[0.18, 0.605, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.62, 1]} material={M.dark} userData={{ noHighlight: true }}>
          <circleGeometry args={[0.34, 40]} />
        </mesh>
        <mesh geometry={g.halo} material={M.oat} castShadow />
        <mesh geometry={g.haloPost} material={M.carbon} castShadow />
        {/* mirrors on stalks */}
        {corners.map((s) => (
          <group key={`m${s}`}>
            {arm([0.66, 0.5, s * 0.28], [0.58, 0.56, s * 0.48], 0.012, 0.006, M.carbon)}
            <RoundedBox args={[0.06, 0.06, 0.14]} radius={0.02} smoothness={3} position={[0.57, 0.575, s * 0.53]} material={M.carbon} castShadow />
            <mesh position={[0.538, 0.575, s * 0.53]} rotation={[0, -Math.PI / 2, 0]} material={M.mirror} userData={{ noHighlight: true }}>
              <planeGeometry args={[0.11, 0.04]} />
            </mesh>
          </group>
        ))}
        {/* headrest and side pads */}
        <RoundedBox args={[0.12, 0.08, 0.42]} radius={0.03} smoothness={3} position={[-0.1, 0.63, 0]} material={M.carbonMatte} />
        {corners.map((s) => (
          <RoundedBox key={`p${s}`} args={[0.26, 0.06, 0.06]} radius={0.025} smoothness={3} position={[0.06, 0.62, s * 0.2]} material={M.carbonMatte} />
        ))}
      </Part>

      {/* Floor and aero underbody (not part of the monocoque highlight) */}
      <group>
        {/* nose pylons into the front wing */}
        {[0.07, -0.07].map((z) => <mesh key={z} geometry={g.nosePylon} position={[0, 0, z]} material={M.carbon} castShadow />)}
        {/* floor, plank, edge wings and fences */}
        <mesh geometry={g.floor} material={M.carbonMatte} receiveShadow castShadow />
        <mesh position={[-0.5, 0.044, 0]} material={M.plank}>
          <boxGeometry args={[2.6, 0.01, 0.3]} />
        </mesh>
        {corners.map((s) => (
          <group key={s}>
            <mesh geometry={g.edgeWing} position={[-0.42, 0.1, s * 0.76]} rotation={[s * 0.25, 0, 0]} material={M.carbon} castShadow />
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} geometry={g.fence} position={[0.62, 0.075, s * (0.3 + k * 0.08)]} rotation={[0, s * (0.08 + k * 0.05), 0]} material={M.carbon} castShadow />
            ))}
          </group>
        ))}
        {/* diffuser ramp, strakes and side walls */}
        <group position={[-2.06, 0.1, 0]} rotation={[0, 0, -0.28]}>
          <mesh material={M.carbonMatte} castShadow>
            <boxGeometry args={[0.62, 0.012, 1.02]} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((z) => (
            <mesh key={z} position={[0, -0.04, z]} material={M.carbon}>
              <boxGeometry args={[0.6, 0.08, 0.008]} />
            </mesh>
          ))}
          {corners.map((s) => (
            <mesh key={s} position={[0, -0.02, s * 0.51]} material={M.carbon}>
              <boxGeometry args={[0.62, 0.12, 0.01]} />
            </mesh>
          ))}
        </group>
      </group>

      </>)}
      {/* Quick-release steering wheel */}
      <Part id="wheel" active={active}>
        <group position={[0.38, 0.66, 0]} rotation={[0, 0, -1.15]}>
          <mesh material={M.carbon}>
            <boxGeometry args={[0.05, 0.12, 0.26]} />
          </mesh>
          <mesh position={[0, 0, 0.15]} material={M.dark}>
            <boxGeometry args={[0.06, 0.1, 0.05]} />
          </mesh>
          <mesh position={[0, 0, -0.15]} material={M.dark}>
            <boxGeometry args={[0.06, 0.1, 0.05]} />
          </mesh>
          <mesh position={[0.03, 0, 0]} material={M.accentTag}>
            <boxGeometry args={[0.01, 0.06, 0.11]} />
          </mesh>
        </group>
      </Part>

      {/* Engine cover and sidepods: fade and lift on scroll */}
      {MODEL && (
        <group ref={coverRef}>
          <Suspense fallback={null}><ModelCar part="shell" M={M} decals={decalsFor(D).shell} /></Suspense>
        </group>
      )}
      {MODEL && <Suspense fallback={null}><ModelCar part="rest" M={M} decals={decalsFor(D).rest} /></Suspense>}
      {MODEL && <Suspense fallback={null}><NearTires /></Suspense>}
      {MODEL && <Suspense fallback={null}><Helmet /></Suspense>}
      {!MODEL && (<>
      {/* Engine cover and sidepods: fade and lift on scroll */}
      <group ref={coverRef}>
        <mesh geometry={g.cover} material={M.shell} castShadow userData={{ shell: true }}>
          <Decal position={[-1.02, 0.62, 0.38]} rotation={[0, 0, 0]} scale={[0.26, 0.26, 0.3]} map={D.roundel} userData={{ shell: true }} />
          <Decal position={[-1.02, 0.62, -0.38]} rotation={[0, Math.PI, 0]} scale={[0.26, 0.26, 0.3]} map={D.roundel} userData={{ shell: true }} />
          {[1, -1].map((s) => (
            <Decal key={s} position={[-0.58, 0.59, s * 0.4]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.44, 0.237, 0.3]} map={D.logo.emmys} material-color={LOGO_TONE} userData={{ shell: true }} />
          ))}
          {[1, -1].map((s) => (
            <Decal key={`tt${s}`} position={[-1.36, 0.6, s * 0.3]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[0.13, 0.15, 0.3]} map={D.logo.tiktok} material-color={LOGO_TONE} userData={{ shell: true }} />
          ))}
        </mesh>
        <mesh geometry={g.cover} material={M.shellWire} userData={{ wire: true }} />
        <mesh geometry={g.podL} material={M.shell} castShadow userData={{ shell: true }}>
          <Decal position={[-0.27, 0.3, 0.66]} rotation={[0, 0, 0]} scale={[0.62, 0.1, 0.25]} map={D.engine} userData={{ shell: true }} />
          <Decal position={[0.3, 0.32, 0.66]} rotation={[0, 0, 0]} scale={[0.42, 0.153, 0.25]} map={D.logo.standardaero} material-color={LOGO_TONE} userData={{ shell: true }} />
        </mesh>
        <mesh geometry={g.podR} material={M.shell} castShadow userData={{ shell: true }}>
          <Decal position={[-0.27, 0.3, -0.66]} rotation={[0, Math.PI, 0]} scale={[0.62, 0.1, 0.25]} map={D.stack} userData={{ shell: true }} />
          <Decal position={[0.3, 0.32, -0.66]} rotation={[0, Math.PI, 0]} scale={[0.42, 0.153, 0.25]} map={D.logo.standardaero} material-color={LOGO_TONE} userData={{ shell: true }} />
        </mesh>
        <mesh geometry={g.podL} material={M.shellWire} userData={{ wire: true }} />
        <mesh geometry={g.podR} material={M.shellWire} userData={{ wire: true }} />
        {/* letterbox inlet mouths */}
        {corners.map((s) => (
          <mesh key={s} position={[0.565, 0.31, s * 0.5]} rotation={[0, Math.PI / 2, 0]} material={M.dark} userData={{ shell: true }}>
            <planeGeometry args={[0.19, 0.15]} />
          </mesh>
        ))}
        <mesh geometry={g.sharkFin} material={M.shell} castShadow userData={{ shell: true }} />
        {corners.map((s) => (
          <mesh key={`tw${s}`} position={[-1.8, 0.68, s * 0.0115]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} userData={{ shell: true }}>
            <planeGeometry args={[0.115, 0.13]} />
            <meshStandardMaterial map={D.logo.twitch} color={LOGO_TONE} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        ))}
        {/* onboard camera above the airbox */}
        <mesh position={[-0.12, 0.955, 0]} material={M.shell} userData={{ shell: true }}>
          <boxGeometry args={[0.1, 0.022, 0.16]} />
        </mesh>
      </group>

      {/* Air intake: airbox inlet and trunk to the plenum */}
      <Part id="intake" active={active}>
        <mesh position={[-0.06, 0.8, 0]} rotation={[0, Math.PI / 2, 0]} material={M.carbon}>
          <torusGeometry args={[0.1, 0.022, 12, 32]} />
        </mesh>
        <mesh position={[-0.07, 0.8, 0]} rotation={[0, Math.PI / 2, 0]} material={M.dark} userData={{ noHighlight: true }}>
          <circleGeometry args={[0.1, 24]} />
        </mesh>
        <mesh geometry={g.intakeTrunk} material={M.carbon} castShadow />
      </Part>

      </>)}
      {/* Engine: hidden under the model's bodywork until the cover lifts */}
      <group ref={engineRef}>
      {/* Fuel system: the cream fuel cell behind the driver */}
      <Part id="fuel" active={active}>
        <mesh geometry={g.fuelCell} material={M.cream} castShadow receiveShadow />
        <mesh position={[-0.42, 0.62, 0.17]} rotation={[0, 0, 0]} material={M.chrome}>
          <cylinderGeometry args={[0.035, 0.035, 0.04, 16]} />
        </mesh>
      </Part>

      {/* ECU and the guard module sit on top of the fuel cell */}
      <Part id="ecu" active={active}>
        <RoundedBox args={[0.24, 0.05, 0.18]} radius={0.012} smoothness={3} position={[-0.42, 0.635, -0.06]} material={M.block} />
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.52 + i * 0.05, 0.668, -0.06]} material={M.steel}>
            <boxGeometry args={[0.012, 0.018, 0.16]} />
          </mesh>
        ))}
      </Part>
      <Part id="rev" active={active}>
        <RoundedBox args={[0.13, 0.06, 0.08]} radius={0.012} smoothness={3} position={[-0.42, 0.64, 0.12]} material={M.block} />
        <mesh position={[-0.42, 0.675, 0.12]} material={M.accentTag}>
          <boxGeometry args={[0.07, 0.01, 0.04]} />
        </mesh>
      </Part>

      {/* Energy recovery: battery under the fuel cell and the motor-generator on the block */}
      <Part id="ers" active={active}>
        <RoundedBox args={[0.6, 0.08, 0.52]} radius={0.02} smoothness={3} position={[-0.55, 0.11, 0]} material={M.block} />
        <mesh position={[-0.98, 0.25, 0.28]} rotation={[0, 0, Math.PI / 2]} material={M.chrome}>
          <cylinderGeometry args={[0.07, 0.07, 0.16, 24]} />
        </mesh>
        <mesh position={[-0.98, 0.25, 0.28]} rotation={[0, 0, Math.PI / 2]} material={M.dark} userData={{ noHighlight: true }}>
          <torusGeometry args={[0.072, 0.008, 6, 24]} />
        </mesh>
      </Part>

      {/* The V6 block itself */}
      <group>
        <RoundedBox args={[0.72, 0.2, 0.34]} radius={0.04} smoothness={4} position={[-1.08, 0.3, 0]} material={M.castAl} castShadow />
        {/* sump and timing cover */}
        <RoundedBox args={[0.6, 0.06, 0.26]} radius={0.025} smoothness={3} position={[-1.08, 0.18, 0]} material={M.block} />
        <RoundedBox args={[0.06, 0.3, 0.3]} radius={0.025} smoothness={3} position={[-0.72, 0.36, 0]} material={M.castAl} />
        {[1, -1].map((s) => (
          <group key={s} position={[-1.08, 0.46, s * 0.13]} rotation={[s * 0.55, 0, 0]}>
            <RoundedBox args={[0.7, 0.28, 0.14]} radius={0.03} smoothness={4} material={M.block} castShadow />
            <RoundedBox args={[0.72, 0.05, 0.16]} radius={0.02} smoothness={3} position={[0, 0.16, 0]} material={M.castAl} />
            {Array.from({ length: 11 }).map((_, i) => (
              <mesh key={i} position={[-0.3 + i * 0.06, 0.188, 0]} material={M.block}>
                <boxGeometry args={[0.01, 0.008, 0.14]} />
              </mesh>
            ))}
            {/* cam ridges, bolt rows and the cam pulley */}
            {[0.04, -0.04].map((z) => (
              <mesh key={z} position={[0, 0.192, z]} rotation={[0, 0, Math.PI / 2]} material={M.castAl}>
                <capsuleGeometry args={[0.022, 0.62, 6, 16]} />
              </mesh>
            ))}
            {[0.074, -0.074].map((z) => Array.from({ length: 8 }).map((_, i) => (
              <mesh key={`${z}${i}`} position={[-0.32 + i * 0.09, 0.19, z]} material={M.bolt}>
                <cylinderGeometry args={[0.008, 0.008, 0.012, 6]} />
              </mesh>
            )))}
            <mesh position={[0.37, 0.07, 0]} rotation={[0, 0, Math.PI / 2]} material={M.anodized}>
              <cylinderGeometry args={[0.06, 0.06, 0.02, 32]} />
            </mesh>
            <mesh position={[0.382, 0.07, 0]} rotation={[0, 0, Math.PI / 2]} material={M.bolt}>
              <cylinderGeometry args={[0.014, 0.014, 0.012, 6]} />
            </mesh>
            {/* Ignition: coil packs on the cam cover */}
            <Part id="ignition" active={active}>
              {[0.22, 0, -0.22].map((x) => (
                <mesh key={x} position={[x, 0.215, 0]} material={M.accentTag}>
                  <cylinderGeometry args={[0.024, 0.024, 0.07, 12]} />
                </mesh>
              ))}
            </Part>
          </group>
        ))}
      </group>

      {/* Intake plenum and runners */}
      <group>
        <mesh geometry={g.plenum} material={M.carbon} castShadow />
        {[-0.88, -1.08, -1.28].map((x) => [1, -1].map((sd) => (
          <mesh key={`${x}${sd}`} position={[x, 0.585, sd * 0.07]} rotation={[sd * 0.5, 0, 0]} material={M.chrome}>
            <cylinderGeometry args={[0.03, 0.022, 0.09, 16, 1, true]} />
          </mesh>
        )))}
      </group>

      {/* Harness, hoses and oil tank */}
      <group>
        {g.harness.map((h, i) => <mesh key={`w${i}`} geometry={h} material={M.wire} />)}
        {g.hoses.map((h, i) => <mesh key={`h${i}`} geometry={h} material={M.hose} castShadow />)}
        <group position={[-0.7, 0.43, -0.3]}>
          <mesh material={M.steel}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 24]} />
          </mesh>
          {[-0.07, 0.07].map((y) => (
            <mesh key={y} position={[0, y, 0]} material={M.chrome}>
              <cylinderGeometry args={[0.053, 0.053, 0.02, 24]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Exhaust port flanges */}
      <group>
        {[1, -1].map((sd) => [-0.82, -1.06, -1.3].map((x) => (
          <group key={`${sd}${x}`} position={[x, 0.5, sd * 0.262]} rotation={[sd * 0.55, 0, 0]}>
            <RoundedBox args={[0.075, 0.07, 0.014]} radius={0.006} smoothness={2} material={M.castAl} />
            {[[-0.026, 0.024], [0.026, 0.024], [-0.026, -0.024], [0.026, -0.024]].map(([bx, by]) => (
              <mesh key={`${bx}${by}`} position={[bx, by, sd * 0.01]} rotation={[Math.PI / 2, 0, 0]} material={M.bolt}>
                <cylinderGeometry args={[0.006, 0.006, 0.01, 6]} />
              </mesh>
            ))}
          </group>
        )))}
      </group>

      {/* Plumbing and wiring, with small brackets at each end */}
      <group>
        {g.lines.map((l, i) => (
          <group key={i}>
            <mesh geometry={l.geo} material={M[l.kind]} castShadow={l.kind !== 'wire'} />
            {l.kind !== 'wire' && [l.a, l.b].map((p, j) => (
              <mesh key={j} position={p} material={M.anodized}>
                <cylinderGeometry args={[0.013, 0.013, 0.016, 12]} />
              </mesh>
            ))}
            {l.kind === 'wire' && i % 4 === 0 && (
              <mesh position={l.mid} material={i % 8 === 0 ? M.clipGold : M.clipRed}>
                <sphereGeometry args={[0.009, 10, 8]} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Headers, polished, with a warm glow */}
      <group>
        {g.headers.map((h, i) => (
          <mesh key={i} geometry={h} material={i % 3 === 1 ? M.headerHot : M.header} castShadow />
        ))}
        {g.collectors.map((h, i) => (
          <mesh key={`c${i}`} geometry={h} material={M.headerHot} castShadow />
        ))}
        <mesh geometry={g.tail} material={M.header} />
        <mesh position={[-2.661, 0.58, 0]} rotation={[0, -Math.PI / 2, 0]} material={M.glow}>
          <circleGeometry args={[0.04, 20]} />
        </mesh>
      </group>

      {/* Turbocharger */}
      <Part id="turbo" active={active}>
        <group position={[-1.64, 0.44, 0]}>
          <mesh rotation={[0, Math.PI / 2, 0]} material={M.chrome}>
            <torusGeometry args={[0.085, 0.045, 16, 40]} />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.steel}>
            <cylinderGeometry args={[0.045, 0.045, 0.12, 20]} />
          </mesh>
          <mesh position={[-0.05, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={M.chrome}>
            <cylinderGeometry args={[0.05, 0.03, 0.08, 20, 1, true]} />
          </mesh>
          <mesh position={[0.16, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={M.headerHot}>
            <torusGeometry args={[0.07, 0.035, 14, 36]} />
          </mesh>
        </group>
      </Part>

      {/* Gearbox */}
      <Part id="gearbox" active={active}>
        <mesh geometry={g.gearbox} material={M.block} castShadow />
        <mesh position={[-1.86, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.steel}>
          <cylinderGeometry args={[0.035, 0.035, 1.45, 12]} />
        </mesh>
      </Part>

      {/* Cooling: radiators inside both sidepods */}
      <Part id="cooling" active={active}>
        {[1, -1].map((s) => (
          <group key={s} position={[-0.18, 0.28, s * 0.5]} rotation={[0, s * 0.35, 0]}>
            <mesh material={M.grille}>
              <boxGeometry args={[0.5, 0.28, 0.035]} />
            </mesh>
            {Array.from({ length: 9 }).map((_, i) => (
              <mesh key={i} position={[-0.22 + i * 0.055, 0, s * 0.02]} material={M.chrome}>
                <boxGeometry args={[0.006, 0.26, 0.01]} />
              </mesh>
            ))}
          </group>
        ))}
      </Part>

      </group>
      {!MODEL && (<>
      {/* Front wing: main plane plus three flaps, endplates and footplates */}
      <group>
        <mesh geometry={g.frontWing} position={[2.82, 0.09, 0]} rotation={[0, 0, 0.03]} material={M.carbon} castShadow />
        {[1, -1].map((s) => (
          <mesh key={s} position={[2.8, 0.118, s * 0.62]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noHighlight: true }}>
            <planeGeometry args={[0.16, 0.025]} />
            <meshStandardMaterial map={D.noStep} transparent roughness={0.6} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        ))}
        {g.frontFlaps.map((f, i) => corners.map((s) => (
          <mesh key={`${i}${s}`} geometry={f.geo} position={[f.x, f.y, s * 0.58]} rotation={[0, 0, f.r]} material={M.carbon} castShadow />
        )))}
        {corners.map((s) => (
          <group key={s}>
            <mesh geometry={g.frontPlate} position={[2.72, 0.05, s * 0.92]} material={M.carbon} castShadow />
            <mesh position={[2.55, 0.2, s * 0.9325]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} userData={{ noHighlight: true }}>
              <planeGeometry args={[0.3, 0.092]} />
              <meshStandardMaterial map={D.logo.amp} color="#e6e1d8" transparent roughness={0.5} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[2.62, 0.05, s * 0.88]} material={M.tangerine}>
              <boxGeometry args={[0.5, 0.008, 0.08]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Rear wing: main plane, DRS flap, beam wing, swan-neck pylons */}
      <group>
        <mesh geometry={g.rearMain} position={[-2.47, 0.86, 0]} rotation={[0, 0, -0.1]} material={M.carbon} castShadow />
        <mesh geometry={g.rearFlap} position={[-2.66, 0.97, 0]} rotation={[0, 0, -0.5]} material={M.carbon} castShadow />
        <mesh geometry={g.beamA} position={[-2.44, 0.4, 0]} rotation={[0, 0, -0.12]} material={M.carbon} castShadow />
        <mesh geometry={g.beamB} position={[-2.58, 0.46, 0]} rotation={[0, 0, -0.38]} material={M.carbon} castShadow />
        {[0.05, -0.05].map((z) => <mesh key={z} geometry={g.swan} position={[0, 0, z]} material={M.carbon} castShadow />)}
        {/* DRS actuator pod */}
        <RoundedBox args={[0.1, 0.05, 0.05]} radius={0.015} smoothness={2} position={[-2.56, 0.94, 0]} material={M.carbon} />
        {corners.map((s) => (
          <group key={s}>
            <mesh geometry={g.rearPlate} position={[-2.52, 0.48, s * 0.51]} material={M.carbon} castShadow />
            <mesh position={[-2.53, 0.74, s * 0.524]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} userData={{ noHighlight: true }}>
              <planeGeometry args={[0.46, 0.122]} />
              <meshStandardMaterial map={D.logo['vanta-mono']} color="#e6e1d8" transparent roughness={0.5} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            {/* tangerine leading edge on the rear endplate */}
            <mesh position={[-2.3, 0.78, s * 0.51]} rotation={[0, 0, 1.15]} material={M.tangerine}>
              <boxGeometry args={[0.5, 0.014, 0.016]} />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[-2.36 - k * 0.04, 0.88 + k * 0.03, s * 0.518]} rotation={[0, 0, 0.9]} material={M.dark} userData={{ noHighlight: true }}>
                <boxGeometry args={[0.1, 0.008, 0.002]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* crash structure and rain light */}
        <RoundedBox args={[0.38, 0.1, 0.12]} radius={0.03} smoothness={3} position={[-2.6, 0.3, 0]} material={M.carbon} castShadow />
        <mesh position={[-2.792, 0.3, 0]} rotation={[0, -Math.PI / 2, 0]} material={M.glow}>
          <planeGeometry args={[0.07, 0.05]} />
        </mesh>
      </group>

      {/* Suspension: faired wishbones, push rods, track rods and uprights */}
      <group>
        {corners.map((s) => (
          <group key={s}>
            {arm([1.45, 0.45, s * 0.2], [1.78, 0.46, s * 0.6])}
            {arm([1.05, 0.47, s * 0.24], [1.78, 0.46, s * 0.6])}
            {arm([1.5, 0.25, s * 0.2], [1.78, 0.22, s * 0.62])}
            {arm([1.0, 0.23, s * 0.27], [1.78, 0.22, s * 0.62])}
            {arm([1.74, 0.24, s * 0.58], [1.38, 0.56, s * 0.17], 0.016, 0.009)}
            {arm([1.62, 0.32, s * 0.24], [1.7, 0.32, s * 0.6], 0.014, 0.008)}
            <RoundedBox args={[0.07, 0.28, 0.04]} radius={0.015} smoothness={2} position={[1.78, 0.34, s * 0.6]} material={M.anodized} />
            {arm([-1.62, 0.44, s * 0.13], [-1.86, 0.46, s * 0.6])}
            {arm([-2.06, 0.44, s * 0.1], [-1.86, 0.46, s * 0.6])}
            {arm([-1.6, 0.22, s * 0.15], [-1.86, 0.2, s * 0.62])}
            {arm([-2.1, 0.24, s * 0.1], [-1.86, 0.2, s * 0.62])}
            {arm([-1.82, 0.44, s * 0.58], [-1.94, 0.22, s * 0.15], 0.016, 0.009)}
            {arm([-2.1, 0.32, s * 0.1], [-1.98, 0.32, s * 0.6], 0.014, 0.008)}
            <RoundedBox args={[0.08, 0.3, 0.04]} radius={0.015} smoothness={2} position={[-1.86, 0.33, s * 0.6]} material={M.anodized} />
          </group>
        ))}
      </group>

      {/* Wheels: spoked rims, brake ducts, sidewall band */}
      {wheels.map((w, i) => {
        const s = Math.sign(w.z)
        return (
          <group key={i} position={[w.x, w.r, w.z]} ref={(el) => (spin.current[i] = el)}>
            <mesh geometry={w.t} material={M.tyre} castShadow receiveShadow />
            <mesh position={[0, 0, s * 0.162]} material={M.sidewall}>
              <ringGeometry args={[0.292, 0.302, 64]} />
            </mesh>
            <mesh position={[0, 0, s * 0.162]} rotation={[0, Math.PI, 0]} material={M.sidewall}>
              <ringGeometry args={[0.292, 0.302, 64]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={M.rim}>
              <cylinderGeometry args={[0.24, 0.24, 0.3, 48, 1, true]} />
            </mesh>
            {/* brake drum / duct behind the spokes */}
            <mesh position={[0, 0, -s * 0.02]} rotation={[Math.PI / 2, 0, 0]} material={M.carbonMatte}>
              <cylinderGeometry args={[0.2, 0.2, 0.2, 40]} />
            </mesh>
            <mesh position={[0, 0, s * 0.135]} material={M.chrome}>
              <torusGeometry args={[0.232, 0.008, 8, 64]} />
            </mesh>
            {Array.from({ length: 10 }).map((_, k) => (
              <mesh key={k} geometry={g.spoke} position={[0, 0, s * 0.12]} rotation={[0, 0, (k / 10) * Math.PI * 2]} material={M.rim} />
            ))}
            <mesh position={[0, 0, s * 0.125]} rotation={[Math.PI / 2, 0, 0]} material={M.rim}>
              <cylinderGeometry args={[0.06, 0.06, 0.03, 24]} />
            </mesh>
            {!lowPower && (
              <mesh position={[0, 0, s * 0.15]} rotation={[Math.PI / 2, 0, 0]} material={M.chrome}>
                <cylinderGeometry args={[0.035, 0.035, 0.03, 6]} />
              </mesh>
            )}
          </group>
        )
      })}
      </>)}
    </group>
  )
}
