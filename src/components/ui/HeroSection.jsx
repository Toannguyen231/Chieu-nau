import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ArtisanSeal from './ArtisanSeal'
import { isWebGLAvailable, prefersReducedMotion } from '../three/webglSupport'

const HeroWebGLCanvas = lazy(() => import('../three/HeroWebGLCanvas'))

gsap.registerPlugin(ScrollTrigger)

const SUN_MOTES = [
  { top: '18%', left: '14%', size: 9, dur: '9s', dx: '26px', dy: '-34px' },
  { top: '34%', left: '78%', size: 12, dur: '11s', dx: '-22px', dy: '-40px' },
  { top: '62%', left: '22%', size: 7, dur: '8s', dx: '18px', dy: '-26px' },
  { top: '74%', left: '68%', size: 10, dur: '12s', dx: '-28px', dy: '-30px' },
  { top: '26%', left: '48%', size: 6, dur: '10s', dx: '14px', dy: '-24px' },
  { top: '52%', left: '88%', size: 8, dur: '9.5s', dx: '-18px', dy: '-32px' }
]

export default function HeroSection({
  badge,
  title,
  subtitle,
  cta,
  image,
  bgImage,
  inner = false,
  className = ''
}) {
  const sectionRef = useRef(null)
  const bgRef = useRef(null)
  const contentRef = useRef(null)
  const leftMotifRef = useRef(null)
  const rightMotifRef = useRef(null)
  const heroImage = image || bgImage || '/assets/images/hero_banner.jpg'
  const [useWebGL, setUseWebGL] = useState(false)

  // Activate atmospheric WebGL exclusively on the main Homepage Hero (!inner)
  useEffect(() => {
    if (inner) {
      setUseWebGL(false)
      return
    }
    setUseWebGL(isWebGLAvailable() && !prefersReducedMotion())
  }, [inner])

  useEffect(() => {
    const section = sectionRef.current
    const bg = bgRef.current
    const content = contentRef.current
    if (!section || !bg) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      // Smooth cinematic background zoom + scroll parallax
      gsap.fromTo(
        bg,
        { scale: 1.06, yPercent: 0 },
        {
          scale: 1.18,
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8
          }
        }
      )

      // Subtle upward parallax & fade of hero text while scrolling away
      if (content) {
        gsap.to(content, {
          y: -48,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7
          }
        })
      }

      // Scroll-scrubbed floating hero motifs
      if (leftMotifRef.current) {
        gsap.to(leftMotifRef.current, {
          y: -80,
          rotate: 45,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1
          }
        })
      }

      if (rightMotifRef.current) {
        gsap.to(rightMotifRef.current, {
          y: 65,
          rotate: -55,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 1
          }
        })
      }
    }, sectionRef)

    // Subtle mouse parallax depth for desktop pointers
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches
    const handleMouseMove = (e) => {
      if (!isFinePointer) return
      const rect = section.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5

      if (leftMotifRef.current) {
        gsap.to(leftMotifRef.current, { x: nx * -28, duration: 0.9, ease: 'power2.out', overwrite: 'auto' })
      }
      if (rightMotifRef.current) {
        gsap.to(rightMotifRef.current, { x: nx * 32, duration: 0.9, ease: 'power2.out', overwrite: 'auto' })
      }
      gsap.to(bg, { xPercent: nx * -1.4, duration: 1.2, ease: 'power2.out', overwrite: 'auto' })
    }

    section.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      section.removeEventListener('mousemove', handleMouseMove)
      ctx.revert()
    }
  }, [heroImage])

  return (
    <section ref={sectionRef} className={`hero ${inner ? 'hero-inner' : ''} ${className}`.trim()}>
      <div className="hero-bg" ref={bgRef} style={{ backgroundImage: `url('${heroImage}')` }}></div>

      {useWebGL && (
        <Suspense fallback={null}>
          <HeroWebGLCanvas
            image={heroImage}
            sectionRef={sectionRef}
            onContextLost={() => setUseWebGL(false)}
          />
        </Suspense>
      )}

      <div className="hero-overlay"></div>

      {/* Atmospheric sunlit dust motes & handcrafted heritage motifs */}
      <div className="hero-ambient-layer" aria-hidden="true">
        {!useWebGL &&
          SUN_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="hero-sun-mote"
              style={{
                top: m.top,
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                '--dur': m.dur,
                '--dx': m.dx,
                '--dy': m.dy
              }}
            />
          ))}

        <div className="hero-floating-motif hero-floating-motif--left" ref={leftMotifRef}>
          <svg viewBox="0 0 220 220" fill="none">
            <circle cx="110" cy="110" r="98" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 7" />
            <circle cx="110" cy="110" r="72" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="110" cy="110" r="46" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 5" />
            <circle cx="110" cy="110" r="20" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="hero-floating-motif hero-floating-motif--right" ref={rightMotifRef}>
          <svg viewBox="0 0 220 220" fill="none">
            <polygon points="110,16 204,110 110,204 16,110" stroke="currentColor" strokeWidth="1.3" />
            <polygon points="110,44 176,110 110,176 44,110" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 5" />
            <polygon points="110,72 148,110 110,148 72,110" stroke="currentColor" strokeWidth="1.1" />
          </svg>
        </div>
      </div>

      <div className="hero-content" ref={contentRef}>
        {badge && <div className="hero-badge">{badge}</div>}
        {typeof title === 'string' ? (
          <h1 className="hero-title" dangerouslySetInnerHTML={{ __html: title }} />
        ) : (
          <h1 className="hero-title">{title}</h1>
        )}
        {subtitle && <p className="hero-subtitle">{subtitle}</p>}
        {cta && cta}
      </div>

      {!inner && (
        <>
          <div className="hero-seal-badge">
            <ArtisanSeal size={105} />
          </div>
          <div className="hero-scroll-indicator">
            <span>Cuộn xuống</span>
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
          </div>
        </>
      )}
    </section>
  )
}
