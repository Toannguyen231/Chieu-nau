import { useEffect, useId, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * ArtisanStampReveal — "Đóng Triện Nghệ Nhân"
 *
 * Drops a carved Phú Tân artisan seal from above and stamps it firmly onto the
 * page with elastic spring settlement (`back.out`) accompanied by a single
 * refined expanding ink/gold ripple ring when scrolled into view.
 */
export default function ArtisanStampReveal({
  tone = 'vermilion', // 'vermilion' | 'gold' | 'forest'
  size = 116,
  topText = 'LÀNG NGHỀ PHÚ TÂN • PHÚ YÊN',
  bottomText = 'CHỨNG NHẬN THỦ CÔNG 100%',
  centerTitle = 'CHIẾU NẪU',
  centerYear = '1924',
  caption,
  subcaption,
  compact = false,
  className = ''
}) {
  const rootRef = useRef(null)
  const sealRef = useRef(null)
  const rippleRef = useRef(null)
  const plaqueRef = useRef(null)
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    const root = rootRef.current
    const seal = sealRef.current
    const ripple = rippleRef.current
    const plaque = plaqueRef.current

    if (!root || !seal) return

    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isMobile, reduced } = context.conditions

        if (reduced) {
          gsap.set(seal, { y: 0, scale: 1, rotation: -6, opacity: 1 })
          if (ripple) gsap.set(ripple, { opacity: 0, scale: 1 })
          return
        }

        const startScale = isMobile ? 1.65 : 2.05
        const startY = isMobile ? -42 : -64

        gsap.set(seal, {
          y: startY,
          scale: startScale,
          rotation: -18,
          opacity: 0
        })

        if (ripple) {
          gsap.set(ripple, { scale: 0.68, opacity: 0 })
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true
          }
        })

        // 1. Stamp drops decisively & settles with elastic woodblock "cộp" impact
        tl.to(seal, {
          y: 0,
          scale: 1,
          rotation: -6,
          opacity: 1,
          duration: 0.62,
          ease: 'back.out(2.15)'
        })

        // 2. Micro-compression on surrounding commitment plaque at moment of stamp impact
        if (plaque) {
          tl.to(
            plaque,
            {
              scale: 0.992,
              duration: 0.08,
              ease: 'power2.in'
            },
            0.34
          ).to(
            plaque,
            {
              scale: 1,
              duration: 0.36,
              ease: 'power2.out'
            },
            0.42
          )
        }

        // 3. Single translucent ink/gold ripple ring expanding calmly outward
        if (ripple) {
          tl.fromTo(
            ripple,
            { scale: 0.72, opacity: 0.62 },
            {
              scale: isMobile ? 1.65 : 1.9,
              opacity: 0,
              duration: 0.92,
              ease: 'power2.out'
            },
            0.34
          )
        }
      },
      rootRef
    )

    return () => mm.revert()
  }, [])

  const sealNode = (
    <div
      className={`artisan-stamp-stage artisan-stamp-stage--${tone}`}
      style={{ width: size, height: size }}
    >
      {/* Single expanding impact ripple */}
      <span ref={rippleRef} className="artisan-stamp-ripple" aria-hidden="true" />

      {/* Woodblock carved artisan seal */}
      <div
        ref={sealRef}
        className="artisan-stamp-seal"
        role="img"
        aria-label={`Con triện chứng nhận nghệ nhân ${centerTitle} từ ${centerYear}`}
      >
        <svg viewBox="0 0 140 140" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <path
              id={`stampTopArc-${uid}`}
              d="M 70, 70 m -48, 0 a 48,48 0 1,1 96,0"
            />
            <path
              id={`stampBotArc-${uid}`}
              d="M 70, 70 m -52, 0 a 52,52 0 1,0 104,0"
            />
          </defs>

          {/* Subtle translucent paper ink halo */}
          <circle cx="70" cy="70" r="65" fill="currentColor" fillOpacity="0.06" />

          {/* Outer double carved woodblock borders */}
          <circle
            cx="70"
            cy="70"
            r="64"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeDasharray="18 2 9 1.5 22 2"
          />
          <circle cx="70" cy="70" r="57.5" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.82" />

          {/* Inner circular emblem border */}
          <circle cx="70" cy="70" r="35" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2.5" />
          <circle cx="70" cy="70" r="31" fill="currentColor" fillOpacity="0.07" stroke="currentColor" strokeWidth="1" />

          {/* Curved Vietnamese artisan inscriptions */}
          <text className="artisan-stamp-arc-text">
            <textPath href={`#stampTopArc-${uid}`} startOffset="50%" textAnchor="middle">
              {topText}
            </textPath>
          </text>
          <text className="artisan-stamp-arc-text artisan-stamp-arc-text--bottom">
            <textPath href={`#stampBotArc-${uid}`} startOffset="50%" textAnchor="middle">
              {bottomText}
            </textPath>
          </text>

          {/* Tiny sedge diamond accents at 9 & 3 o'clock */}
          <polygon points="18,70 22,67 26,70 22,73" fill="currentColor" fillOpacity="0.75" />
          <polygon points="114,70 118,67 122,70 118,73" fill="currentColor" fillOpacity="0.75" />

          {/* Woven mat mini cross-hatch emblem */}
          <g stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.65">
            <line x1="56" y1="53" x2="84" y2="53" />
            <line x1="56" y1="87" x2="84" y2="87" />
          </g>

          {/* Center woodblock seal lettering */}
          <text
            x="70"
            y="68"
            textAnchor="middle"
            fill="currentColor"
            className="artisan-stamp-center-title"
          >
            {centerTitle}
          </text>
          <text
            x="70"
            y="82"
            textAnchor="middle"
            fill="currentColor"
            className="artisan-stamp-center-year"
          >
            EST. {centerYear}
          </text>
        </svg>
      </div>
    </div>
  )

  if (compact || !caption) {
    return (
      <div ref={rootRef} className={`artisan-stamp-inline ${className}`.trim()}>
        {sealNode}
      </div>
    )
  }

  return (
    <div ref={rootRef} className={`artisan-stamp-root ${className}`.trim()}>
      <div ref={plaqueRef} className={`artisan-stamp-plaque artisan-stamp-plaque--${tone}`}>
        <div className="artisan-stamp-copy">
          <span className="artisan-stamp-kicker">Triện Cam Kết Nghệ Nhân • HTX An Cư</span>
          <h3 className="artisan-stamp-heading">{caption}</h3>
          {subcaption && <p className="artisan-stamp-sub">{subcaption}</p>}
        </div>
        {sealNode}
      </div>
    </div>
  )
}
