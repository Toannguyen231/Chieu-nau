import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import {
  Check,
  Cube,
  Gift,
  Package,
  ShoppingBag,
  Sparkle,
  X
} from '@phosphor-icons/react'
import StudioLighting from './StudioLighting'
import {
  CoiNangBanMeModel,
  QuatCoiThoCamModel,
  ThamMatTroiModel,
  TuiBanNguyetSerepokModel
} from './ProductModels3D'
import {
  drawGoldFoilCanvas,
  getBasketWeaveTextures,
  getBrocadeTrimTexture,
  getKraftPaperTexture
} from './proceduralCraftTextures'
import { getAdaptiveDpr, prefersReducedMotion, useCanvasVisibility } from './webglSupport'
import { giftSets } from '../../data/products'
import { useCart } from '../../contexts/CartContext'
import { playWoodTap } from '../../utils/audioEffects'

const GIFT_TIERS = [
  {
    key: 'an-yen',
    shortName: 'An Yên',
    giftSetId: 103,
    trimColor: '#2d5a2d'
  },
  {
    key: 'thanh-lich',
    shortName: 'Thanh Lịch',
    giftSetId: 101,
    trimColor: '#c9a96e'
  },
  {
    key: 'tron-day',
    shortName: 'Trọn Đầy',
    giftSetId: 102,
    trimColor: '#9e3226'
  }
]

const SAMPLE_COMPANIES = ['CHIẾU NẪU CORP', 'FPT SOFTWARE', 'VIETCOMBANK', 'SIX SENSES']

function GiftBoxScene({ isOpen, tierKey, lidTex, cardTex, onToggleOpen }) {
  const kraftTex = useMemo(() => getKraftPaperTexture(), [])
  const sedgeWeave = useMemo(() => getBasketWeaveTextures(6, 2), [])
  const trimColor =
    GIFT_TIERS.find((t) => t.key === tierKey)?.trimColor || '#2d5a2d'
  const brocadeTex = useMemo(() => getBrocadeTrimTexture(trimColor, 10, 1), [trimColor])

  const lidPivotRef = useRef(null)
  const itemsLiftRef = useRef(null)
  const itemsSpinRef = useRef(null)
  const boxGroupRef = useRef(null)

  const animRef = useRef({ progress: 0 })
  const reduced = useMemo(() => prefersReducedMotion(), [])

  useFrame((_, delta) => {
    const target = isOpen ? 1 : 0
    const speed = reduced ? 1 : 1 - Math.pow(0.018, Math.min(delta, 0.05))
    animRef.current.progress += (target - animRef.current.progress) * speed
    const p = animRef.current.progress

    // Smoothly hinge lid open backward around rear edge (-105 deg)
    if (lidPivotRef.current) {
      lidPivotRef.current.rotation.x = -p * 1.84
    }

    // Levitate & scale miniature handcrafted items out of the box when opened
    if (itemsLiftRef.current) {
      itemsLiftRef.current.position.y = -0.08 + p * 0.68
      const s = 0.55 + p * 0.45
      itemsLiftRef.current.scale.setScalar(s)
      itemsLiftRef.current.visible = p > 0.03
    }

    // Gentle exhibition showcase spin on floating artisan items
    if (itemsSpinRef.current && isOpen && !reduced) {
      itemsSpinRef.current.rotation.y += Math.min(delta, 0.05) * 0.42
    }
  })

  const W = 2.26
  const D = 1.66
  const H = 0.66
  const wall = 0.065

  return (
    <>
      <StudioLighting mode="morning" />

      <group ref={boxGroupRef} position={[0, -0.28, 0.08]}>
        {/* ─── ECO KRAFT BOX BASE (Hollow interior with sedge nest) ─── */}
        <group
          onClick={(e) => {
            e.stopPropagation()
            onToggleOpen?.()
          }}
        >
          {/* Bottom Floor */}
          <mesh position={[0, -H / 2 + wall / 2, 0]} receiveShadow>
            <boxGeometry args={[W, wall, D]} />
            <meshStandardMaterial map={kraftTex} roughness={0.9} />
          </mesh>
          {/* Front & Back Kraft Walls */}
          <mesh position={[0, 0, D / 2 - wall / 2]} castShadow receiveShadow>
            <boxGeometry args={[W, H, wall]} />
            <meshStandardMaterial map={kraftTex} roughness={0.89} />
          </mesh>
          <mesh position={[0, 0, -D / 2 + wall / 2]} castShadow receiveShadow>
            <boxGeometry args={[W, H, wall]} />
            <meshStandardMaterial map={kraftTex} roughness={0.89} />
          </mesh>
          {/* Left & Right Kraft Walls */}
          <mesh position={[-W / 2 + wall / 2, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[wall, H, D - wall * 2]} />
            <meshStandardMaterial map={kraftTex} roughness={0.89} />
          </mesh>
          <mesh position={[W / 2 - wall / 2, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[wall, H, D - wall * 2]} />
            <meshStandardMaterial map={kraftTex} roughness={0.89} />
          </mesh>

          {/* Inner Woven Sedge Cushioning Bed & Forest Velvet Liner */}
          <mesh position={[0, -0.14, 0]} receiveShadow>
            <boxGeometry args={[W - wall * 2.1, 0.22, D - wall * 2.1]} />
            <meshStandardMaterial
              map={sedgeWeave.map}
              bumpMap={sedgeWeave.bumpMap}
              bumpScale={0.035}
              color="#e5cda0"
              roughness={0.92}
            />
          </mesh>

          {/* Exterior Woven Sedge & Brocade Belly Band on Base */}
          <mesh position={[0, -0.02, D / 2 + 0.005]}>
            <boxGeometry args={[0.52, H - 0.04, 0.015]} />
            <meshStandardMaterial map={brocadeTex} roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <boxGeometry args={[W + 0.016, 0.16, D + 0.016]} />
            <meshStandardMaterial
              map={sedgeWeave.map}
              bumpMap={sedgeWeave.bumpMap}
              bumpScale={0.03}
              roughness={0.86}
            />
          </mesh>

          {/* Brass Seal Clasp on Front of Base */}
          <mesh position={[0, 0.02, D / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.025, 24]} />
            <meshStandardMaterial color="#c9a96e" roughness={0.34} metalness={0.72} />
          </mesh>
        </group>

        {/* ─── HINGED 3D LID WITH LIVE GOLD-FOIL CORPORATE PLAQUE ─── */}
        <group ref={lidPivotRef} position={[0, H / 2, -D / 2]}>
          <group
            position={[0, 0.06, D / 2]}
            onClick={(e) => {
              e.stopPropagation()
              onToggleOpen?.()
            }}
          >
            {/* Lid Top Plate */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[W + 0.08, 0.11, D + 0.08]} />
              <meshStandardMaterial map={kraftTex} roughness={0.88} />
            </mesh>
            {/* Lid Rim Lip */}
            <mesh position={[0, -0.08, (D + 0.08) / 2 - 0.025]}>
              <boxGeometry args={[W + 0.08, 0.12, 0.05]} />
              <meshStandardMaterial map={kraftTex} roughness={0.88} />
            </mesh>
            <mesh position={[-((W + 0.08) / 2 - 0.025), -0.08, 0]}>
              <boxGeometry args={[0.05, 0.12, D + 0.02]} />
              <meshStandardMaterial map={kraftTex} roughness={0.88} />
            </mesh>
            <mesh position={[((W + 0.08) / 2 - 0.025), -0.08, 0]}>
              <boxGeometry args={[0.05, 0.12, D + 0.02]} />
              <meshStandardMaterial map={kraftTex} roughness={0.88} />
            </mesh>

            {/* Woven Sedge & Brocade Cross-Ribbon on Lid */}
            <mesh position={[0, 0.008, 0]}>
              <boxGeometry args={[0.54, 0.115, D + 0.095]} />
              <meshStandardMaterial map={brocadeTex} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.006, 0]}>
              <boxGeometry args={[W + 0.095, 0.114, 0.34]} />
              <meshStandardMaterial
                map={sedgeWeave.map}
                bumpMap={sedgeWeave.bumpMap}
                bumpScale={0.028}
                roughness={0.85}
              />
            </mesh>

            {/* Live Gold-Foil Embossed Corporate Name Plaque on Lid */}
            <mesh position={[0, 0.068, 0]} castShadow>
              <boxGeometry args={[1.42, 0.024, 0.74]} />
              <meshStandardMaterial color="#c9a96e" roughness={0.38} metalness={0.68} />
            </mesh>
            <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.36, 0.68]} />
              <meshStandardMaterial
                map={lidTex}
                roughness={0.42}
                metalness={0.28}
              />
            </mesh>
          </group>
        </group>

        {/* ─── LEVITATING MINIATURE ARTISAN ITEMS + PERSONALIZED CARD ─── */}
        <group ref={itemsLiftRef} position={[0, -0.08, 0.05]}>
          {/* Personalized Inner Greeting Card (always faces viewer cleanly) */}
          <group position={[0, -0.14, 0.44]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.08, 0.56, 0.02]} />
              <meshStandardMaterial color="#c9a96e" roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <planeGeometry args={[1.04, 0.52]} />
              <meshStandardMaterial map={cardTex} roughness={0.78} />
            </mesh>
          </group>

          {/* Rotating Miniature Craft Ensemble per Selected Gift Set Tier */}
          <group ref={itemsSpinRef} position={[0, 0.16, -0.1]}>
            {tierKey === 'an-yen' && (
              <>
                <group position={[-0.44, 0.04, 0]}>
                  <CoiNangBanMeModel trimColor="#2d5a2d" scale={0.42} />
                </group>
                <group position={[0.46, 0.14, 0.04]} rotation={[0, -0.25, 0]}>
                  <QuatCoiThoCamModel trimColor="#2d5a2d" scale={0.46} />
                </group>
              </>
            )}

            {tierKey === 'thanh-lich' && (
              <>
                <group position={[-0.42, -0.02, 0]}>
                  <TuiBanNguyetSerepokModel trimColor="#c9a96e" scale={0.44} />
                </group>
                <group position={[0.48, 0.14, 0.05]} rotation={[0, -0.28, 0]}>
                  <QuatCoiThoCamModel trimColor="#c9a96e" scale={0.46} />
                </group>
              </>
            )}

            {tierKey === 'tron-day' && (
              <>
                <group position={[-0.46, 0.04, 0]}>
                  <CoiNangBanMeModel trimColor="#9e3226" scale={0.39} />
                </group>
                <group position={[0.44, 0.08, 0.04]}>
                  <ThamMatTroiModel trimColor="#9e3226" scale={0.43} />
                </group>
              </>
            )}
          </group>
        </group>
      </group>

      <ContactShadows
        position={[0, -0.64, 0]}
        opacity={0.36}
        scale={5.4}
        blur={2.5}
        far={2.8}
        resolution={256}
        color="#2a2012"
      />

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={2.4}
        maxDistance={5.2}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI * 0.47}
        enableDamping
        dampingFactor={0.07}
      />
    </>
  )
}

export default function B2BGiftBox3D({ onFallback }) {
  const stageRef = useRef(null)
  const isVisible = useCanvasVisibility(stageRef, '120px')
  const { addToCart } = useCart()

  const [isOpen, setIsOpen] = useState(false)
  const [tierKey, setTierKey] = useState('thanh-lich')
  const [companyName, setCompanyName] = useState('CHIẾU NẪU CORP')
  const [addedToast, setAddedToast] = useState(false)

  // Persistent offscreen canvases for 0ms real-time gold-foil engraving updates
  const { lidCanvas, lidTex, cardCanvas, cardTex } = useMemo(() => {
    const lCanvas = document.createElement('canvas')
    lCanvas.width = 1024
    lCanvas.height = 512
    drawGoldFoilCanvas(lCanvas, 'CHIẾU NẪU CORP', 'lid')
    const lTex = new THREE.CanvasTexture(lCanvas)
    lTex.colorSpace = THREE.SRGBColorSpace
    lTex.anisotropy = 4

    const cCanvas = document.createElement('canvas')
    cCanvas.width = 1024
    cCanvas.height = 512
    drawGoldFoilCanvas(cCanvas, 'CHIẾU NẪU CORP', 'card')
    const cTex = new THREE.CanvasTexture(cCanvas)
    cTex.colorSpace = THREE.SRGBColorSpace
    cTex.anisotropy = 4

    return { lidCanvas: lCanvas, lidTex: lTex, cardCanvas: cCanvas, cardTex: cTex }
  }, [])

  // Redraw gold-foil textures live whenever user edits companyName
  useEffect(() => {
    drawGoldFoilCanvas(lidCanvas, companyName, 'lid')
    lidTex.needsUpdate = true
    drawGoldFoilCanvas(cardCanvas, companyName, 'card')
    cardTex.needsUpdate = true
  }, [companyName, lidCanvas, lidTex, cardCanvas, cardTex])

  useEffect(() => {
    return () => {
      lidTex.dispose()
      cardTex.dispose()
    }
  }, [lidTex, cardTex])

  const activeTier = GIFT_TIERS.find((t) => t.key === tierKey) || GIFT_TIERS[1]
  const activeGiftSet =
    giftSets.find((g) => g.id === activeTier.giftSetId) || giftSets[0]

  const handleToggleBox = () => {
    playWoodTap()
    setIsOpen((prev) => !prev)
  }

  const handleSelectTier = (key) => {
    playWoodTap()
    setTierKey(key)
    // Open lid automatically so corporate buyer immediately sees the new gift ensemble inside
    if (!isOpen) setIsOpen(true)
  }

  const handleAddCustomBox = () => {
    playWoodTap()
    const cleanBrand = (companyName || 'CHIẾU NẪU CORP').trim()
    addToCart({
      id: activeGiftSet.id,
      name: `${activeGiftSet.name} (Khắc: ${cleanBrand})`,
      price: activeGiftSet.price,
      image: activeGiftSet.image,
      slug: activeGiftSet.slug
    })
    setAddedToast(true)
    setTimeout(() => setAddedToast(false), 2600)
  }

  return (
    <div className="b2b-3d-atelier" ref={stageRef}>
      {/* Left: Interactive 3D Unboxing & Foil Embossing Stage */}
      <div className="b2b-3d-stage">
        <div className="b2b-3d-stage-top">
          <span className="p3d-pill-badge">
            <Cube size={15} weight="duotone" color="#2d5a2d" />
            <span>Hộp quà 3D tương tác • Xoay & bấm để mở</span>
          </span>
          <span className="p3d-pill-badge" style={{ color: '#8b6529' }}>
            <Sparkle size={14} weight="fill" color="#c9a96e" />
            <span>Ép kim vàng đồng Live</span>
          </span>
        </div>

        <div className="p3d-canvas-wrap">
          <Canvas
            dpr={getAdaptiveDpr()}
            frameloop={isVisible ? 'always' : 'never'}
            camera={{
              position:
                typeof window !== 'undefined' && window.innerWidth < 640
                  ? [0, 2.25, 4.55]
                  : [0, 2.05, 3.95],
              fov: 38
            }}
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
            <GiftBoxScene
              isOpen={isOpen}
              tierKey={tierKey}
              lidTex={lidTex}
              cardTex={cardTex}
              onToggleOpen={handleToggleBox}
            />
          </Canvas>
        </div>

        <div className="b2b-3d-stage-bottom">
          <button type="button" className="b2b-unbox-btn" onClick={handleToggleBox}>
            {isOpen ? <Package size={17} weight="duotone" /> : <Gift size={17} weight="duotone" />}
            <span>{isOpen ? 'Đóng nắp hộp quà' : 'Mở hộp quà 3D'}</span>
          </button>
        </div>
      </div>

      {/* Right: Corporate Personalization Atelier Controls */}
      <div className="b2b-3d-panel">
        <div>
          <span className="b2b-3d-kicker">
            <Sparkle size={14} weight="duotone" />
            Xưởng Thiết Kế Quà Tặng B2B
          </span>
          <h3 className="b2b-3d-title">Trải Nghiệm Hộp Quà 3D Cá Nhân Hóa</h3>
          <p className="b2b-3d-desc">
            Nhập tên doanh nghiệp để xem trước nhãn ép kim vàng đồng trên nắp hộp sinh thái và thiệp nghệ nhân bên trong.
          </p>
        </div>

        {/* Step 1: Corporate Name Live Foil Engraving */}
        <div className="b2b-engrave-field">
          <label htmlFor="b2b-company-input">
            <span>Tên doanh nghiệp của bạn</span>
            <small style={{ color: 'var(--text-light)', fontWeight: 500 }}>
              {(companyName || '').length}/28 ký tự
            </small>
          </label>
          <div className="b2b-engrave-input-wrap">
            <input
              id="b2b-company-input"
              type="text"
              maxLength={28}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="VD: CHIẾU NẪU CORP"
            />
            {companyName && (
              <button
                type="button"
                onClick={() => setCompanyName('')}
                aria-label="Xóa tên doanh nghiệp"
                style={{
                  position: 'absolute',
                  right: 8,
                  background: 'none',
                  border: 0,
                  color: '#888',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  padding: 4
                }}
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </div>
          <div className="b2b-engrave-samples">
            {SAMPLE_COMPANIES.map((sample) => (
              <button
                key={sample}
                type="button"
                className={`b2b-sample-chip ${companyName === sample ? 'is-active' : ''}`}
                onClick={() => {
                  playWoodTap()
                  setCompanyName(sample)
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Gift Tier Selector */}
        <div className="b2b-engrave-field">
          <label>
            <span>Chọn cấu trúc bộ quà bên trong</span>
          </label>
          <div className="b2b-tier-grid" role="radiogroup" aria-label="Chọn bộ quà doanh nghiệp">
            {GIFT_TIERS.map((tier) => {
              const gs = giftSets.find((g) => g.id === tier.giftSetId)
              const active = tierKey === tier.key
              return (
                <button
                  key={tier.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`b2b-tier-btn ${active ? 'is-active' : ''}`}
                  onClick={() => handleSelectTier(tier.key)}
                >
                  <strong>{tier.shortName}</strong>
                  <small>{gs?.priceDisplay}</small>
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected Set Summary */}
        <div className="b2b-set-summary">
          <strong style={{ color: 'var(--primary-dark)' }}>{activeGiftSet.name}</strong>
          <ul>
            {activeGiftSet.items.map((it, i) => (
              <li key={i}>• {it}</li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="b2b-3d-actions">
          <button
            type="button"
            className="btn-primary-action"
            style={{ flex: 1, minWidth: '200px', cursor: 'pointer' }}
            onClick={handleAddCustomBox}
          >
            {addedToast ? (
              <>
                <Check size={18} weight="bold" />
                <span>Đã thêm mẫu hộp vào giỏ</span>
              </>
            ) : (
              <>
                <ShoppingBag size={18} weight="duotone" />
                <span>Đặt mẫu hộp này ({activeGiftSet.priceDisplay})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
