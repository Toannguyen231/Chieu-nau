import { useRef } from 'react'
import gsap from 'gsap'

/**
 * Subtle magnetic cursor pull wrapper for high-priority CTAs (desktop pointer only).
 */
export default function MagneticWrap({ children, strength = 0.28, className = '' }) {
  const wrapRef = useRef(null)

  const handleMouseMove = (e) => {
    const el = wrapRef.current
    if (!el) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return

    const rect = el.getBoundingClientRect()
    const relX = e.clientX - (rect.left + rect.width / 2)
    const relY = e.clientY - (rect.top + rect.height / 2)

    gsap.to(el, {
      x: relX * strength,
      y: relY * strength,
      duration: 0.35,
      ease: 'power3.out'
    })
  }

  const handleMouseLeave = () => {
    const el = wrapRef.current
    if (!el) return
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.45)'
    })
  }

  return (
    <span
      ref={wrapRef}
      className={`magnetic-wrap ${className}`.trim()}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </span>
  )
}
