import { useEffect, useRef } from 'react'
import { subscribeScrollVelocity } from './scrollVelocityBus'

/**
 * Sparse handcrafted sedge stalks, dried tassels, and warm sunlit motes
 * arranged carefully along the outer viewport margins so they never obstruct
 * center copy or call-to-action buttons.
 */
const REED_PARTICLES = [
  {
    id: 'reed-left-1',
    type: 'stalk',
    left: '2.4%',
    topPct: 18,
    size: 54,
    depth: 0.72,
    baseRot: 14,
    bendFactor: 0.68,
    swayAmp: 3.8,
    swayFreq: 0.65,
    phase: 0.4,
    opacity: 0.34,
    mobile: true
  },
  {
    id: 'tassel-right-1',
    type: 'tassel',
    left: '93.5%',
    topPct: 26,
    size: 46,
    depth: 1.05,
    baseRot: -18,
    bendFactor: -0.82,
    swayAmp: 4.5,
    swayFreq: 0.78,
    phase: 1.7,
    opacity: 0.36,
    mobile: true
  },
  {
    id: 'sun-left-1',
    type: 'mote',
    left: '6.8%',
    topPct: 48,
    size: 16,
    depth: 0.48,
    baseRot: 0,
    bendFactor: 0.2,
    swayAmp: 5.2,
    swayFreq: 0.52,
    phase: 2.6,
    opacity: 0.46,
    mobile: true
  },
  {
    id: 'reed-right-2',
    type: 'stalk-short',
    left: '91.2%',
    topPct: 68,
    size: 48,
    depth: 0.88,
    baseRot: -26,
    bendFactor: 0.74,
    swayAmp: 3.4,
    swayFreq: 0.62,
    phase: 3.9,
    opacity: 0.32,
    mobile: false
  },
  {
    id: 'tassel-left-2',
    type: 'tassel',
    left: '3.6%',
    topPct: 79,
    size: 42,
    depth: 1.18,
    baseRot: 22,
    bendFactor: -0.78,
    swayAmp: 4.2,
    swayFreq: 0.72,
    phase: 5.1,
    opacity: 0.3,
    mobile: false
  },
  {
    id: 'sun-right-2',
    type: 'mote',
    left: '95.2%',
    topPct: 86,
    size: 13,
    depth: 0.56,
    baseRot: 0,
    bendFactor: 0.15,
    swayAmp: 4.8,
    swayFreq: 0.58,
    phase: 0.9,
    opacity: 0.42,
    mobile: true
  },
  {
    id: 'reed-left-3',
    type: 'stalk-short',
    left: '7.5%',
    topPct: 92,
    size: 38,
    depth: 0.94,
    baseRot: -12,
    bendFactor: 0.62,
    swayAmp: 3.1,
    swayFreq: 0.7,
    phase: 4.4,
    opacity: 0.26,
    mobile: false
  }
]

function ReedGraphic({ type }) {
  if (type === 'stalk') {
    return (
      <svg viewBox="0 0 44 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M22 116 C 17 82, 26 48, 30 6"
          stroke="#9e7f47"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        <path
          d="M21 88 C 12 72, 8 58, 6 42"
          stroke="#2d5a2d"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
        <path
          d="M25 56 C 32 42, 37 30, 40 16"
          stroke="#c9a96e"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <ellipse cx="30" cy="7" rx="2.4" ry="4.5" fill="#d4a574" fillOpacity="0.65" />
      </svg>
    )
  }

  if (type === 'stalk-short') {
    return (
      <svg viewBox="0 0 40 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M26 92 C 20 64, 16 38, 12 8"
          stroke="#3d6f3d"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeOpacity="0.78"
        />
        <path
          d="M20 58 C 28 45, 32 34, 35 20"
          stroke="#c9a96e"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="8" r="2.2" fill="#c9a96e" fillOpacity="0.75" />
      </svg>
    )
  }

  if (type === 'tassel') {
    // Dried sedge seed plume (bông lát khô)
    return (
      <svg viewBox="0 0 56 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M28 80 C 27 58, 28 42, 29 22" stroke="#a68144" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M28 32 C 18 22, 12 14, 9 8" stroke="#c9a96e" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M28 28 C 22 18, 19 11, 18 4" stroke="#d4a574" strokeWidth="1.05" strokeLinecap="round" />
        <path d="M29 28 C 36 18, 41 12, 46 8" stroke="#c9a96e" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M29 36 C 39 28, 44 22, 49 17" stroke="#b69155" strokeWidth="1" strokeLinecap="round" />
        <circle cx="9" cy="8" r="2" fill="#d4a574" fillOpacity="0.8" />
        <circle cx="18" cy="4" r="2.2" fill="#c9a96e" fillOpacity="0.85" />
        <circle cx="29" cy="14" r="2.5" fill="#e0be84" fillOpacity="0.85" />
        <circle cx="46" cy="8" r="2" fill="#d4a574" fillOpacity="0.8" />
        <circle cx="49" cy="17" r="1.8" fill="#c9a96e" fillOpacity="0.72" />
      </svg>
    )
  }

  // Warm golden sunlight mote (đốm nắng vàng ấm)
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="floatingSunMoteGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3ce" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#c9a96e" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#c9a96e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#floatingSunMoteGrad)" />
    </svg>
  )
}

/**
 * FloatingReedField — "Sợi Cói & Hạt Nắng Bay Theo Quán Tính Kéo"
 *
 * Ultra-lightweight fixed SVG layer listening to live inertial scroll velocity
 * from `window.__chieuNauLenis`. Fast swipes tilt, gently bend, and sweep
 * sedge fibers at varied parallax depths; at rest, they sway peacefully like a
 * coastal Phú Yên sedge meadow breeze.
 */
export default function FloatingReedField() {
  const itemRefs = useRef([])
  const stateRef = useRef(
    REED_PARTICLES.map((p) => ({
      offsetY: 0,
      offsetX: 0,
      driftY: (p.topPct / 100) * 100 // percentage baseline
    }))
  )

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const mobileQuery = window.matchMedia('(max-width: 767px)')

    const unsubscribe = subscribeScrollVelocity(({ velocity, time, deltaTime }) => {
      const isMobile = mobileQuery.matches
      const dtScale = Math.min(deltaTime, 48) / 16.67
      const vh = window.innerHeight || 800
      const wrapSpan = vh + 180
      const motionScale = isMobile ? 0.55 : 1

      REED_PARTICLES.forEach((p, idx) => {
        const el = itemRefs.current[idx]
        if (!el) return
        if (isMobile && !p.mobile) return

        const st = stateRef.current[idx]
        // Accumulate vertical inertial parallax drift opposite to scroll direction
        st.offsetY -= velocity * p.depth * 1.15 * motionScale * dtScale

        // Wrap smoothly outside viewport bounds so reeds loop continuously across long pages
        const baseY = (p.topPct / 100) * vh
        let currentY = baseY + st.offsetY
        if (currentY < -110) {
          st.offsetY += wrapSpan
          currentY += wrapSpan
        } else if (currentY > vh + 90) {
          st.offsetY -= wrapSpan
          currentY -= wrapSpan
        }

        // Ambient gentle wind sway when velocity settles near 0
        const windWave = Math.sin(time * p.swayFreq + p.phase)
        const windCos = Math.cos(time * (p.swayFreq * 0.7) + p.phase)

        // Dynamic velocity bend: tilt + slight flex in the slipstream
        const velBend = Math.max(-22, Math.min(22, velocity * p.bendFactor * motionScale))
        const velSkew = Math.max(-10, Math.min(10, velocity * 0.24 * p.depth * motionScale))
        const swayX = windWave * p.swayAmp * 1.9 * motionScale + Math.max(-14, Math.min(14, velocity * (p.bendFactor * 0.35)))
        const swayY = windCos * p.swayAmp * 1.3 * motionScale
        const rot = p.baseRot + windWave * p.swayAmp + velBend

        const translateY = currentY - baseY + swayY
        el.style.transform = `translate3d(${swayX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) skewX(${velSkew.toFixed(2)}deg)`
      })
    })

    return () => unsubscribe()
  }, [])

  return (
    <div className="floating-reed-field" aria-hidden="true">
      {REED_PARTICLES.map((p, idx) => (
        <div
          key={p.id}
          ref={(el) => {
            itemRefs.current[idx] = el
          }}
          className={`floating-reed-item ${!p.mobile ? 'floating-reed-item--desktop-only' : ''} ${
            p.type === 'mote' ? 'floating-reed-item--mote' : ''
          }`}
          style={{
            left: p.left,
            top: `${p.topPct}%`,
            width: `${p.size}px`,
            opacity: p.opacity
          }}
        >
          <ReedGraphic type={p.type} />
        </div>
      ))}
    </div>
  )
}
