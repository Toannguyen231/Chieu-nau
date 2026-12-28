import { useMemo } from 'react'
import * as THREE from 'three'
import {
  getBasketWeaveTextures,
  getBrocadeFanTextures,
  getBrocadeTrimTexture,
  getCoilingSunTextures,
  getHalfMoonTextures,
  getQrHangtagTexture
} from './proceduralCraftTextures'

/**
 * Normalizes planar XY UVs of an ExtrudeGeometry into [0..1] based on custom bounds
 * so Canvas radial/concentric craft textures align accurately to sculpted silhouettes.
 */
function applyPlanarUVs(geometry, minX, maxX, minY, maxY, flipY = false) {
  const pos = geometry.attributes.position
  const uvs = new Float32Array(pos.count * 2)
  const spanX = Math.max(0.001, Math.abs(maxX - minX))
  const spanY = Math.max(0.001, Math.abs(maxY - minY))
  const loX = Math.min(minX, maxX)
  const loY = Math.min(minY, maxY)

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const u = (x - loX) / spanX
    const v = (y - loY) / spanY
    uvs[i * 2] = u
    uvs[i * 2 + 1] = flipY ? 1 - v : v
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Reusable miniature OCOP Phú Tân QR Hangtag with braided cord
 */
export function QrHangtag3D({ position = [0, 0, 0], rotation = [0, 0, -0.12] }) {
  const qrTex = useMemo(() => getQrHangtagTexture(), [])

  return (
    <group position={position} rotation={rotation}>
      {/* Thin braided tie cord */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.14, 8]} />
        <meshStandardMaterial color="#8c6730" roughness={0.88} />
      </mesh>
      {/* Eco paper QR tag */}
      <mesh castShadow>
        <boxGeometry args={[0.19, 0.24, 0.012]} />
        <meshStandardMaterial map={qrTex} roughness={0.85} metalness={0.02} />
      </mesh>
      {/* Tiny brass eyelet */}
      <mesh position={[0, 0.095, 0.008]}>
        <torusGeometry args={[0.014, 0.004, 8, 16]} />
        <meshStandardMaterial color="#c9a96e" roughness={0.35} metalness={0.72} />
      </mesh>
    </group>
  )
}

/* ==========================================================================
   MODEL 1: CỐI NẮNG BAN MÊ (coi-nang-ban-me)
   Standing rectangular open basket-weave tote with twin arched handles
   ========================================================================== */
export function CoiNangBanMeModel({ trimColor = '#2d5a2d', scale = 1 }) {
  const weave = useMemo(() => getBasketWeaveTextures(5, 4), [])
  const trimTex = useMemo(() => getBrocadeTrimTexture(trimColor, 10, 1), [trimColor])

  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.52, 0),
      new THREE.Vector3(-0.34, 0.92, 0),
      new THREE.Vector3(0, 1.12, 0),
      new THREE.Vector3(0.34, 0.92, 0),
      new THREE.Vector3(0.36, 0.52, 0)
    ])
    return new THREE.TubeGeometry(curve, 36, 0.044, 14, false)
  }, [])

  const W = 1.48
  const H = 1.04
  const D = 0.56
  const T = 0.055

  return (
    <group scale={scale} position={[0, -0.1, 0]}>
      {/* 4 Woven Basket Walls + Base */}
      <mesh position={[0, 0, D / 2 - T / 2]} castShadow receiveShadow>
        <boxGeometry args={[W, H, T]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.042}
          roughnessMap={weave.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 0, -D / 2 + T / 2]} castShadow receiveShadow>
        <boxGeometry args={[W, H, T]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.042}
          roughnessMap={weave.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[-W / 2 + T / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[T, H, D - T]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.042}
          roughnessMap={weave.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[W / 2 - T / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[T, H, D - T]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.042}
          roughnessMap={weave.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, -H / 2 + T / 2, 0]} receiveShadow>
        <boxGeometry args={[W - T, T, D - T]} />
        <meshStandardMaterial map={weave.map} roughness={0.9} />
      </mesh>

      {/* Inner natural unbleached cotton drawstring liner */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[W - 0.14, H - 0.16, D - 0.14]} />
        <meshStandardMaterial color="#efe6d4" roughness={0.94} />
      </mesh>

      {/* Physical 3D vertical & horizontal lattice ribs on front/back */}
      {[-0.56, -0.28, 0, 0.28, 0.56].map((x, idx) => (
        <group key={`vrib-${idx}`}>
          <mesh position={[x, -0.02, D / 2 + 0.006]}>
            <cylinderGeometry args={[0.017, 0.017, H - 0.08, 10]} />
            <meshStandardMaterial color="#d8b779" roughness={0.82} />
          </mesh>
          <mesh position={[x, -0.02, -D / 2 - 0.006]}>
            <cylinderGeometry args={[0.017, 0.017, H - 0.08, 10]} />
            <meshStandardMaterial color="#d4b273" roughness={0.82} />
          </mesh>
        </group>
      ))}
      {[-0.36, -0.14, 0.08, 0.3].map((y, idx) => (
        <group key={`hrib-${idx}`}>
          <mesh position={[0, y, D / 2 + 0.008]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, W - 0.04, 10]} />
            <meshStandardMaterial color="#dec088" roughness={0.8} />
          </mesh>
          <mesh position={[0, y, -D / 2 - 0.008]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, W - 0.04, 10]} />
            <meshStandardMaterial color="#d8b980" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Swappable Handwoven Brocade Top Trim Collar */}
      <mesh position={[0, H / 2 - 0.035, D / 2 + 0.006]}>
        <boxGeometry args={[W + 0.03, 0.1, 0.03]} />
        <meshStandardMaterial map={trimTex} roughness={0.84} />
      </mesh>
      <mesh position={[0, H / 2 - 0.035, -D / 2 - 0.006]}>
        <boxGeometry args={[W + 0.03, 0.1, 0.03]} />
        <meshStandardMaterial map={trimTex} roughness={0.84} />
      </mesh>
      <mesh position={[-W / 2 - 0.006, H / 2 - 0.035, 0]}>
        <boxGeometry args={[0.03, 0.1, D + 0.03]} />
        <meshStandardMaterial map={trimTex} roughness={0.84} />
      </mesh>
      <mesh position={[W / 2 + 0.006, H / 2 - 0.035, 0]}>
        <boxGeometry args={[0.03, 0.1, D + 0.03]} />
        <meshStandardMaterial map={trimTex} roughness={0.84} />
      </mesh>

      {/* Twin Arched Braided Handles + Brocade Mount Wraps */}
      <mesh geometry={handleGeo} position={[0, 0, D / 2 - 0.03]} castShadow>
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.035}
          roughness={0.8}
        />
      </mesh>
      <mesh geometry={handleGeo} position={[0, 0, -D / 2 + 0.03]} castShadow>
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.035}
          roughness={0.8}
        />
      </mesh>

      {[
        [-0.36, 0.5, D / 2 + 0.01],
        [0.36, 0.5, D / 2 + 0.01],
        [-0.36, 0.5, -D / 2 - 0.01],
        [0.36, 0.5, -D / 2 - 0.01]
      ].map((p, i) => (
        <mesh key={i} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.058, 0.058, 0.07, 14]} />
          <meshStandardMaterial color={trimColor} roughness={0.78} />
        </mesh>
      ))}

      {/* OCOP QR Authenticity Hangtag */}
      <QrHangtag3D position={[0.42, 0.28, D / 2 + 0.05]} />
    </group>
  )
}

/* ==========================================================================
   MODEL 2: QUẠT CÓI THỔ CẨM (quat-coi-tho-cam)
   170° spread handwoven fan with concentric Ê Đê – M'nông bands & wood handle
   ========================================================================== */
export function QuatCoiThoCamModel({ trimColor = '#2d5a2d', scale = 1 }) {
  const fanTex = useMemo(() => getBrocadeFanTextures(), [])
  const trimTex = useMemo(() => getBrocadeTrimTexture(trimColor, 14, 1), [trimColor])

  const R = 1.12
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape()
    const startAng = 0.04 * Math.PI
    const endAng = 0.96 * Math.PI
    shape.moveTo(0, 0)
    shape.absarc(0, 0, R, startAng, endAng, false)
    shape.lineTo(0, 0)

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 48
    })
    geo.translate(0, 0, -0.018)
    // Flip V alignment so pivot at (0,0) corresponds to bottom center of fan texture
    const pos = geo.attributes.position
    const uvs = new Float32Array(pos.count * 2)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      uvs[i * 2] = 0.5 + (x / (R * 2)) * 0.88
      uvs[i * 2 + 1] = 0.08 + (y / R) * 0.84
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geo.computeVertexNormals()
    return geo
  }, [R])

  const ribs = useMemo(() => {
    const arr = []
    for (let i = 0; i <= 16; i++) {
      const ang = (0.05 + (i / 16) * 0.9) * Math.PI
      arr.push(ang)
    }
    return arr
  }, [])

  return (
    <group scale={scale} position={[0, -0.32, 0]}>
      {/* Polychrome Woven Fan Blade */}
      <mesh geometry={bladeGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={fanTex.map}
          bumpMap={fanTex.bumpMap}
          bumpScale={0.038}
          roughness={0.85}
        />
      </mesh>

      {/* 17 Radial Sedge Ribs */}
      {ribs.map((ang, idx) => {
        const len = R * 0.96
        return (
          <mesh
            key={idx}
            position={[(Math.cos(ang) * len) / 2, (Math.sin(ang) * len) / 2, 0]}
            rotation={[0, 0, ang - Math.PI / 2]}
          >
            <cylinderGeometry args={[0.009, 0.014, len, 8]} />
            <meshStandardMaterial color="#dfc289" roughness={0.82} />
          </mesh>
        )
      })}

      {/* Outer Swappable Brocade Binding Arc */}
      <mesh rotation={[0, 0, 0.04 * Math.PI]} castShadow>
        <torusGeometry args={[R, 0.034, 14, 52, 0.92 * Math.PI]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>

      {/* Center Braided Honey Sedge Hub */}
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.064, 28]} />
        <meshStandardMaterial color="#d8b87c" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.072, 24]} />
        <meshStandardMaterial color={trimColor} roughness={0.8} />
      </mesh>

      {/* Turned Wood & Braided Loop Handle */}
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.048, 0.04, 0.36, 18]} />
        <meshStandardMaterial color="#8f6334" roughness={0.74} />
      </mesh>
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.08, 18]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <torusGeometry args={[0.085, 0.024, 12, 24]} />
        <meshStandardMaterial color="#d5b375" roughness={0.84} />
      </mesh>

      {/* OCOP QR Hangtag */}
      <QrHangtag3D position={[0.18, -0.34, 0.06]} rotation={[0, 0, 0.18]} />
    </group>
  )
}

/* ==========================================================================
   MODEL 3: TÚI BÁN NGUYỆT SÊ-RÊ-PỐK (tui-ban-nguyet-serepok)
   Half-moon crescent woven bag in moss-jade & honey sedge with ring handles
   ========================================================================== */
export function TuiBanNguyetSerepokModel({ trimColor = '#2d5a2d', scale = 1 }) {
  const moonTex = useMemo(() => getHalfMoonTextures(), [])
  const weave = useMemo(() => getBasketWeaveTextures(4, 2), [])
  const trimTex = useMemo(() => getBrocadeTrimTexture(trimColor, 12, 1), [trimColor])

  const R = 1.06
  const bodyGeo = useMemo(() => {
    const shape = new THREE.Shape()
    // Lower semicircle from right (R, 0) clockwise/downward to left (-R, 0)
    shape.moveTo(R, 0.35)
    shape.lineTo(R, 0.05)
    shape.absarc(0, 0.05, R, 0, -Math.PI, true)
    shape.lineTo(-R, 0.35)
    // Gentle concave top saddle around circular handles
    shape.quadraticCurveTo(-0.55, 0.38, -0.32, 0.24)
    shape.absarc(0, 0.28, 0.32, Math.PI, 0, false)
    shape.quadraticCurveTo(0.55, 0.38, R, 0.35)

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 48
    })
    geo.translate(0, 0, -0.14)
    return applyPlanarUVs(geo, -R, R, -R, 0.38, false)
  }, [R])

  return (
    <group scale={scale} position={[0, 0.22, 0]}>
      {/* Half-Moon Crescent Woven Body */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={moonTex.map}
          bumpMap={moonTex.bumpMap}
          bumpScale={0.045}
          roughness={0.85}
        />
      </mesh>

      {/* Outer Braided Brocade Crescent Rim */}
      <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI]} castShadow>
        <torusGeometry args={[R + 0.015, 0.038, 14, 48, Math.PI]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>

      {/* Top Left & Right Woven Shoulders */}
      <mesh position={[-0.68, 0.35, 0]} rotation={[0, 0, 0.03]}>
        <boxGeometry args={[0.72, 0.075, 0.34]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>
      <mesh position={[0.68, 0.35, 0]} rotation={[0, 0, -0.03]}>
        <boxGeometry args={[0.72, 0.075, 0.34]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>

      {/* Twin Circular Braided Ring Handles */}
      <mesh position={[0, 0.44, 0.1]} castShadow>
        <torusGeometry args={[0.29, 0.038, 16, 40]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.035}
          roughness={0.8}
        />
      </mesh>
      <mesh position={[0, 0.44, -0.1]} castShadow>
        <torusGeometry args={[0.29, 0.038, 16, 40]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.035}
          roughness={0.8}
        />
      </mesh>

      {/* Hand-knotted sedge charm loop + OCOP QR Hangtag */}
      <QrHangtag3D position={[0.32, 0.2, 0.2]} rotation={[0, 0, -0.16]} />
    </group>
  )
}

/* ==========================================================================
   MODEL 4: THẢM MẶT TRỜI (tham-mat-troi)
   Concentric coiling sun placemats edged with multicolored beads
   ========================================================================== */
const BEAD_COLORS = ['#c84b3c', '#1f7a6e', '#e3b23c', '#4c3b78', '#d97236', '#2d5a2d']

function CoilingDisc({ radius = 0.88, trimColor = '#2d5a2d', beadCount = 36 }) {
  const coilTex = useMemo(() => getCoilingSunTextures(), [])
  const trimTex = useMemo(() => getBrocadeTrimTexture(trimColor, 16, 1), [trimColor])

  const beads = useMemo(() => {
    return Array.from({ length: beadCount }).map((_, idx) => {
      const ang = (idx / beadCount) * Math.PI * 2
      return {
        pos: [Math.cos(ang) * (radius + 0.048), Math.sin(ang) * (radius + 0.048), 0],
        color: BEAD_COLORS[idx % BEAD_COLORS.length]
      }
    })
  }, [beadCount, radius])

  return (
    <group>
      {/* Main Coiling Sun Disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.064, 56]} />
        <meshStandardMaterial
          map={coilTex.map}
          bumpMap={coilTex.bumpMap}
          bumpScale={0.05}
          roughness={0.87}
        />
      </mesh>

      {/* Raised Physical Spiral Coil Rings */}
      {[0.24, 0.46, 0.68].map((f, i) => (
        <mesh key={i} position={[0, 0, 0.032]}>
          <torusGeometry args={[radius * f, 0.014, 10, 48]} />
          <meshStandardMaterial
            color={i === 1 ? '#d96b38' : '#deb868'}
            roughness={0.85}
          />
        </mesh>
      ))}

      {/* Brocade Outer Rim */}
      <mesh castShadow>
        <torusGeometry args={[radius, 0.036, 14, 56]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>

      {/* Hand-Strung Perimeter Beads */}
      {beads.map((b, i) => (
        <mesh key={i} position={b.pos} castShadow>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color={b.color} roughness={0.42} metalness={0.08} />
        </mesh>
      ))}
    </group>
  )
}

export function ThamMatTroiModel({ trimColor = '#2d5a2d', scale = 1 }) {
  return (
    <group scale={scale} position={[0, 0.02, 0]}>
      {/* Primary Large Sun Trivet on gentle exhibition tilt */}
      <group position={[-0.14, 0.08, 0.06]} rotation={[-0.36, 0.14, 0]}>
        <CoilingDisc radius={0.86} trimColor={trimColor} beadCount={36} />
        <QrHangtag3D position={[0.78, -0.32, 0.08]} rotation={[0.3, 0, 0.2]} />
      </group>

      {/* Companion Medium Coaster resting flat beneath */}
      <group position={[0.42, -0.58, -0.22]} rotation={[-Math.PI / 2 + 0.06, 0, 0.4]}>
        <CoilingDisc radius={0.56} trimColor={trimColor} beadCount={24} />
      </group>
    </group>
  )
}

/* ==========================================================================
   FALLBACK MODEL: CUỘN CHIẾU CÓI PHÚ TÂN
   ========================================================================== */
export function FallbackRolledMatModel({ trimColor = '#2d5a2d', scale = 1 }) {
  const weave = useMemo(() => getBasketWeaveTextures(6, 6), [])
  const trimTex = useMemo(() => getBrocadeTrimTexture(trimColor, 10, 1), [trimColor])

  return (
    <group scale={scale} rotation={[0.15, -0.35, 0.22]}>
      {/* Rolled Sedge Mat Cylinder */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.26, 1.75, 36]} />
        <meshStandardMaterial
          map={weave.map}
          bumpMap={weave.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
        />
      </mesh>
      {/* Top & Bottom Brocade Selvedges */}
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.266, 0.266, 0.09, 36]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, -0.84, 0]}>
        <cylinderGeometry args={[0.266, 0.266, 0.09, 36]} />
        <meshStandardMaterial map={trimTex} roughness={0.82} />
      </mesh>
      {/* Center Tie Ribbon */}
      <mesh>
        <cylinderGeometry args={[0.272, 0.272, 0.14, 36]} />
        <meshStandardMaterial color={trimColor} roughness={0.78} />
      </mesh>
      <QrHangtag3D position={[0.28, -0.08, 0.12]} />
    </group>
  )
}

/**
 * Resolves product slug -> matching procedural 3D model + 3 spatial hotspot definitions.
 */
export function getProduct3DConfig(slug = '') {
  if (slug === 'coi-nang-ban-me' || slug === 'tui-xach-coi') {
    return {
      Component: CoiNangBanMeModel,
      defaultCamera: [0, 0.32, 3.85],
      shadowY: -0.72,
      hotspots: [
        {
          id: 'weave',
          num: '01',
          title: 'Mắt dệt cói già Phú Tân',
          desc: 'Đan lưới ô vuông 100% bằng tay từ cói nước mặn ven đầm Ô Loan, phơi 2–3 nắng tự nhiên, kiểm soát ẩm IoT ≤ 60% không hóa chất.',
          position: [-0.36, -0.14, 0.33],
          camPos: [-0.85, 0.05, 2.05],
          camTarget: [-0.25, -0.12, 0.2]
        },
        {
          id: 'brocade',
          num: '02',
          title: 'Viền thổ cẩm thủ công',
          desc: 'Bo miệng túi bằng dải thổ cẩm cảm hứng Đông Hồ – Chăm Pa, nâng thu nhập nghệ nhân HTX An Cư lên ~66.000₫/giờ.',
          position: [0.02, 0.39, 0.32],
          camPos: [0.15, 0.72, 2.05],
          camTarget: [0, 0.36, 0.2]
        },
        {
          id: 'qr',
          num: '03',
          title: 'Tem QR chống giả OCOP',
          desc: 'Mỗi chiếc túi gắn thẻ mã QR định danh lô phơi nắng, trạm IoT bảo quản và câu chuyện hộ nghệ nhân chế tác.',
          position: [0.42, 0.18, 0.35],
          camPos: [0.95, 0.3, 1.85],
          camTarget: [0.4, 0.18, 0.28]
        }
      ]
    }
  }

  if (slug === 'quat-coi-tho-cam' || slug === 'quat-coi') {
    return {
      Component: QuatCoiThoCamModel,
      defaultCamera: [0, 0.14, 3.65],
      shadowY: -0.92,
      hotspots: [
        {
          id: 'weave',
          num: '01',
          title: 'Nan cói già xếp tỏa 170°',
          desc: 'Các nan cói Phú Tân dẻo dai xếp tỏa đồng tâm, giữ nếp quạt bền chắc và tỏa hương cói nắng dịu nhẹ.',
          position: [-0.42, 0.15, 0.06],
          camPos: [-0.75, 0.25, 1.95],
          camTarget: [-0.3, 0.12, 0]
        },
        {
          id: 'brocade',
          num: '02',
          title: 'Viền chỉ thổ cẩm đại ngàn',
          desc: 'Khâu viền tay kết hợp bảng sắc Ê Đê – M\'nông (đỏ lửa, xanh rừng, vàng nắng) biểu trưng cho sự gắn kết bình an.',
          position: [0.68, 0.45, 0.06],
          camPos: [0.95, 0.65, 1.95],
          camTarget: [0.52, 0.38, 0]
        },
        {
          id: 'qr',
          num: '03',
          title: 'Tem QR chống giả OCOP',
          desc: 'Xác thực nguồn gốc làng nghề Phú Tân hơn 100 năm tuổi và thông số bảo quản chống mốc không hóa chất.',
          position: [0.18, -0.66, 0.08],
          camPos: [0.65, -0.48, 1.8],
          camTarget: [0.15, -0.62, 0.04]
        }
      ]
    }
  }

  if (
    slug === 'tui-ban-nguyet-serepok' ||
    slug === 'tui-deo-cheo-coi' ||
    slug === 'tui-ban-nguyet'
  ) {
    return {
      Component: TuiBanNguyetSerepokModel,
      defaultCamera: [0, 0.2, 3.75],
      shadowY: -0.86,
      hotspots: [
        {
          id: 'weave',
          num: '01',
          title: 'Nan cói tỏa sóng Sê-rê-pốk',
          desc: 'Đan xòe bán nguyệt phối cói mật ong và xanh rêu – ngọc đậm, tôn vinh dòng sông chảy ngược Tây Nguyên.',
          position: [-0.42, -0.18, 0.2],
          camPos: [-0.85, -0.05, 2.0],
          camTarget: [-0.32, -0.18, 0.1]
        },
        {
          id: 'brocade',
          num: '02',
          title: 'Viền bo & quai tròn đan tay',
          desc: 'Bo viền cong tỉ mỉ giữ phom bán nguyệt đứng dáng, chi trả 200.000₫ tiền công trực tiếp cho nghệ nhân.',
          position: [0.64, 0.54, 0.18],
          camPos: [0.95, 0.72, 2.0],
          camTarget: [0.48, 0.48, 0.1]
        },
        {
          id: 'qr',
          num: '03',
          title: 'Tem QR chống giả OCOP',
          desc: 'Quét mã QR để kiểm tra chứng nhận xuất xưởng HTX An Cư và hướng dẫn chăm sóc sợi cói tự nhiên.',
          position: [0.32, 0.42, 0.22],
          camPos: [0.75, 0.52, 1.85],
          camTarget: [0.28, 0.4, 0.16]
        }
      ]
    }
  }

  if (slug === 'tham-mat-troi' || slug === 'lot-noi-coi' || slug === 'tham-coi') {
    return {
      Component: ThamMatTroiModel,
      defaultCamera: [0, 0.28, 3.75],
      shadowY: -0.72,
      hotspots: [
        {
          id: 'weave',
          num: '01',
          title: 'Đan xoáy ốc Coiling tuần hoàn',
          desc: 'Tận dụng cói ngắn tuyển chọn đan xoáy ốc từ tâm theo mô hình kinh tế tuần hoàn 0% lãng phí tại Phú Tân.',
          position: [-0.22, 0.12, 0.14],
          camPos: [-0.55, 0.35, 1.95],
          camTarget: [-0.18, 0.1, 0.08]
        },
        {
          id: 'brocade',
          num: '02',
          title: 'Viền thổ cẩm & hạt cườm thủ công',
          desc: 'Viền ngoài khâu chỉ chắc chắn điểm 36 hạt cườm đa sắc như vầng hào quang mặt trời tụ sinh khí ấm no.',
          position: [-0.88, 0.32, 0.18],
          camPos: [-1.25, 0.52, 1.95],
          camTarget: [-0.75, 0.25, 0.1]
        },
        {
          id: 'qr',
          num: '03',
          title: 'Tem QR chống giả OCOP',
          desc: 'Đảm bảo cói tự nhiên chịu nhiệt tốt, không pha sợi nhựa PE/PP, truy xuất minh bạch lô sản xuất.',
          position: [0.62, -0.22, 0.22],
          camPos: [1.05, -0.05, 1.85],
          camTarget: [0.56, -0.2, 0.14]
        }
      ]
    }
  }

  return {
    Component: FallbackRolledMatModel,
    defaultCamera: [0, 0.28, 3.65],
    shadowY: -0.9,
    hotspots: [
      {
        id: 'weave',
        num: '01',
        title: 'Mắt dệt cói già Phú Tân',
        desc: 'Sợi cói ven đầm Ô Loan phơi đủ 2–3 nắng lớn, dẻo dai và thơm mùi nắng mộc tự nhiên.',
        position: [-0.1, 0.2, 0.28],
        camPos: [-0.6, 0.35, 1.95],
        camTarget: [0, 0.15, 0.1]
      },
      {
        id: 'brocade',
        num: '02',
        title: 'Viền thổ cẩm thủ công',
        desc: 'Bo mép dệt tay bền chắc theo kỹ thuật gia truyền hơn 100 năm của làng nghề Phú Tân.',
        position: [0.22, 0.72, 0.22],
        camPos: [0.75, 0.85, 1.95],
        camTarget: [0.15, 0.65, 0.1]
      },
      {
        id: 'qr',
        num: '03',
        title: 'Tem QR chống giả OCOP',
        desc: 'Tem xác thực nguồn gốc và quy trình chống mốc IoT LoRa – 4G an toàn.',
        position: [0.28, -0.08, 0.16],
        camPos: [0.85, 0.05, 1.85],
        camTarget: [0.25, -0.08, 0.1]
      }
    ]
  }
}
