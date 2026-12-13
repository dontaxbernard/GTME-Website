import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { DecalGeometry, mergeBufferGeometries as mergeGeometries } from 'three-stdlib'
import * as THREE from 'three'
import { decalButtons, openRole } from '../lib/roles.js'

// "NEW F1 CAR 2026 NEW CAR" by Abu Saif, CC BY 4.0 (public/models/CREDITS.md).
// The file is meshopt-compressed; drei's useGLTF decodes it.
export const MODEL_URL = '/models/f1-car.glb'

// Model space: length on -Z (nose at z = -0.48, tail at z = -5.24), axles at
// z = -1.55 and -4.49. This maps it onto the scene's car space (nose on +X,
// ground at y = 0) at the same wheelbase as the coded car.
const S = 1.24
const MODEL_MATRIX = new THREE.Matrix4().compose(
  new THREE.Vector3(3.705, 0.433, 0),
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2),
  new THREE.Vector3(S, S, S),
)

// Bodywork over the engine bay (car space): these triangles lift and fade with
// the engine cover so the tour can open the car up.
const BAY = { x0: -2.0, x1: 0.15, y0: 0.4 }
const inBay = (x, y) => x > BAY.x0 && x < BAY.x1 && y > BAY.y0

// The two wheels facing the visitor (car z > 0) are replaced by the tire model,
// so their tyre, rim and hub triangles are dropped from the car.
const NEAR_WHEEL = /^Body(38[789]|39[123])_/
function farSideOnly(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo
  const pos = g.attributes.position
  const keep = []
  for (let t = 0; t < pos.count / 3; t++) {
    const z = (pos.getZ(t * 3) + pos.getZ(t * 3 + 1) + pos.getZ(t * 3 + 2)) / 3
    if (z < 0) keep.push(t)
  }
  const out = new THREE.BufferGeometry()
  for (const [name, attr] of Object.entries(g.attributes)) {
    const n = attr.itemSize
    const arr = new attr.array.constructor(keep.length * 3 * n)
    keep.forEach((t, i) => { for (let k = 0; k < 3 * n; k++) arr[i * 3 * n + k] = attr.array[t * 3 * n + k] })
    out.setAttribute(name, new THREE.BufferAttribute(arr, n, attr.normalized))
  }
  return out
}

function split(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo
  const pos = g.attributes.position
  const keep = [[], []]
  for (let t = 0; t < pos.count / 3; t++) {
    let x = 0, y = 0
    for (let k = 0; k < 3; k++) { x += pos.getX(t * 3 + k); y += pos.getY(t * 3 + k) }
    keep[inBay(x / 3, y / 3) ? 0 : 1].push(t)
  }
  return keep.map((tris) => {
    if (!tris.length) return null
    const out = new THREE.BufferGeometry()
    for (const [name, attr] of Object.entries(g.attributes)) {
      const n = attr.itemSize
      const arr = new attr.array.constructor(tris.length * 3 * n)
      tris.forEach((t, i) => {
        for (let k = 0; k < 3 * n; k++) arr[i * 3 * n + k] = attr.array[t * 3 * n + k]
      })
      out.setAttribute(name, new THREE.BufferAttribute(arr, n, attr.normalized))
    }
    out.computeBoundingBox()
    out.computeBoundingSphere()
    return out
  })
}

// Bake every mesh into car space once, so decals and the cover split can use
// plain car-space coordinates.
function useBaked(scene) {
  return useMemo(() => {
    scene.updateMatrixWorld(true)
    const shell = []
    const rest = []
    scene.traverse((o) => {
      if (!o.isMesh) return
      let geo = o.geometry.clone()
      // meshopt-quantized attributes: expand to plain floats before baking
      for (const [k, a] of Object.entries(geo.attributes)) {
        if (a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array)) {
          const f = new Float32Array(a.count * a.itemSize)
          for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent ? a.getComponent(i, c) : [a.getX(i), a.getY(i), a.getZ(i), a.getW?.(i)][c]
          geo.setAttribute(k, new THREE.BufferAttribute(f, a.itemSize))
        }
      }
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(MODEL_MATRIX, o.matrixWorld))
      if (NEAR_WHEEL.test(o.name)) geo = farSideOnly(geo)
      const name = o.material.name || ''
      const kind = name.startsWith('Rubber') ? 'tyre' : name.includes('Plain') ? 'carbon' : 'paint'
      if (kind === 'tyre') {
        geo.computeBoundingBox(); geo.computeBoundingSphere()
        rest.push({ geo, kind, name: o.name })
        return
      }
      const [a, b] = split(geo)
      if (a) shell.push({ geo: a, kind, name: o.name })
      if (b) rest.push({ geo: b, kind, name: o.name })
    })
    return { shell, rest }
  }, [scene])
}

const ray = new THREE.Raycaster()
// Projects a decal onto whichever baked mesh a ray from outside the car hits
// first. from: a point outside the car; dir: the way the ray travels.
function project(meshes, d) {
  ray.set(new THREE.Vector3(...d.from), new THREE.Vector3(...d.dir).normalize())
  const hit = ray.intersectObjects(meshes, false)[0]
  if (!hit) return null
  const n = hit.face.normal.clone()
  if (n.dot(ray.ray.direction) > 0) n.negate()
  const o = new THREE.Object3D()
  o.position.copy(hit.point)
  o.lookAt(hit.point.clone().add(n))
  if (d.spin) o.rotateZ(d.spin)
  // Project onto every nearby mesh, not just the one hit, so a logo that spans
  // two body panels isn't cut off at the seam.
  const size = new THREE.Vector3(d.w, d.h, d.depth ?? 0.25)
  const reach = Math.hypot(d.w, d.h, d.depth ?? 0.25) / 2
  const parts = meshes
    .filter((m) => m.geometry.boundingSphere.center.distanceTo(hit.point) < m.geometry.boundingSphere.radius + reach)
    .map((m) => new DecalGeometry(m, hit.point, o.rotation, size))
    .filter((g) => g.attributes.position.count)
  if (!parts.length) return null
  return parts.length === 1 ? parts[0] : mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g))
}

function DecalSet({ meshes, decals, shell }) {
  const built = useMemo(() => {
    if (!meshes.length) return []
    return decals.map((d) => ({ d, geo: project(meshes, d) })).filter((b) => b.geo)
  }, [meshes, decals])
  return built.map(({ d, geo }, i) => d.role
    ? <RoleDecal key={i} d={d} geo={geo} shell={shell} />
    : (
      <mesh key={i} geometry={geo} renderOrder={2} userData={{ shell, noHighlight: true }}>
        <meshStandardMaterial map={d.map} color={d.color ?? '#ffffff'} transparent roughness={0.45} polygonOffset polygonOffsetFactor={-6} depthWrite={false} />
      </mesh>
    ))
}

// A company logo that opens its Experience role: glows on hover, opens on click or
// tap, and keeps its keyboard button (Stage.jsx) over it on screen.
// Only the logo nearest the camera counts, so the far-side copy can't be hit through the car.
const inFront = (e) => {
  const first = e.intersections.find((i) => i.object.isMesh && i.object.visible)
  return !first || e.distance - first.distance < 0.03
}
const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector3())
function RoleDecal({ d, geo, shell }) {
  const ref = useRef()
  const mat = useRef()
  const hover = useRef(false)
  const { camera, size } = useThree()
  const box = useMemo(() => (geo.computeBoundingBox(), geo.boundingBox.clone()), [geo])
  useEffect(() => () => {
    if (hover.current) document.body.style.cursor = ''
  }, [])
  const setHover = (on) => {
    hover.current = on
    document.body.style.cursor = on ? 'pointer' : ''
    decalButtons.get(d.key)?.classList.toggle('is-hover', on)
  }
  useFrame((_, dt) => {
    const m = mat.current
    if (m) m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, hover.current ? 0.55 : 0, 10, dt)
    const el = d.key && decalButtons.get(d.key)
    if (!el || !ref.current) return
    // Screen rectangle of the decal, from its projected bounding box.
    const { min, max } = box
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false
    corners.forEach((v, i) => {
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
      ref.current.localToWorld(v).project(camera)
      if (v.z > 1) behind = true
      const x = (v.x + 1) / 2 * size.width
      const y = (1 - v.y) / 2 * size.height
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    })
    const off = behind || x1 < 0 || y1 < 0 || x0 > size.width || y0 > size.height
    el.style.display = off ? 'none' : ''
    if (off) return
    el.style.transform = `translate(${x0 - 6}px, ${y0 - 6}px)`
    el.style.width = `${x1 - x0 + 12}px`
    el.style.height = `${y1 - y0 + 12}px`
  })
  return (
    <mesh
      ref={ref}
      geometry={geo}
      renderOrder={2}
      userData={{ shell, noHighlight: true }}
      onClick={(e) => { if (inFront(e)) { e.stopPropagation(); openRole(d.role) } }}
      onPointerMove={(e) => { if (inFront(e) !== hover.current) setHover(!hover.current) }}
      onPointerOut={() => hover.current && setHover(false)}
    >
      <meshStandardMaterial ref={mat} map={d.map} color={d.color ?? '#ffffff'} emissive={d.color ?? '#ffffff'} emissiveMap={d.map} emissiveIntensity={0} transparent roughness={0.45} polygonOffset polygonOffsetFactor={-6} depthWrite={false} />
    </mesh>
  )
}

function useMeshes(list, mats, shell) {
  return useMemo(() => list.map(({ geo, kind, name }) => {
    const m = new THREE.Mesh(geo, mats[kind])
    m.name = name
    m.castShadow = true
    m.receiveShadow = true
    m.userData = { shell, noHighlight: true }
    return m
  }), [list, mats, shell])
}

// part: 'rest' renders the chassis, wheels and wings; 'shell' renders the
// engine-bay bodywork (put it inside the cover group).
export default function ModelCar({ part, M, decals }) {
  const { scene } = useGLTF(MODEL_URL)
  const { shell, rest } = useBaked(scene)
  const isShellPart = part === 'shell'
  // Warm near-black paint (the Clay-toned livery base), carbon trim, rubber.
  const mats = useMemo(() => {
    const paint = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, color: '#24221f', roughness: 0.32, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 })
    if (isShellPart) Object.assign(paint, { transparent: true, opacity: 1 })
    const carbon = M.carbonMatte.clone()
    carbon.side = THREE.DoubleSide
    return { paint, carbon, tyre: M.tyre }
  }, [M, isShellPart])
  const meshes = useMeshes(isShellPart ? shell : rest, mats, isShellPart)
  useLayoutEffect(() => meshes.forEach((m) => m.updateMatrixWorld(true)), [meshes])
  return (
    <group>
      {meshes.map((m) => <primitive key={m.uuid} object={m} />)}
      <DecalSet meshes={meshes} decals={decals} shell={isShellPart} />
    </group>
  )
}

// "F1 Rims P Zero" by st.Angelo, CC BY 4.0 (public/models/CREDITS.md).
// Model space: axle on Z, outer face at z = 0.039, centre y = 0.929, 2.046 across.
export const TIRE_URL = '/models/f1-tire.glb'
const TIRE_FACE = new THREE.Vector3(0, 0.929, 0.039)
const TIRE_D = 2.046
const TIRE_W = 0.917
// The near-side wheels in car space: centre x, outer face z and tyre width.
const NEAR_WHEELS = [
  { x: 1.775, face: 0.985, width: 0.343 },
  { x: -1.853, face: 0.985, width: 0.455 },
]
const WHEEL_Y = 0.3545
const WHEEL_D = 0.709

export function NearTires() {
  const { scene } = useGLTF(TIRE_URL)
  const tires = useMemo(() => NEAR_WHEELS.map((w) => {
    const t = scene.clone(true)
    const s = WHEEL_D / TIRE_D
    const sz = w.width / TIRE_W
    t.scale.set(s, s, sz)
    t.position.set(w.x - TIRE_FACE.x * s, WHEEL_Y - TIRE_FACE.y * s, w.face - TIRE_FACE.z * sz)
    t.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
        o.userData = { noHighlight: true }
      }
    })
    return t
  }), [scene])
  return tires.map((t) => <primitive key={t.uuid} object={t} />)
}

// "Michael Schumacher 2002 Helmet" by Flamestroke, CC BY 4.0, repainted in the
// site's tangerine with a dark visor (no team, sponsor or driver marks).
// Model space: visor faces -Z, centre (6.0, 0.18, 0.29), 0.58 wide.
export const HELMET_URL = '/models/f1-helmet.glb'
export const HELMET_POS = [0.02, 0.88, 0]
export function Helmet() {
  const { scene } = useGLTF(HELMET_URL)
  const h = useMemo(() => {
    const inner = scene.clone(true)
    inner.position.set(-6.0, -0.18, -0.29)
    inner.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.userData = { noHighlight: true }
        if (o.material) {
          o.material = o.material.clone()
          o.material.roughness = 0.25
          o.material.envMapIntensity = 1.6
        }
      }
    })
    const g = new THREE.Group()
    g.add(inner)
    const s = 0.26 / 0.58
    g.scale.setScalar(s)
    g.rotation.y = -Math.PI / 2
    g.position.set(...HELMET_POS)
    return g
  }, [scene])
  return <primitive object={h} />
}

useGLTF.preload(MODEL_URL)
useGLTF.preload(HELMET_URL)
useGLTF.preload(TIRE_URL)
