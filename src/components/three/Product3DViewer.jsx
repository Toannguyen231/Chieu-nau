import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import {
  ArrowsCounterClockwise,
  Cube,
  Lamp,
  Sun,
  X
} from '@phosphor-icons/react'
import StudioLighting from './StudioLighting'
import { getProduct3DConfig } from './ProductModels3D'
import { getAdaptiveDpr, useCanvasVisibility } from './webglSupport'

const TRIM_SWATCHES = [
  { id: 'forest', name: 'Xanh rừng', hex: '#2d5a2d' },
  { id: 'brass', name: 'Vàng đồng', hex: '#c9a96e' },
  { id: 'champa', name: 'Đỏ đất Chăm Pa', hex: '#9e3226' }
]

/**
 * Projects 3D hotspot coordinates directly onto regular React DOM buttons every frame.
 * Avoids @react-three/drei <Html>'s internal ReactDOM.createRoot/unmount race in React 19.
 */
function HotspotProjector({ hotspots, groupRef, pinRefs }) {
  const { camera, size } = useThree()
  const worldVec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const grp = groupRef.current
    if (!grp) return
    grp.updateWorldMatrix(true, false)

    hotspots.forEach((hs, idx) => {
      const el = pinRefs.current[idx]
      if (!el) return

      worldVec.set(hs.position[0], hs.position[1], hs.position[2])
      worldVec.applyMatrix4(grp.matrixWorld)
      worldVec.project(camera)

      if (worldVec.z > 1) {
        el.style.opacity = '0'
        el.style.pointerEvents = 'none'
        return
      }

      const x = (worldVec.x * 0.5 + 0.5) * size.width
      const y = (-worldVec.y * 0.5 + 0.5) * size.height

      el.style.opacity = '1'
      el.style.pointerEvents = 'auto'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
    })
  })

  return null
}

/**
 * Smoothly flies camera + OrbitControls target toward the selected hotspot
 * (or back to the responsive default overview when reset).
 */
function CameraRig({ controlsRef, flyState }) {
  const { camera, size } = useThree()
  const goalPos = useMemo(() => new THREE.Vector3(), [])
  const goalTarget = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const f = flyState.current
    if (!f.active || !controlsRef.current) return

    // Slightly pull back Z on narrow portrait viewports so models never touch top pills
    const aspectScale = size.width < 460 ? 1.16 : 1
    goalPos.set(f.camPos[0], f.camPos[1], f.camPos[2] * aspectScale)
    goalTarget.set(...f.camTarget)

    const alpha = 1 - Math.pow(0.015, Math.min(delta, 0.05))
    camera.position.lerp(goalPos, alpha)
    controlsRef.current.target.lerp(goalTarget, alpha)
    controlsRef.current.update()

    if (
      camera.position.distanceTo(goalPos) < 0.025 &&
      controlsRef.current.target.distanceTo(goalTarget) < 0.02
    ) {
      f.active = false
    }
  })

  return null
}

function ExhibitionScene({
  config,
  trimColor,
  lightMode,
  activeHotspotId,
  flyState,
  pinRefs
}) {
  const controlsRef = useRef(null)
  const groupRef = useRef(null)
  const { Component, hotspots, shadowY } = config

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.02
  })

  return (
    <>
      <StudioLighting mode={lightMode} />

      <group ref={groupRef}>
        <Component trimColor={trimColor} />
      </group>

      <HotspotProjector
        hotspots={hotspots}
        groupRef={groupRef}
        pinRefs={pinRefs}
      />

      <ContactShadows
        position={[0, shadowY, 0]}
        opacity={lightMode === 'morning' ? 0.34 : 0.44}
        scale={4.8}
        blur={2.4}
        far={2.6}
        resolution={256}
        color={lightMode === 'morning' ? '#2c2214' : '#1f1408'}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={1.65}
        maxDistance={5.4}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.78}
        autoRotate={!activeHotspotId && !flyState.current.active}
        autoRotateSpeed={0.85}
        enableDamping
        dampingFactor={0.07}
        onStart={() => {
          flyState.current.active = false
        }}
      />

      <CameraRig controlsRef={controlsRef} flyState={flyState} />
    </>
  )
}

export default function Product3DViewer({ product, onFallback }) {
  const stageRef = useRef(null)
  const pinRefs = useRef([])
  const isVisible = useCanvasVisibility(stageRef, '100px')
  const config = useMemo(() => getProduct3DConfig(product?.slug), [product?.slug])

  const [trimColor, setTrimColor] = useState(TRIM_SWATCHES[0].hex)
  const [lightMode, setLightMode] = useState('morning')
  const [activeHotspot, setActiveHotspot] = useState(null)

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 520
  const initialCam = useMemo(
    () => [
      config.defaultCamera[0],
      config.defaultCamera[1],
      config.defaultCamera[2] * (isNarrow ? 1.16 : 1)
    ],
    [config, isNarrow]
  )

  const flyState = useRef({
    active: false,
    camPos: config.defaultCamera,
    camTarget: [0, 0, 0]
  })

  useEffect(() => {
    setActiveHotspot(null)
    flyState.current = {
      active: true,
      camPos: config.defaultCamera,
      camTarget: [0, 0, 0]
    }
  }, [config])

  const handleSelectHotspot = (hs) => {
    if (activeHotspot?.id === hs.id) {
      handleResetView()
      return
    }
    setActiveHotspot(hs)
    flyState.current = {
      active: true,
      camPos: hs.camPos,
      camTarget: hs.camTarget
    }
  }

  const handleResetView = () => {
    setActiveHotspot(null)
    flyState.current = {
      active: true,
      camPos: config.defaultCamera,
      camTarget: [0, 0, 0]
    }
  }

  return (
    <div
      ref={stageRef}
      className={`p3d-stage-card ${lightMode === 'warm' ? 'is-warm-light' : ''}`}
      aria-label={`Không gian 3D 360 độ sản phẩm ${product?.name}`}
    >
      {/* Top Bar: Badge + Lighting Switch + Reset Camera */}
      <div className="p3d-top-bar">
        <span className="p3d-pill-badge">
          <Cube size={15} weight="duotone" color="#2d5a2d" />
          <span>Triển lãm 3D 360° • Kéo để xoay</span>
        </span>

        <div className="p3d-top-controls">
          <button
            type="button"
            className={`p3d-ctrl-btn ${lightMode === 'morning' ? 'is-active' : ''}`}
            onClick={() => setLightMode('morning')}
            title="Ánh sáng nắng sớm Phú Yên"
          >
            <Sun size={14} weight="duotone" />
            <span>Nắng sớm</span>
          </button>
          <button
            type="button"
            className={`p3d-ctrl-btn ${lightMode === 'warm' ? 'is-active' : ''}`}
            onClick={() => setLightMode('warm')}
            title="Ánh sáng đèn phòng ấm"
          >
            <Lamp size={14} weight="duotone" />
            <span>Đèn ấm</span>
          </button>
          <button
            type="button"
            className="p3d-ctrl-btn"
            onClick={handleResetView}
            title="Đặt lại góc nhìn toàn cảnh"
            aria-label="Đặt lại góc nhìn"
          >
            <ArrowsCounterClockwise size={14} weight="bold" />
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="p3d-canvas-wrap">
        <Canvas
          dpr={getAdaptiveDpr()}
          frameloop={isVisible ? 'always' : 'never'}
          camera={{ position: initialCam, fov: 38 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault()
                onFallback?.()
              },
              false
            )
          }}
        >
          <ExhibitionScene
            config={config}
            trimColor={trimColor}
            lightMode={lightMode}
            activeHotspotId={activeHotspot?.id || null}
            flyState={flyState}
            pinRefs={pinRefs}
          />
        </Canvas>
      </div>

      {/* Projected 3D Hotspot Pins in Pure React DOM (Zero createRoot warnings) */}
      <div className="p3d-hotspots-overlay" aria-label="Các điểm thuyết minh trên mô hình 3D">
        {config.hotspots.map((hs, idx) => {
          const isSelected = activeHotspot?.id === hs.id
          return (
            <button
              key={hs.id}
              ref={(el) => {
                pinRefs.current[idx] = el
              }}
              type="button"
              className={`p3d-hotspot-pin p3d-hotspot-pin--projected ${isSelected ? 'is-active' : ''}`}
              onClick={() => handleSelectHotspot(hs)}
              aria-label={`Điểm thuyết minh ${hs.num}: ${hs.title}`}
              title={hs.title}
            >
              {hs.num}
            </button>
          )
        })}
      </div>

      {/* Active Hotspot Callout Card */}
      {activeHotspot && (
        <div className="p3d-hotspot-card" role="region" aria-live="polite">
          <div className="p3d-hotspot-card-head">
            <strong>
              {activeHotspot.num}. {activeHotspot.title}
            </strong>
            <button
              type="button"
              className="p3d-hotspot-close"
              onClick={handleResetView}
              aria-label="Đóng thuyết minh và thu phóng toàn cảnh"
            >
              <X size={16} weight="bold" />
            </button>
          </div>
          <p>{activeHotspot.desc}</p>
        </div>
      )}

      {/* Bottom Dock: Live Brocade Trim Color Customizer */}
      <div className="p3d-bottom-dock">
        <div className="p3d-swatch-bar" role="radiogroup" aria-label="Chọn màu viền thổ cẩm">
          <span className="p3d-swatch-label">Viền thổ cẩm:</span>
          {TRIM_SWATCHES.map((sw) => {
            const selected = trimColor === sw.hex
            return (
              <button
                key={sw.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`p3d-swatch-btn ${selected ? 'is-selected' : ''}`}
                onClick={() => setTrimColor(sw.hex)}
              >
                <span className="p3d-swatch-dot" style={{ backgroundColor: sw.hex }} />
                <span>{sw.name}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
