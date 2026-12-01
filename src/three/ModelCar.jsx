import { useLayoutEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { DecalGeometry, mergeBufferGeometries as mergeGeometries } from 'three-stdlib'
import * as THREE from 'three'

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
  return built.map(({ d, geo }, i) => (
    <mesh key={i} geometry={geo} renderOrder={2} userData={{ shell, noHighlight: true }}>
      <meshStandardMaterial map={d.map} color={d.color ?? '#ffffff'} transparent roughness={0.45} polygonOffset polygonOffsetFactor={-6} depthWrite={false} />
    </mesh>
  ))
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

useGLTF.preload(MODEL_URL)
