import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * ShuttleLoomTrack — "Con Thoi Gỗ Lướt Ngang Khung Cửi Theo Tiến Độ Cuộn"
 *
 * A refined, handcrafted SVG loom bar with taut warp lines and a carved wooden
 * shuttle (con thoi gỗ) carrying a golden sedge bobbin. Scrubbed smoothly back
 * and forth across the loom as the user progresses through the parent craft
 * journey container, weaving an expanding golden weft thread behind each pass.
 */
export function ShuttleLoomTrack({ triggerRef, activeStep = 0, totalSteps = 5, stepTitle = '' }) {
  const trackRef = useRef(null)
  const shuttleRef = useRef(null)
  const threadRef = useRef(null)
  const railRef = useRef(null)

  useEffect(() => {
    const track = trackRef.current
    const shuttle = shuttleRef.current
    const thread = threadRef.current
    const rail = railRef.current
    const triggerEl = triggerRef?.current || track

    if (!track || !shuttle || !rail || !triggerEl) return

    const mm = gsap.matchMedia()

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { reduced } = context.conditions
        if (reduced) {
          gsap.set(shuttle, { x: 0 })
          if (thread) gsap.set(thread, { scaleX: 1 })
          return
        }

        let lastDir = 1

        ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top 72%',
          end: 'bottom 45%',
          scrub: 0.45,
          onUpdate: (self) => {
            const p = self.progress // 0 -> 1 across all 5 craft steps
            // 2.5 smooth loom passes (oscillates left -> right -> left -> right -> left -> right)
            const passes = 2.5
            const rawWave = (1 - Math.cos(p * Math.PI * 2 * passes)) * 0.5 // 0..1..0..1
            const maxX = Math.max(0, rail.clientWidth - shuttle.offsetWidth)
            const targetX = rawWave * maxX

            // Subtle directional orientation of the shuttle nose
            const derivative = Math.sin(p * Math.PI * 2 * passes)
            if (Math.abs(derivative) > 0.06) {
              lastDir = derivative >= 0 ? 1 : -1
            }

            shuttle.style.transform = `translate3d(${targetX.toFixed(1)}px, 0, 0) scaleX(${lastDir})`

            if (thread) {
              // Overall woven progress thread grows continuously left-to-right
              thread.style.transform = `scaleX(${Math.max(0.06, p).toFixed(4)})`
            }
          }
        })
      },
      trackRef
    )

    return () => mm.revert()
  }, [triggerRef])

  return (
    <div ref={trackRef} className="shuttle-loom-bar" aria-hidden="true">
      <div className="shuttle-loom-meta">
        <span className="shuttle-loom-tag">
          <span className="shuttle-loom-dot" />
          KHUNG CỬI PHÚ TÂN • NHỊP CON THOI
        </span>
        <span className="shuttle-loom-status">
          Đường dệt {String(activeStep + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
          {stepTitle ? ` — ${stepTitle}` : ''}
        </span>
      </div>

      <div ref={railRef} className="shuttle-loom-rail">
        {/* Horizontal warp & weft threads */}
        <div className="shuttle-loom-warp-lines" />
        <div ref={threadRef} className="shuttle-loom-woven-fill" />

        {/* Vertical warp notch markers */}
        <div className="shuttle-loom-notches">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span
              key={i}
              className={`shuttle-loom-notch ${i <= activeStep ? 'is-woven' : ''}`}
            />
          ))}
        </div>

        {/* Carved wooden shuttle with wound golden sedge thread */}
        <div ref={shuttleRef} className="shuttle-loom-boat">
          <svg viewBox="0 0 96 28" width="96" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="woodShuttleBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#9d6d3b" />
                <stop offset="48%" stopColor="#6c451f" />
                <stop offset="100%" stopColor="#3e250e" />
              </linearGradient>
              <linearGradient id="sedgeBobbin" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b8914e" />
                <stop offset="50%" stopColor="#f2daa3" />
                <stop offset="100%" stopColor="#b8914e" />
              </linearGradient>
            </defs>
            {/* Pointed wooden shuttle silhouette */}
            <path
              d="M3 14 C 16 3, 34 2, 48 2 C 62 2, 80 3, 93 14 C 80 25, 62 26, 48 26 C 34 26, 16 25, 3 14 Z"
              fill="url(#woodShuttleBody)"
              stroke="#c9a96e"
              strokeWidth="1.1"
            />
            {/* Hollow center cavity */}
            <rect x="27" y="7.5" width="42" height="13" rx="6.5" fill="#2a190a" />
            {/* Sedge yarn bobbin inside */}
            <rect x="31" y="9.5" width="34" height="9" rx="4.5" fill="url(#sedgeBobbin)" />
            {/* Wound fiber grooves on bobbin */}
            <path
              d="M36 9.5 V18.5 M42 9.5 V18.5 M48 9.5 V18.5 M54 9.5 V18.5 M60 9.5 V18.5"
              stroke="#8c6429"
              strokeWidth="0.9"
              strokeOpacity="0.6"
            />
            {/* Brass tips at both ends of shuttle */}
            <circle cx="11" cy="14" r="2" fill="#e5c489" />
            <circle cx="85" cy="14" r="2" fill="#e5c489" />
          </svg>
        </div>
      </div>
    </div>
  )
}

/**
 * ShuttleWeaveReveal — "Đan Xen Trái – Phải Khớp Khung Cửi"
 *
 * Reveals alternating content bands sliding gently from left or right while
 * unveiling via horizontal `clip-path`, echoing weft strands locking into warp.
 */
export default function ShuttleWeaveReveal({
  children,
  index = 0,
  className = ''
}) {
  const ref = useRef(null)
  const fromLeft = index % 2 === 0

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isMobile, reduced } = context.conditions
        if (reduced) return

        const offsetX = (fromLeft ? -1 : 1) * (isMobile ? 16 : 32)
        const startClip = fromLeft
          ? 'inset(0% 10% 0% 0% round 16px)'
          : 'inset(0% 0% 0% 10% round 16px)'

        gsap.fromTo(
          el,
          {
            x: offsetX,
            opacity: 0.25,
            clipPath: startClip
          },
          {
            x: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true
            }
          }
        )
      },
      ref
    )

    return () => mm.revert()
  }, [fromLeft])

  return (
    <div
      ref={ref}
      className={`shuttle-weave-reveal ${fromLeft ? 'shuttle-weave--left' : 'shuttle-weave--right'} ${className}`.trim()}
    >
      {children}
    </div>
  )
}

/**
 * ShuttleStageWeave — Interlaced horizontal weft strips inside the Sticky Cinema Stage.
 * Whenever `stepKey` changes, 5 alternating woven sedge strips glide left/right
 * across the frame and part seamlessly like threads woven by a passing shuttle.
 */
export function ShuttleStageWeave({ stepKey }) {
  const wrapRef = useRef(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    const wrap = wrapRef.current
    if (!wrap) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const strips = wrap.querySelectorAll('.shuttle-stage-strip')
    const shuttleStreak = wrap.querySelector('.shuttle-stage-streak')

    const ctx = gsap.context(() => {
      const tl = gsap.timeline()

      // Alternating left/right interlaced weft sweep
      strips.forEach((strip, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1
        tl.fromTo(
          strip,
          {
            xPercent: -102 * dir,
            opacity: 0.72
          },
          {
            xPercent: 102 * dir,
            opacity: 0,
            duration: 0.62,
            ease: 'power2.inOut'
          },
          idx * 0.035
        )
      })

      if (shuttleStreak) {
        const streakDir = stepKey % 2 === 0 ? 1 : -1
        tl.fromTo(
          shuttleStreak,
          {
            xPercent: streakDir > 0 ? -115 : 115,
            opacity: 0.9
          },
          {
            xPercent: streakDir > 0 ? 115 : -115,
            opacity: 0,
            duration: 0.52,
            ease: 'power2.inOut'
          },
          0
        )
      }
    }, wrapRef)

    return () => ctx.revert()
  }, [stepKey])

  return (
    <div ref={wrapRef} className="shuttle-stage-weave" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((idx) => (
        <span
          key={idx}
          className={`shuttle-stage-strip ${idx % 2 === 0 ? 'is-even' : 'is-odd'}`}
        />
      ))}
      <span className="shuttle-stage-streak" />
    </div>
  )
}
