import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { loft, wing, tyre, carbonTexture, heatTintTexture, noiseTexture, braidTexture } from './geometry.js'

const BLUE = new THREE.Color('#3859f9')

function useMaterials() {
  return useMemo(() => {
    const carbonMap = carbonTexture()
    const heat = heatTintTexture()
    const grain = noiseTexture(128, 0.6, 11)
    grain.repeat.set(8, 8)
    const fine = noiseTexture(64, 0.35, 3)
    fine.repeat.set(20, 20)
    const braid = braidTexture()
    return {
      carbon: new THREE.MeshPhysicalMaterial({ color: '#6a6a6a', map: carbonMap, bumpMap: carbonMap, bumpScale: 0.35, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 }),
      braided: new THREE.MeshStandardMaterial({ color: '#9a9a9a', map: braid, bumpMap: braid, bumpScale: 0.6, metalness: 0.85, roughness: 0.38 }),
      bolt: new THREE.MeshStandardMaterial({ color: '#b9b9bd', metalness: 1, roughness: 0.25 }),
      anodized: new THREE.MeshStandardMaterial({ color: '#2b2f3a', metalness: 0.8, roughness: 0.3 }),
      carbonMatte: new THREE.MeshStandardMaterial({ color: '#202020', roughness: 0.6, metalness: 0.2, envMapIntensity: 1.2 }),
      shell: new THREE.MeshPhysicalMaterial({ color: '#6a6a6a', map: carbonMap, roughness: 0.28, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6, transparent: true, opacity: 1, depthWrite: true }),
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

export default function Car({ active, coverRef, lowPower }) {
  const M = useMaterials()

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
        { x: 0.55, w: 0.12, h: 0.28, y: 0.12, z: side * 0.5, n: 4 },
        { x: 0.35, w: 0.18, h: 0.34, y: 0.1, z: side * 0.52, n: 4 },
        { x: -0.25, w: 0.2, h: 0.34, y: 0.08, z: side * 0.5, n: 3.6 },
        { x: -0.9, w: 0.14, h: 0.24, y: 0.07, z: side * 0.44, n: 3 },
        { x: -1.55, w: 0.06, h: 0.12, y: 0.07, z: side * 0.34, n: 2.6 },
      ])
    const gearbox = loft([
      { x: -1.55, w: 0.16, h: 0.28, y: 0.18, n: 4 },
      { x: -2.0, w: 0.13, h: 0.24, y: 0.2, n: 4 },
      { x: -2.45, w: 0.08, h: 0.16, y: 0.24, n: 3.4 },
    ], { segments: 24, steps: 6 })
    const frontWing = wing(0.32, 0.06, 1.86, 0.05)
    const frontFlap = wing(0.18, 0.06, 1.7, 0.08)
    const rearMain = wing(0.34, 0.08, 1.0, 0.06)
    const rearFlap = wing(0.2, 0.07, 1.0, 0.08)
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
    const frontPlate = plate([[-0.26, 0], [0.24, 0], [0.26, 0.06], [0.1, 0.2], [-0.2, 0.22], [-0.27, 0.12]])
    const rearPlate = plate([[-0.3, 0], [0.18, 0.02], [0.3, 0.5], [0.22, 0.56], [-0.26, 0.5], [-0.32, 0.2]])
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
    return { lines, fuelCell, plenum, harness, hoses, collectors, frontPlate, rearPlate, tub, cover, podL: pod(1), podR: pod(-1), gearbox, frontWing, frontFlap, rearMain, rearFlap, tyreF, tyreR, halo, haloPost, headers, intakeTrunk, tail }
  }, [lowPower])

  const wheels = [
    { x: 1.78, z: 0.8, r: 0.36, t: g.tyreF },
    { x: 1.78, z: -0.8, r: 0.36, t: g.tyreF },
    { x: -1.86, z: 0.78, r: 0.37, t: g.tyreR },
    { x: -1.86, z: -0.78, r: 0.37, t: g.tyreR },
  ]

  const arm = (from, to, r = 0.012) => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const len = a.distanceTo(b)
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    return (
      <mesh position={mid} quaternion={q} material={M.carbonMatte} castShadow>
        <cylinderGeometry args={[r, r, len, 8]} />
      </mesh>
    )
  }

  return (
    <group>
      {/* Monocoque: tub, nose, cockpit, halo */}
      <Part id="tub" active={active}>
        <mesh geometry={g.tub} material={M.carbon} castShadow receiveShadow />
        <mesh position={[0.18, 0.605, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.62, 1]} material={M.dark} userData={{ noHighlight: true }}>
          <circleGeometry args={[0.34, 40]} />
        </mesh>
        <mesh geometry={g.halo} material={M.carbon} castShadow />
        <mesh geometry={g.haloPost} material={M.carbon} castShadow />
        {/* floor */}
        <mesh position={[-0.55, 0.06, 0]} material={M.carbonMatte} receiveShadow castShadow>
          <boxGeometry args={[3.5, 0.025, 1.42]} />
        </mesh>
      </Part>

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
      <group ref={coverRef}>
        <mesh geometry={g.cover} material={M.shell} castShadow userData={{ shell: true }} />
        <mesh geometry={g.cover} material={M.shellWire} userData={{ wire: true }} />
        <mesh geometry={g.podL} material={M.shell} castShadow userData={{ shell: true }} />
        <mesh geometry={g.podR} material={M.shell} castShadow userData={{ shell: true }} />
        <mesh geometry={g.podL} material={M.shellWire} userData={{ wire: true }} />
        <mesh geometry={g.podR} material={M.shellWire} userData={{ wire: true }} />
        {/* inlet mouths */}
        <mesh position={[0.56, 0.27, 0.5]} rotation={[0, Math.PI / 2, 0]} scale={[0.9, 1.1, 1]} material={M.dark} userData={{ shell: true }}>
          <circleGeometry args={[0.13, 24]} />
        </mesh>
        <mesh position={[0.56, 0.27, -0.5]} rotation={[0, Math.PI / 2, 0]} scale={[0.9, 1.1, 1]} material={M.dark} userData={{ shell: true }}>
          <circleGeometry args={[0.13, 24]} />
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

      {/* Wings */}
      <group>
        <mesh geometry={g.frontWing} position={[2.82, 0.1, 0]} material={M.carbon} castShadow />
        <mesh geometry={g.frontFlap} position={[2.62, 0.17, 0]} rotation={[0, 0, -0.18]} material={M.carbon} castShadow />
        {[0.93, -0.93].map((z) => (
          <mesh key={z} geometry={g.frontPlate} position={[2.75, 0.05, z]} material={M.carbon} castShadow />
        ))}
        <mesh geometry={g.rearMain} position={[-2.56, 0.86, 0]} rotation={[0, 0, -0.08]} material={M.carbon} castShadow />
        <mesh geometry={g.rearFlap} position={[-2.38, 0.97, 0]} rotation={[0, 0, -0.32]} material={M.carbon} castShadow />
        {[0.51, -0.51].map((z) => (
          <mesh key={z} geometry={g.rearPlate} position={[-2.52, 0.5, z]} material={M.carbon} castShadow />
        ))}
        <mesh position={[-2.46, 0.6, 0]} material={M.carbon}>
          <boxGeometry args={[0.16, 0.42, 0.02]} />
        </mesh>
        {/* rear light */}
        <mesh position={[-2.79, 0.62, 0]} rotation={[0, -Math.PI / 2, 0]} material={M.glow}>
          <planeGeometry args={[0.05, 0.14]} />
        </mesh>
      </group>

      {/* Suspension */}
      <group>
        {arm([1.2, 0.42, 0.18], [1.78, 0.4, 0.74])}
        {arm([1.2, 0.3, 0.18], [1.78, 0.26, 0.74])}
        {arm([1.2, 0.42, -0.18], [1.78, 0.4, -0.74])}
        {arm([1.2, 0.3, -0.18], [1.78, 0.26, -0.74])}
        {arm([-1.6, 0.4, 0.14], [-1.86, 0.42, 0.7])}
        {arm([-1.6, 0.26, 0.14], [-1.86, 0.25, 0.7])}
        {arm([-1.6, 0.4, -0.14], [-1.86, 0.42, -0.7])}
        {arm([-1.6, 0.26, -0.14], [-1.86, 0.25, -0.7])}
      </group>

      {/* Wheels */}
      {wheels.map((w, i) => (
        <group key={i} position={[w.x, w.r, w.z]}>
          <mesh geometry={w.t} material={M.tyre} castShadow receiveShadow />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={M.rim}>
            <cylinderGeometry args={[0.24, 0.24, w.z > 0 ? 0.3 : 0.3, 40, 1, true]} />
          </mesh>
          <mesh position={[0, 0, Math.sign(w.z) * 0.14]} rotation={[Math.PI / 2, 0, 0]} material={M.rim}>
            <cylinderGeometry args={[0.235, 0.235, 0.02, 40]} />
          </mesh>
          {!lowPower && (
            <mesh position={[0, 0, Math.sign(w.z) * 0.16]} rotation={[Math.PI / 2, 0, 0]} material={M.chrome}>
              <cylinderGeometry args={[0.05, 0.05, 0.03, 6]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}
