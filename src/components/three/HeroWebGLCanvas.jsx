import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { subscribeScrollVelocity } from '../motion/scrollVelocityBus'
import { getAdaptiveDpr, useCanvasVisibility } from './webglSupport'

const SEDGE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uVelocity;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle coastal Phú Yên breeze ripples across woven tapestry
    float breezeA = sin(uv.x * 4.2 + uTime * 0.65) * cos(uv.y * 3.1 - uTime * 0.45);
    float breezeB = sin((uv.x + uv.y) * 6.5 - uTime * 0.85) * 0.45;

    // Soft localized wave under desktop pointer
    float dist = distance(uv, uPointer);
    float pointerRipple = exp(-dist * dist * 11.0) * sin(dist * 18.0 - uTime * 2.6) * 0.55;

    // Subtle inertial bow driven by Lenis scroll velocity
    float scrollBow = sin(uv.y * 3.14159) * clamp(uVelocity * 0.0045, -0.09, 0.09);

    float elevation = (breezeA + breezeB) * 0.042 + pointerRipple * 0.055 + scrollBow;
    pos.z += elevation;
    vWave = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const SEDGE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uPlaneAspect;
  uniform float uImageAspect;
  uniform float uTime;

  varying vec2 vUv;
  varying float vWave;

  vec2 getCoverUv(vec2 uv, float planeAspect, float imageAspect) {
    vec2 ratio = vec2(
      min(planeAspect / imageAspect, 1.0),
      min(imageAspect / planeAspect, 1.0)
    );
    return vec2(
      uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      uv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
  }

  void main() {
    // Subtle zoom margin (1.05x) so gentle wave edges never expose border pixels
    vec2 centered = (vUv - 0.5) * 0.95 + 0.5;
    vec2 coverUv = getCoverUv(centered, uPlaneAspect, uImageAspect);

    // Delicate refraction offset following wave slope
    vec2 waveOffset = vec2(vWave * 0.085, vWave * 0.065);
    vec4 texColor = texture2D(uTexture, clamp(coverUv + waveOffset, 0.002, 0.998));

    // Whisper-soft woven sedge thread highlight on sunlit wave crests
    float weaveGrain = sin(vUv.x * 260.0) * sin(vUv.y * 190.0) * 0.5 + 0.5;
    vec3 warmSunTint = vec3(0.965, 0.878, 0.682);
    float crestGlow = smoothstep(0.0, 0.075, vWave) * (0.045 + weaveGrain * 0.025);

    vec3 finalRgb = mix(texColor.rgb, warmSunTint, crestGlow);
    gl_FragColor = vec4(finalRgb, 1.0);
    #include <colorspace_fragment>
  }
`

const MOTES_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointerOffset;
  uniform float uPixelRatio;

  attribute float aScale;
  attribute float aPhase;
  attribute float aMix;

  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 pos = position;

    // Slow organic upward thermal drift + gentle lateral sway
    float driftY = mod(pos.y + uTime * (0.045 + aScale * 0.02) + 2.5, 5.0) - 2.5;
    pos.y = driftY;
    pos.x += sin(uTime * 0.48 + aPhase) * 0.16;
    pos.z += cos(uTime * 0.36 + aPhase) * 0.12;

    // Genuine 3D depth parallax relative to pointer
    float depthFactor = (pos.z + 1.2) * 0.55;
    pos.x += uPointerOffset.x * depthFactor * 0.32;
    pos.y += uPointerOffset.y * depthFactor * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = aScale * uPixelRatio * (38.0 / max(1.0, -mvPosition.z));

    // Gentle twinkle & edge fade
    float edgeFade = smoothstep(2.45, 1.4, abs(pos.y));
    vAlpha = (0.36 + 0.34 * sin(uTime * 1.15 + aPhase)) * edgeFade;
    vMix = aMix;
  }
`

const MOTES_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vMix;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    // Soft sunlit bokeh falloff (never hard plastic dots)
    float glow = pow(smoothstep(0.5, 0.04, d), 1.75);
    vec3 paleSun = vec3(0.965, 0.878, 0.682); // #f6e0ae
    vec3 antiqueGold = vec3(0.788, 0.663, 0.431); // #c9a96e
    vec3 color = mix(antiqueGold, paleSun, vMix);

    gl_FragColor = vec4(color, glow * vAlpha);
    #include <colorspace_fragment>
  }
`

function HeroSedgePlane({ texture, imageAspect, sharedState }) {
  const { viewport } = useThree()
  const matRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: 0 },
      uPlaneAspect: { value: 1.6 },
      uImageAspect: { value: imageAspect || 16 / 9 }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uTexture.value = texture
      matRef.current.uniforms.uImageAspect.value = imageAspect || 16 / 9
    }
  }, [texture, imageAspect])

  useFrame((state, delta) => {
    const mat = matRef.current
    if (!mat) return
    const s = sharedState.current
    const lerp = 1 - Math.pow(0.04, Math.min(delta, 0.05))
    s.curX += (s.targetX - s.curX) * lerp
    s.curY += (s.targetY - s.curY) * lerp
    s.curVel += (s.targetVel - s.curVel) * 0.12

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uPointer.value.set(s.curX, s.curY)
    mat.uniforms.uVelocity.value = s.curVel
    mat.uniforms.uPlaneAspect.value = viewport.width / Math.max(0.1, viewport.height)
  })

  return (
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[viewport.width * 1.04, viewport.height * 1.04, 44, 30]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={SEDGE_VERTEX_SHADER}
        fragmentShader={SEDGE_FRAGMENT_SHADER}
        depthWrite={false}
      />
    </mesh>
  )
}

function SunMotes3D({ sharedState, count = 38 }) {
  const { gl } = useThree()
  const matRef = useRef(null)

  const attributes = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const phases = new Float32Array(count)
    const mixes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      // Deterministic golden-ratio sequence for balanced organic scatter
      const r1 = ((i * 0.6180339887) % 1)
      const r2 = ((i * 0.3819660112 + 0.17) % 1)
      const r3 = ((i * 0.7548776662 + 0.31) % 1)

      positions[i * 3] = (r1 - 0.5) * 7.6
      positions[i * 3 + 1] = (r2 - 0.5) * 4.6
      positions[i * 3 + 2] = 0.25 + r3 * 1.85

      scales[i] = 0.55 + ((i * 0.43) % 1) * 0.95
      phases[i] = i * 1.37
      mixes[i] = (i % 5) / 4
    }

    return { positions, scales, phases, mixes }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointerOffset: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.85) }
    }),
    [gl]
  )

  useFrame((state) => {
    const mat = matRef.current
    if (!mat) return
    const s = sharedState.current
    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uPointerOffset.value.set(
      (s.curX - 0.5) * 1.2,
      (s.curY - 0.5) * 1.0
    )
  })

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[attributes.positions, 3]}
        />
        <bufferAttribute
          attach="attributes-aScale"
          args={[attributes.scales, 1]}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          args={[attributes.phases, 1]}
        />
        <bufferAttribute
          attach="attributes-aMix"
          args={[attributes.mixes, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={MOTES_VERTEX_SHADER}
        fragmentShader={MOTES_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/**
 * Single lazy-loaded WebGL Canvas combining HeroSedgeWebGL + SunMotes3D
 * for the Homepage Hero. Automatically pauses rendering when scrolled out of view.
 */
export default function HeroWebGLCanvas({ image, sectionRef, onContextLost }) {
  const wrapRef = useRef(null)
  const isVisible = useCanvasVisibility(sectionRef || wrapRef, '80px')
  const [heroTex, setHeroTex] = useState(null)
  const [imgAspect, setImgAspect] = useState(16 / 9)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const sharedState = useRef({
    targetX: 0.5,
    targetY: 0.5,
    curX: 0.5,
    curY: 0.5,
    targetVel: 0,
    curVel: 0
  })

  // Load Hero banner image texture cleanly
  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()
    const loadedTex = loader.load(
      image,
      (tex) => {
        if (cancelled) {
          tex.dispose()
          return
        }
        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        const w = tex.image?.naturalWidth || tex.image?.width || 16
        const h = tex.image?.naturalHeight || tex.image?.height || 9
        setImgAspect(w / Math.max(1, h))
        setHeroTex(tex)
      },
      undefined,
      () => {
        if (!cancelled) onContextLost?.()
      }
    )

    return () => {
      cancelled = true
      loadedTex?.dispose?.()
    }
  }, [image, onContextLost])

  // Subscribe to pointer & shared Lenis scroll velocity bus
  useEffect(() => {
    const host = sectionRef?.current || window
    const onMove = (e) => {
      const el = sectionRef?.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      sharedState.current.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      sharedState.current.targetY = Math.max(
        0,
        Math.min(1, 1 - (e.clientY - rect.top) / rect.height)
      )
    }

    if (host && host.addEventListener) {
      host.addEventListener('mousemove', onMove, { passive: true })
    }

    const unsubVel = subscribeScrollVelocity(({ velocity }) => {
      sharedState.current.targetVel = velocity
    })

    return () => {
      if (host && host.removeEventListener) {
        host.removeEventListener('mousemove', onMove)
      }
      unsubVel()
    }
  }, [sectionRef])

  return (
    <div
      ref={wrapRef}
      className={`hero-webgl-layer ${heroTex ? 'is-ready' : ''}`}
      aria-hidden="true"
    >
      {heroTex && (
        <Canvas
          flat
          dpr={getAdaptiveDpr()}
          frameloop={isVisible ? 'always' : 'never'}
          camera={{ position: [0, 0, 4.2], fov: 42 }}
          gl={{
            antialias: false,
            alpha: false,
            powerPreference: 'high-performance'
          }}
          onCreated={({ gl }) => {
            const onLost = (e) => {
              e.preventDefault()
              onContextLost?.()
            }
            gl.domElement.addEventListener('webglcontextlost', onLost, false)
          }}
        >
          <HeroSedgePlane
            texture={heroTex}
            imageAspect={imgAspect}
            sharedState={sharedState}
          />
          <SunMotes3D
            sharedState={sharedState}
            count={isMobile ? 22 : 42}
          />
        </Canvas>
      )}
    </div>
  )
}
