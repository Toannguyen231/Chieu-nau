import { useEffect, useId, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * UnrollMatReveal — "Trải Chiếu Theo Cú Kéo"
 *
 * Unrolls editorial content as the user scrolls down using GSAP ScrollTrigger
 * (`scrub: true`) + GPU-accelerated `clip-path: inset(...)` paired with a
 * handcrafted 3D cylindrical sedge mat roll that tracks the exact reveal edge,
 * compresses slightly as mat transfers flat, and re-rolls cleanly when scrolling up.
 */
export default function UnrollMatReveal({
  children,
  className = '',
  start = 'top 86%',
  end = 'top 30%',
  rollLabel = 'PHÚ TÂN • CHIẾU CÓI THỦ CÔNG'
}) {
  const rootRef = useRef(null)
  const revealRef = useRef(null)
  const contentInnerRef = useRef(null)
  const rollerWrapRef = useRef(null)
  const rollerCylinderRef = useRef(null)
  const rollerWeaveRef = useRef(null)
  const rollerShadowRef = useRef(null)
  const patternId = useId().replace(/:/g, '')

  useEffect(() => {
    const root = rootRef.current
    const revealEl = revealRef.current
    const contentInner = contentInnerRef.current
    const rollerWrap = rollerWrapRef.current
    const rollerCylinder = rollerCylinderRef.current
    const rollerWeave = rollerWeaveRef.current
    const rollerShadow = rollerShadowRef.current

    if (!root || !revealEl || !rollerWrap || !rollerCylinder) return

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
          gsap.set(revealEl, { clipPath: 'inset(0% 0% 0% 0%)' })
          gsap.set(rollerWrap, { autoAlpha: 0, display: 'none' })
          if (contentInner) gsap.set(contentInner, { y: 0, opacity: 1 })
          return
        }

        const initialBottomInset = isMobile ? 86 : 90
        const getTravelDistance = () => Math.max(60, root.offsetHeight)

        // Ensure crisp starting state before user enters trigger range
        gsap.set(revealEl, {
          clipPath: `inset(0% 0% ${initialBottomInset}% 0%)`
        })
        gsap.set(rollerWrap, {
          y: () => getTravelDistance() * ((100 - initialBottomInset) / 100),
          autoAlpha: 1
        })
        gsap.set(rollerCylinder, { scaleY: 1 })

        if (contentInner) {
          gsap.set(contentInner, { y: isMobile ? 10 : 16, opacity: 0.72 })
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: isMobile ? 'top 88%' : start,
            end: isMobile ? 'top 38%' : end,
            scrub: true,
            invalidateOnRefresh: true
          }
        })

        // 1. Unroll the clipped mat sheet smoothly from top to bottom
        tl.to(
          revealEl,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            duration: 1
          },
          0
        )

        // 2. Roll the 3D sedge cylinder right along the moving reveal edge
        tl.to(
          rollerWrap,
          {
            y: () => getTravelDistance(),
            ease: 'none',
            duration: 1
          },
          0
        )

        // 3. Natural mat physics: cylinder gets slimmer as sedge unrolls flat
        tl.to(
          rollerCylinder,
          {
            scaleY: 0.56,
            ease: 'power1.inOut',
            duration: 0.92
          },
          0
        )

        // 4. Scroll internal woven stripe pattern vertically to simulate true cylinder rotation
        if (rollerWeave) {
          tl.fromTo(
            rollerWeave,
            { yPercent: 0 },
            {
              yPercent: -48,
              ease: 'none',
              duration: 1
            },
            0
          )
        }

        // 5. Subtle settling of woven content as the roll passes over it
        if (contentInner) {
          tl.to(
            contentInner,
            {
              y: 0,
              opacity: 1,
              ease: 'power1.out',
              duration: 0.85
            },
            0.05
          )
        }

        // 6. Gently tuck away the roll right at the bottom selvedge when fully unrolled
        tl.to(
          rollerWrap,
          {
            autoAlpha: 0,
            duration: 0.14,
            ease: 'power2.in'
          },
          0.88
        )

        if (rollerShadow) {
          tl.to(
            rollerShadow,
            {
              opacity: 0,
              scaleY: 0.4,
              duration: 0.18,
              ease: 'power1.in'
            },
            0.82
          )
        }
      },
      rootRef
    )

    return () => mm.revert()
  }, [start, end])

  return (
    <div ref={rootRef} className={`unroll-mat-root ${className}`.trim()}>
      {/* Clipped unrolling mat sheet */}
      <div ref={revealRef} className="unroll-mat-sheet">
        <div className="unroll-mat-selvedge unroll-mat-selvedge--top" aria-hidden="true" />
        <div ref={contentInnerRef} className="unroll-mat-inner">
          {children}
        </div>
        <div className="unroll-mat-selvedge unroll-mat-selvedge--bottom" aria-hidden="true" />
      </div>

      {/* 3D Cylindrical Sedge Mat Roll tracking the active clip edge */}
      <div ref={rollerWrapRef} className="unroll-mat-roller-wrap" aria-hidden="true">
        <div ref={rollerShadowRef} className="unroll-mat-roller-shadow" />

        <div ref={rollerCylinderRef} className="unroll-mat-roller-cylinder">
          {/* Left spiraled sedge cross-section end-cap */}
          <svg className="unroll-roller-cap unroll-roller-cap--left" viewBox="0 0 36 44" fill="none">
            <ellipse cx="18" cy="22" rx="16" ry="20" fill="#b89352" stroke="#6c4f22" strokeWidth="1.5" />
            <ellipse cx="18" cy="22" rx="12" ry="15" fill="#d9bc82" stroke="#85622c" strokeWidth="1.2" />
            <ellipse cx="18" cy="22" rx="8" ry="10" fill="#c39d5b" stroke="#6c4f22" strokeWidth="1.2" />
            <ellipse cx="18" cy="22" rx="4" ry="5" fill="#7c5b27" />
          </svg>

          {/* Main cylindrical woven body */}
          <div className="unroll-roller-body">
            {/* Rotating SVG sedge weave texture */}
            <div ref={rollerWeaveRef} className="unroll-roller-weave-layer">
              <svg width="100%" height="200%" preserveAspectRatio="none">
                <defs>
                  <pattern
                    id={`sedgeWeave-${patternId}`}
                    width="24"
                    height="12"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="24" height="12" fill="transparent" />
                    {/* Horizontal woven sedge reeds */}
                    <path d="M0 3 H24 M0 9 H24" stroke="#6d4e1f" strokeWidth="1" strokeOpacity="0.45" />
                    {/* Alternating vertical warp stitches */}
                    <path d="M6 0 V6 M18 6 V12" stroke="#4f3714" strokeWidth="1.15" strokeOpacity="0.52" />
                    {/* Warm sunlit reed highlights */}
                    <path d="M1 2 H11 M13 8 H23" stroke="#fff4d6" strokeWidth="0.9" strokeOpacity="0.55" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#sedgeWeave-${patternId})`} />
              </svg>
            </div>

            {/* Traditional Phú Tân braided edge bands (viền chiếu xanh - vàng đồng) */}
            <span className="unroll-roller-band unroll-roller-band--left" />
            <span className="unroll-roller-band unroll-roller-band--right" />

            {/* Subtle woven label center accent */}
            {rollLabel && <span className="unroll-roller-label">{rollLabel}</span>}

            {/* 3D specular highlight & underside ambient occlusion shading */}
            <div className="unroll-roller-lighting" />
          </div>

          {/* Right spiraled sedge cross-section end-cap */}
          <svg className="unroll-roller-cap unroll-roller-cap--right" viewBox="0 0 36 44" fill="none">
            <ellipse cx="18" cy="22" rx="16" ry="20" fill="#a37d3e" stroke="#5d421a" strokeWidth="1.5" />
            <ellipse cx="18" cy="22" rx="12" ry="15" fill="#d4b375" stroke="#785724" strokeWidth="1.2" />
            <ellipse cx="18" cy="22" rx="8" ry="10" fill="#b78f4d" stroke="#5d421a" strokeWidth="1.2" />
            <ellipse cx="18" cy="22" rx="4" ry="5" fill="#6b4d1e" />
          </svg>
        </div>
      </div>
    </div>
  )
}
