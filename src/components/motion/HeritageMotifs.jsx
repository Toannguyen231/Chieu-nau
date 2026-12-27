import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Top golden sedge-thread scroll progress indicator across public pages.
 */
export function ScrollProgressThread() {
  const barRef = useRef(null)

  useEffect(() => {
    const el = barRef.current
    if (!el) return

    const update = () => {
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      el.style.transform = `scaleX(${progress})`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div className="scroll-thread-track" aria-hidden="true">
      <div className="scroll-thread-bar" ref={barRef} />
    </div>
  )
}

/**
 * Continuous vertical golden sedge fiber SVG that "weaves" (draws) itself down the page as the user scrolls.
 */
export function WovenScrollThread() {
  const pathRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const path = pathRef.current
    const container = containerRef.current
    if (!path || !container) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const length = path.getTotalLength()
    path.style.strokeDasharray = `${length}`
    path.style.strokeDashoffset = prefersReduced ? '0' : `${length}`

    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9
        }
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div className="woven-scroll-thread" ref={containerRef} aria-hidden="true">
      <svg viewBox="0 0 120 1200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sedgeThreadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c9a96e" stopOpacity="0.15" />
            <stop offset="30%" stopColor="#c9a96e" stopOpacity="0.6" />
            <stop offset="70%" stopColor="#2d5a2d" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#d4a574" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          d="M 60 0 C 110 120, 15 240, 62 360 C 108 480, 18 600, 64 720 C 108 840, 20 960, 60 1080 C 82 1140, 56 1175, 60 1200"
          fill="none"
          stroke="url(#sedgeThreadGrad)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

/* --- Handcrafted Heritage SVG Motifs --- */

function CoilingSunSVG() {
  return (
    <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="130" cy="130" r="118" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 8" />
      <circle cx="130" cy="130" r="96" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="130" cy="130" r="74" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 6" />
      <circle cx="130" cy="130" r="52" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="130" cy="130" r="30" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="130" cy="130" r="11" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.2" />
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i * 360) / 16
        return (
          <g key={i} transform={`rotate(${angle} 130 130)`}>
            <line x1="130" y1="12" x2="130" y2="34" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <polygon points="130,42 134,52 130,62 126,52" fill="currentColor" fillOpacity="0.28" />
          </g>
        )
      })}
    </svg>
  )
}

function BasketWeaveDiamondSVG() {
  return (
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="currentColor" strokeWidth="1.3">
        <polygon points="120,14 226,120 120,226 14,120" />
        <polygon points="120,38 202,120 120,202 38,120" strokeDasharray="5 5" />
        <polygon points="120,64 176,120 120,176 64,120" />
        <polygon points="120,90 150,120 120,150 90,120" fill="currentColor" fillOpacity="0.16" />
        <line x1="67" y1="67" x2="173" y2="173" strokeOpacity="0.55" />
        <line x1="173" y1="67" x2="67" y2="173" strokeOpacity="0.55" />
        <line x1="120" y1="14" x2="120" y2="226" strokeOpacity="0.35" />
        <line x1="14" y1="120" x2="226" y2="120" strokeOpacity="0.35" />
      </g>
    </svg>
  )
}

function SedgeStalksSVG() {
  return (
    <svg viewBox="0 0 220 320" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M110 310 C 102 220, 74 140, 32 34" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M114 310 C 118 210, 126 130, 118 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M118 310 C 138 228, 168 152, 198 56" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M98 255 C 62 215, 36 175, 16 118" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" strokeLinecap="round" />
      <path d="M132 246 C 164 202, 186 168, 206 118" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" strokeLinecap="round" />
      <circle cx="32" cy="34" r="4" fill="currentColor" fillOpacity="0.45" />
      <circle cx="118" cy="18" r="5" fill="currentColor" fillOpacity="0.45" />
      <circle cx="198" cy="56" r="4" fill="currentColor" fillOpacity="0.45" />
    </svg>
  )
}

function LagoonWavesSVG() {
  return (
    <svg viewBox="0 0 420 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 30 Q 35 8, 70 30 T 140 30 T 210 30 T 280 30 T 350 30 T 420 30" stroke="currentColor" strokeWidth="1.6" />
      <path d="M0 58 Q 35 36, 70 58 T 140 58 T 210 58 T 280 58 T 350 58 T 420 58" stroke="currentColor" strokeWidth="1.3" strokeDasharray="6 6" />
      <path d="M0 86 Q 35 64, 70 86 T 140 86 T 210 86 T 280 86 T 350 86 T 420 86" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65" />
    </svg>
  )
}

/**
 * Scroll-scrubbed floating heritage SVG motifs placed subtly inside sections.
 * Variants: 'sun-weave' | 'lagoon-waves' | 'cham-floral' | 'iot-waves'
 */
export function HeritageMotifLayer({ variant = 'sun-weave', dark = false }) {
  const layerRef = useRef(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const parentSection = layer.parentElement || layer

    const ctx = gsap.context(() => {
      layer.querySelectorAll('[data-scrub-rotate]').forEach((el) => {
        const deg = Number(el.dataset.scrubRotate) || 90
        const yMove = Number(el.dataset.scrubY) || -70
        gsap.fromTo(
          el,
          { rotate: -deg * 0.35, y: -yMove * 0.5 },
          {
            rotate: deg,
            y: yMove,
            ease: 'none',
            scrollTrigger: {
              trigger: parentSection,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1
            }
          }
        )
      })

      layer.querySelectorAll('[data-scrub-drift-x]').forEach((el) => {
        const xMove = Number(el.dataset.scrubDriftX) || 80
        const yMove = Number(el.dataset.scrubY) || -40
        gsap.fromTo(
          el,
          { x: -xMove * 0.5, y: -yMove * 0.4 },
          {
            x: xMove * 0.5,
            y: yMove,
            ease: 'none',
            scrollTrigger: {
              trigger: parentSection,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2
            }
          }
        )
      })
    }, layerRef)

    return () => ctx.revert()
  }, [variant])

  const toneClass = dark ? 'motif-layer--dark' : 'motif-layer--light'

  return (
    <div className={`heritage-motif-layer ${toneClass}`} ref={layerRef} aria-hidden="true">
      {variant === 'sun-weave' && (
        <>
          <div className="motif-item motif-pos-top-right motif-size-lg" data-scrub-rotate="125" data-scrub-y="-90">
            <CoilingSunSVG />
          </div>
          <div className="motif-item motif-pos-bottom-left motif-size-md" data-scrub-rotate="-75" data-scrub-y="75">
            <BasketWeaveDiamondSVG />
          </div>
        </>
      )}

      {variant === 'lagoon-waves' && (
        <>
          <div className="motif-item motif-pos-top-left motif-size-wide" data-scrub-drift-x="130" data-scrub-y="-35">
            <LagoonWavesSVG />
          </div>
          <div className="motif-item motif-pos-bottom-right motif-size-tall" data-scrub-rotate="24" data-scrub-y="-110">
            <SedgeStalksSVG />
          </div>
        </>
      )}

      {variant === 'cham-floral' && (
        <>
          <div className="motif-item motif-pos-mid-left motif-size-md" data-scrub-rotate="95" data-scrub-y="-85">
            <BasketWeaveDiamondSVG />
          </div>
          <div className="motif-item motif-pos-bottom-right motif-size-lg" data-scrub-rotate="-110" data-scrub-y="65">
            <CoilingSunSVG />
          </div>
        </>
      )}

      {variant === 'iot-waves' && (
        <>
          <div className="motif-item motif-pos-top-right motif-size-wide" data-scrub-drift-x="-120" data-scrub-y="-40">
            <LagoonWavesSVG />
          </div>
          <div className="motif-item motif-pos-bottom-left motif-size-md" data-scrub-rotate="140" data-scrub-y="-70">
            <CoilingSunSVG />
          </div>
        </>
      )}
    </div>
  )
}
