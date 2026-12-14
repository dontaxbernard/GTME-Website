import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, SoftShadows, useEnvironment } from '@react-three/drei'
import { Bloom, DepthOfField, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import Car from './Car.jsx'
import { INTRO_STOPS, STOPS } from './stops.js'


const airVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const airFrag = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = fract(vUv.x * 2.0 - uTime * 0.16 + uOffset);
    // Soft, rounded pulse with no hard leading edge.
    float streak = sin(3.14159 * d);
    streak = streak * streak * streak;
    float ends = smoothstep(0.0, 0.25, vUv.x) * (1.0 - smoothstep(0.7, 1.0, vUv.x));
    float a = (0.22 + 0.78 * streak) * ends * uOpacity;
    gl_FragColor = vec4(uColor * (0.55 + 0.35 * streak), a);
  }
`

function Airflow({ count, still, opacityRef }) {
  const group = useRef()
  const lines = useMemo(() => {
    const out = []
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1)
      const z = (t - 0.5) * 2.0
      const lift = 0.06 + Math.abs(z) * 0.06 + (i % 3) * 0.03
      const low = Math.abs(z) > 0.5
      const pts = [
        [3.6, 0.3 + lift * 0.5, z * 1.05],
        [2.4, 0.42 + lift, z * 0.9],
        [1.0, (low ? 0.7 : 0.92) + lift, z * 0.8],
        [-0.2, (low ? 0.82 : 1.2) + lift, z * 0.72],
        [-1.4, (low ? 0.7 : 1.0) + lift, z * 0.62],
        [-2.5, 1.12 + lift * 0.6, z * 0.6],
        [-3.6, 1.3 + lift, z * 0.75],
      ].map((p) => new THREE.Vector3(...p))
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35)
      const geo = new THREE.TubeGeometry(curve, 160, 0.0038, 6, false)
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uOffset: { value: (i * 0.37) % 1 }, uOpacity: { value: 1 }, uColor: { value: new THREE.Color('#5272ff') } },
        vertexShader: airVert,
        fragmentShader: airFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      out.push({ geo, mat })
    }
    return out
  }, [count])
  useFrame(({ clock }) => {
    const o = opacityRef.current
    lines.forEach(({ mat }) => {
      if (!still) mat.uniforms.uTime.value = clock.elapsedTime
      mat.uniforms.uOpacity.value = o * 0.38
    })
  })
  return (
    <group ref={group}>
      {lines.map(({ geo, mat }, i) => (
        <mesh key={i} geometry={geo} material={mat} />
      ))}
    </group>
  )
}

function GroundShadow() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const ctx = c.getContext('2d')
    const g = ctx.createRadialGradient(128, 64, 4, 128, 64, 126)
    g.addColorStop(0, 'rgba(0,0,0,0.85)')
    g.addColorStop(0.55, 'rgba(0,0,0,0.45)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.1, 0.003, 0]}>
      <planeGeometry args={[7.4, 2.6]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

// Poly Haven studio_small_03 (CC0) as a dimmed dome inside the environment, so
// reflections pick up a real studio without lifting the dark mood.
function StudioDome({ level = 0.22 }) {
  const hdr = useEnvironment({ files: '/hdri/studio.exr' })
  const tex = useMemo(() => {
    const t = hdr.clone()
    t.mapping = THREE.UVMapping
    t.needsUpdate = true
    return t
  }, [hdr])
  return (
    <mesh scale={40}>
      <sphereGeometry args={[1, 48, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} color={new THREE.Color(level, level, level)} toneMapped={false} />
    </mesh>
  )
}

const ease = (t) => t * t * (3 - 2 * t)

function Rig({ progressRef, coverRef, airRef, snap, focus, keyRef, dofRef, carRef }) {
  const { camera, size, scene, gl } = useThree()
  const pos = useRef(new THREE.Vector3(...STOPS[0].pos))
  const tgt = useRef(new THREE.Vector3(...STOPS[0].target))
  const tmpP = new THREE.Vector3()
  const tmpT = new THREE.Vector3()
  // Hero framing: keep the whole car between the nav and the hero copy, on
  // any screen height. Measured, not tuned per screen size.
  const fr = useMemo(() => ({ box: null, corners: Array.from({ length: 8 }, () => new THREE.Vector3()), cam: new THREE.PerspectiveCamera(), heroTop: 0, n: 0, lift: 0 }), [])
  useFrame((_, dt) => {
    const p = Math.max(0, Math.min(STOPS.length - 1, progressRef.current))
    const i = Math.min(STOPS.length - 2, Math.floor(p))
    let f = p - i
    // Hold at each stop, travel in between.
    f = snap ? Math.round(f) : ease(Math.min(1, Math.max(0, (f - 0.2) / 0.6)))
    const a = STOPS[i]
    const b = STOPS[i + 1]
    tmpP.set(...a.pos).lerp(new THREE.Vector3(...b.pos), f)
    tmpT.set(...a.target).lerp(new THREE.Vector3(...b.target), f)
    // Pull the camera back on tall, narrow screens so the car fits.
    const aspect = size.width / size.height
    const fit = aspect < 1.4 ? Math.min(2.1, 1.4 / aspect) : 1
    if (fit !== 1 && p < 2.5) {
      const dir = tmpP.clone().sub(tmpT)
      tmpP.copy(tmpT).add(dir.multiplyScalar(fit))
    } else if (fit !== 1) {
      const dir = tmpP.clone().sub(tmpT)
      tmpP.copy(tmpT).add(dir.multiplyScalar(1 + (fit - 1) * 0.45))
    }
    // Measure the car once it has loaded, and the hero copy's top edge now and then.
    if (fr.n++ % 30 === 0) {
      if (!fr.box && carRef.current && p < 0.3) {
        const b = new THREE.Box3().setFromObject(carRef.current)
        if (!b.isEmpty() && b.max.x - b.min.x > 1) fr.box = b
      }
      // Measured in the canvas's own coordinates, so scrolling the hero moves car and copy together.
      const hc = document.querySelector('.hero-copy')
      const ct = gl.domElement.getBoundingClientRect().top
      fr.heroTop = hc ? hc.getBoundingClientRect().top - ct : 0
    }
    const heroW = 1 - Math.min(1, Math.max(0, p / 0.8))
    let liftPx = 0
    if (fr.box && heroW > 0 && fr.heroTop > 0) {
      // Phones keep a line under the nav for the "Tap a logo" hint (.logo-hint).
      // Desktop keeps clear of the tour button and the logo hint under the nav.
      const top = size.width <= 760 ? 98 : (window.innerHeight > 700 ? 158 : 112)
      const bottom = fr.heroTop - 18
      const room = bottom - top
      if (room > (size.width <= 760 ? 90 : 160)) {
        const project = () => {
          const c = fr.cam
          c.fov = camera.fov; c.aspect = size.width / size.height; c.near = camera.near; c.far = camera.far
          c.position.copy(tmpP); c.lookAt(tmpT); c.updateMatrixWorld(); c.updateProjectionMatrix()
          const { min, max } = fr.box
          let y0 = Infinity, y1 = -Infinity
          fr.corners.forEach((v, j) => {
            v.set(j & 1 ? max.x : min.x, j & 2 ? max.y : min.y, j & 4 ? max.z : min.z).project(c)
            const y = (1 - v.y) / 2 * size.height
            y0 = Math.min(y0, y); y1 = Math.max(y1, y)
          })
          return [y0, y1]
        }
        let [y0, y1] = project()
        // Too tall for the space: pull the camera back until it fits.
        if (y1 - y0 > room) {
          const k = 1 + ((y1 - y0) / room - 1) * heroW
          tmpP.copy(tmpT).add(tmpP.clone().sub(tmpT).multiplyScalar(k * 1.04))
          ;[y0, y1] = project()
        }
        // Then raise the picture so the car's lowest point clears the copy.
        if (y1 > bottom) liftPx = Math.min(y1 - bottom, Math.max(0, y0 - top)) * heroW
      }
    }
    fr.lift += (liftPx - fr.lift) * (snap ? 1 : Math.min(1, dt * 6))

    // A slow, gentle drift on the hero so the car never sits dead still.
    if (!snap) {
      const t = performance.now() / 1000
      const hero = Math.max(0, 1 - p)
      tmpP.x += Math.sin(t * 0.21) * 0.12 * hero
      tmpP.y += Math.sin(t * 0.17 + 1) * 0.04 * hero
    }
    const k = snap ? 1 : 1 - Math.pow(0.0015, dt)
    pos.current.lerp(tmpP, k)
    tgt.current.lerp(tmpT, k)
    camera.position.copy(pos.current)
    camera.lookAt(tgt.current)
    focus.copy(tgt.current)

    // Inside the engine: less fill, a hard key light and a shallow focus.
    const inside = Math.min(1, Math.max(0, (p - (INTRO_STOPS - 1.4)) / 0.8)) * (1 - Math.max(0, p - (STOPS.length - 2)))
    scene.environmentIntensity = 1.25 - inside * 0.55
    if (keyRef.current) keyRef.current.intensity = inside * 46
    if (dofRef.current) dofRef.current.bokehScale = snap ? 0 : inside * 2.6
    // Shift the picture right on wide screens so the part clears the caption card.
    const partZone = Math.min(1, Math.max(0, p - (INTRO_STOPS - 0.7))) * (1 - Math.max(0, p - (STOPS.length - 2)))
    const shift = aspect > 1.2 ? partZone * 0.13 * size.width : 0
    camera.setViewOffset(size.width, size.height, -shift, fr.lift, size.width, size.height)

    // Cover lift between stop 1 and 2 (three-quarter view to overview).
    const lift = Math.min(1, Math.max(0, p - 1.15) / 0.75)
    const L = ease(lift)
    const cover = coverRef.current
    const gone = Math.min(1, Math.max(0, (p - 2.15) / 0.6))
    if (cover) {
      cover.position.y = L * 0.9
      cover.position.x = L * 0.15
      cover.traverse((o) => {
        if (!o.isMesh) return
        o.visible = gone < 0.99
        if (o.userData.shell) {
          o.material.opacity = (1 - L * 0.9) * (1 - gone)
          o.material.depthWrite = L < 0.5
          o.visible = L < 0.98 || o.userData.shell !== true ? true : true
        }
        if (o.userData.wire) o.material.opacity = L * 0.07 * (1 - gone)
      })
    }
    // Airflow fades a little inside the engine, then out at the end.
    const end = Math.max(0, p - (STOPS.length - 2)) // last segment
    airRef.current = (p < INTRO_STOPS - 1.4 ? 1 : Math.max(0.05, 1 - (p - (INTRO_STOPS - 1.4)) * 1.1)) * (1 - end)
  })
  return null
}

export default function Scene({ progressRef, active, lowPower, still, paused }) {
  // Quality tier: 2 = full, 1 = no reflections/soft shadows/AO, 0 = no post effects.
  // drei's PerformanceMonitor steps it down when the frame rate can't keep up.
  const [tier, setTier] = useState(2)
  const heavy = !lowPower && tier >= 2
  const fx = !lowPower && tier >= 1
  const coverRef = useRef()
  const airRef = useRef(1)
  const keyRef = useRef()
  const dofRef = useRef()
  const carRef = useRef()
  const focus = useMemo(() => new THREE.Vector3(), [])
  const keyTarget = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(-1.0, 0.42, 0)
    return o
  }, [])
  return (
    <Canvas
      dpr={lowPower || tier === 0 ? 1 : tier === 1 ? [1, 1.25] : [1, 1.5]}
      frameloop={paused ? 'never' : 'always'}
      camera={{ fov: 30, near: 0.1, far: 60, position: STOPS[0].pos }}
      gl={{ antialias: !lowPower, powerPreference: 'high-performance', alpha: false }}
      shadows={!lowPower}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
    >
      <PerformanceMonitor flipflops={3} onDecline={() => setTier((v) => Math.max(0, v - 1))} onFallback={() => setTier(0)} />
      <color attach="background" args={['#22201d']} />
      <fog attach="fog" args={['#22201d', 9, 22]} />
      <ambientLight intensity={0.12} />
      <spotLight position={[0, 6, 1.5]} angle={0.42} penumbra={1} intensity={32} castShadow={!lowPower} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02} color="#fff6ea" />
      <primitive object={keyTarget} />
      <spotLight ref={keyRef} target={keyTarget} position={[-2.6, 3.6, 2.2]} angle={0.32} penumbra={0.35} intensity={0} castShadow={!lowPower} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02} color="#fff1e0" />
      <directionalLight position={[-6, 2.5, -3]} intensity={2.2} color="#dfe6ff" />
      <directionalLight position={[6, 1.8, -4]} intensity={1.6} color="#ffffff" />
      <directionalLight position={[1, 3, 8]} intensity={1.3} color="#fff3e6" />
      <pointLight position={[-1.6, 0.9, 0.9]} intensity={0.9} distance={2.5} color="#ff7a3c" />
      {/* Poly Haven studio_small_03 (CC0) under the studio strips on desktop; strips only on phones */}
      <Environment resolution={lowPower ? 64 : 256} frames={1} environmentIntensity={1.25}>
        {!lowPower && <StudioDome />}
        <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 0.6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#9db0ff" position={[0, 1, -6]} scale={[10, 0.4, 1]} />
        {/* soft strip on the viewer side so the bodywork edges read in the hero */}
        <Lightformer form="rect" intensity={1.1} position={[0, 2.4, 6]} rotation={[0, Math.PI, 0]} scale={[12, 0.5, 1]} />
      </Environment>
      <group position={[0, 0, 0]}>
        <group ref={carRef}>
          <Car active={active} coverRef={coverRef} lowPower={lowPower} still={still} />
        </group>
        <Airflow count={lowPower ? 5 : 11} still={still} opacityRef={airRef} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 64]} />
        {!heavy ? (
          <meshStandardMaterial color="#151412" roughness={0.55} metalness={0.2} />
        ) : (
          <MeshReflectorMaterial color="#141311" roughness={0.7} metalness={0.35} resolution={512} blur={[420, 120]} mixBlur={1} mixStrength={0.9} mixContrast={1} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4} mirror={0} />
        )}
      </mesh>
      {heavy && <SoftShadows size={22} samples={12} focus={0.55} />}
      <GroundShadow />
      <Rig progressRef={progressRef} coverRef={coverRef} airRef={airRef} snap={still} focus={focus} keyRef={keyRef} dofRef={dofRef} carRef={carRef} />
      {fx && (
        <EffectComposer multisampling={2}>
          {heavy && <N8AO halfRes aoRadius={0.35} distanceFalloff={0.6} intensity={2.2} color="#000000" />}
          <DepthOfField ref={dofRef} target={focus} focalLength={0.05} bokehScale={0} />
          <Bloom intensity={0.35} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur />
          <Vignette offset={0.32} darkness={0.5} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
