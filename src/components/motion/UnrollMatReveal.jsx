import { useEffect, useId, useRef } from 'react'

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function parseViewportRatio(spec, fallback) {
  if (typeof spec === 'number' && Number.isFinite(spec)) return spec
  if (typeof spec === 'string') {
    const match = spec.match(/(\d+(?:\.\d+)?)%/)
    if (match) return parseFloat(match[1]) / 100
  }
  return fallback
}

function easeOutQuad(t) {
  const c = clamp(t, 0, 1)
  return 1 - (1 - c) * (1 - c)
}

function easeInOutQuad(t) {
  const c = clamp(t, 0, 1)
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2
}

/**
 * UnrollMatReveal — "Trải Chiếu Theo Cú Kéo"
 *
 * Unrolls editorial content strictly locked to live viewport scroll geometry
 * (works identically on Desktop Lenis smooth scroll, iOS Safari / Android Chrome
 * touch momentum, in-app browsers, and Standalone PWA without stale ScrollTrigger
 * refresh offsets or GSAP clip-path string-interpolation freezes).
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

    const reducedMq = window.matchMedia?.('(prefers-reduced-motion: reduce)')

    const applyReduced = () => {
      revealEl.style.clipPath = 'inset(0% 0% 0% 0%)'
      revealEl.style.webkitClipPath = 'inset(0% 0% 0% 0%)'
      rollerWrap.style.opacity = '0'
      rollerWrap.style.visibility = 'hidden'
      rollerWrap.style.display = 'none'
      if (contentInner) {
        contentInner.style.transform = 'translate3d(0, 0, 0)'
        contentInner.style.opacity = '1'
      }
    }

    if (reducedMq?.matches) {
      applyReduced()
      return
    }

    const desktopStartRatio = parseViewportRatio(start, 0.86)
    const desktopEndRatio = parseViewportRatio(end, 0.30)

    let rafId = null
    let coastUntil = 0
    let lastProgress = -1
    let lastHeight = -1

    const renderFrame = (force = false) => {
      if (reducedMq?.matches) {
        applyReduced()
        return
      }

      const vw = window.innerWidth || document.documentElement.clientWidth || 375
      const vh = window.innerHeight || document.documentElement.clientHeight || 700
      const isMobile = vw < 768

      const initialBottomInset = isMobile ? 84 : 90
      const startRatio = isMobile ? 0.92 : desktopStartRatio
      const endRatio = isMobile ? 0.38 : desktopEndRatio

      const rect = root.getBoundingClientRect()
      const travelDistance = Math.max(60, rect.height || root.offsetHeight)
      const startY = vh * startRatio
      const endY = vh * endRatio
      const span = Math.max(80, startY - endY)

      const p = clamp((startY - rect.top) / span, 0, 1)

      if (!force && Math.abs(p - lastProgress) < 0.0008 && Math.abs(travelDistance - lastHeight) < 0.5) {
        return
      }
      lastProgress = p
      lastHeight = travelDistance

      // 1. Unroll clipped mat sheet smoothly from top to bottom (standard + WebKit)
      const bottomInset = initialBottomInset * (1 - p)
      const clipStr = bottomInset <= 0.05 ? 'inset(0% 0% 0% 0%)' : `inset(0% 0% ${bottomInset.toFixed(2)}% 0%)`
      revealEl.style.clipPath = clipStr
      revealEl.style.webkitClipPath = clipStr

      // 2. Roll the 3D sedge cylinder right along the moving reveal edge
      const rollerY = travelDistance * ((100 - bottomInset) / 100)
      rollerWrap.style.display = 'flex'
      rollerWrap.style.transform = `translate3d(0, ${rollerY.toFixed(1)}px, 0)`

      // Gently tuck away the roll right at the bottom selvedge when fully unrolled
      const fadeOutT = clamp((p - 0.86) / 0.14, 0, 1)
      const rollerOpacity = 1 - fadeOutT * fadeOutT
      rollerWrap.style.opacity = rollerOpacity.toFixed(3)
      rollerWrap.style.visibility = rollerOpacity <= 0.01 ? 'hidden' : 'visible'

      // 3. Natural mat physics: cylinder gets slimmer as sedge unrolls flat
      const slimT = easeInOutQuad(p / 0.92)
      const cylScaleY = 1 - 0.44 * slimT
      rollerCylinder.style.transform = `scaleY(${cylScaleY.toFixed(3)})`

      // 4. Scroll internal woven stripe pattern vertically to simulate cylinder rotation
      if (rollerWeave) {
        rollerWeave.style.transform = `translate3d(0, ${(-48 * p).toFixed(2)}%, 0)`
      }

      // 5. Subtle settling of woven content as the roll passes over it
      if (contentInner) {
        const settleT = easeOutQuad((p - 0.04) / 0.84)
        const startOffset = isMobile ? 10 : 16
        const innerY = startOffset * (1 - settleT)
        const innerOpacity = 0.72 + 0.28 * settleT
        contentInner.style.transform = `translate3d(0, ${innerY.toFixed(1)}px, 0)`
        contentInner.style.opacity = innerOpacity.toFixed(3)
      }

      // 6. Shadow softens as roll finishes
      if (rollerShadow) {
        const shadowFade = clamp((p - 0.80) / 0.20, 0, 1)
        rollerShadow.style.opacity = (1 - shadowFade).toFixed(3)
        rollerShadow.style.transform = `scaleY(${(1 - 0.6 * shadowFade).toFixed(3)})`
      }
    }

    const tickLoop = () => {
      rafId = null
      renderFrame(false)
      if (performance.now() < coastUntil) {
        rafId = requestAnimationFrame(tickLoop)
      }
    }

    // Wake rAF loop and keep coasting briefly to cover iOS/Android touch momentum
    const scheduleUpdate = (coastMs = 0) => {
      if (coastMs > 0) {
        coastUntil = Math.max(coastUntil, performance.now() + coastMs)
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tickLoop)
      }
    }

    const onLenisScroll = () => scheduleUpdate(120)
    const onNativeScroll = () => scheduleUpdate(420)
    const onTouchMove = () => scheduleUpdate(550)
    const onTouchEnd = () => scheduleUpdate(700)
    const onResize = () => {
      lastProgress = -1
      renderFrame(true)
    }

    window.addEventListener('chieunau:scroll', onLenisScroll)
    window.addEventListener('scroll', onNativeScroll, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('orientationchange', onResize, { passive: true })
    window.addEventListener('load', onResize, { passive: true })

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            lastProgress = -1
            renderFrame(true)
          })
        : null
    resizeObserver?.observe(root)

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        lastProgress = -1
        renderFrame(true)
      })
    }

    // Immediate first paint sync + short post-layout sync
    renderFrame(true)
    const initTimer = setTimeout(() => {
      lastProgress = -1
      renderFrame(true)
    }, 220)

    return () => {
      clearTimeout(initTimer)
      if (rafId) cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      window.removeEventListener('chieunau:scroll', onLenisScroll)
      window.removeEventListener('scroll', onNativeScroll)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      window.removeEventListener('load', onResize)
    }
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
