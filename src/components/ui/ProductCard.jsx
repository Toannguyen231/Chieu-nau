import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useCart } from '../../contexts/CartContext'
import { playWoodTap } from '../../utils/audioEffects'
import { subscribeScrollVelocity } from '../motion/scrollVelocityBus'

/**
 * ProductCard — Tactile Woven Sedge Mat Card (60fps GPU-only)
 *
 * 1. Soft mat inertial bend (`skewY` + gentle `rotateX`) driven by the shared
 *    `window.__chieuNauLenis` scroll velocity bus, gated by IntersectionObserver.
 * 2. Jitter-free desktop corner-peel ("lật mép chiếu") powered by 100% pure-GPU
 *    `translate3d` transforms triggered from the stationary `.product-card-slot`
 *    (zero `clip-path` animation, zero SVG scaling shimmer, zero hover-edge flicker).
 * 3. Smooth pointer tilt via `gsap.quickTo` measured against the stationary slot
 *    so `getBoundingClientRect()` never oscillates while tilting.
 */
export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart()
  const slotRef = useRef(null)
  const bendRef = useRef(null)
  const cardRef = useRef(null)
  const glareRef = useRef(null)
  const isInViewRef = useRef(false)
  const isHoveredRef = useRef(false)
  const quickTiltRef = useRef(null)

  const hoverImage = product.imageHover || product.image

  // Prepare reusable GSAP quickTo setters (avoids creating a new tween per mousemove)
  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const ctx = gsap.context(() => {
      gsap.set(card, { transformPerspective: 950 })
      quickTiltRef.current = {
        rotateX: gsap.quickTo(card, 'rotateX', { duration: 0.42, ease: 'power3.out' }),
        rotateY: gsap.quickTo(card, 'rotateY', { duration: 0.42, ease: 'power3.out' }),
        y: gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' })
      }
    }, cardRef)

    return () => {
      quickTiltRef.current = null
      ctx.revert()
    }
  }, [])

  // Scroll-velocity subtle mat flex (only computes while card is near viewport)
  useEffect(() => {
    const slot = slotRef.current
    const bendEl = bendRef.current
    if (!slot || !bendEl) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const mobileQuery = window.matchMedia('(max-width: 767px)')
    const phaseFactor = index % 2 === 0 ? 1 : 0.84

    const io = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting
        if (!entry.isIntersecting) {
          bendEl.style.transform = 'perspective(1000px) skewY(0deg) rotateX(0deg)'
        }
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(slot)

    let currentSkew = 0
    let currentRotX = 0
    let settled = true

    const unsubscribe = subscribeScrollVelocity(({ velocity, deltaTime }) => {
      if (!isInViewRef.current) return

      const isMobile = mobileQuery.matches
      const maxSkew = isMobile ? 1.35 : 2.3
      const maxRotX = isMobile ? 2.0 : 3.6

      // Calmly flatten bend while user inspects the card on pointer hover
      const activeVel = isHoveredRef.current ? 0 : velocity * phaseFactor
      const targetSkew = Math.max(-maxSkew, Math.min(maxSkew, activeVel * 0.1))
      const targetRotX = Math.max(-maxRotX, Math.min(maxRotX, -activeVel * 0.15))

      const alpha = 1 - Math.pow(0.0025, Math.min(deltaTime, 50) / 1000)
      currentSkew += (targetSkew - currentSkew) * alpha
      currentRotX += (targetRotX - currentRotX) * alpha

      if (Math.abs(currentSkew) < 0.015 && Math.abs(currentRotX) < 0.015 && targetSkew === 0) {
        if (!settled) {
          bendEl.style.transform = 'perspective(1000px) skewY(0deg) rotateX(0deg)'
          settled = true
        }
        return
      }

      settled = false
      bendEl.style.transform = `perspective(1000px) skewY(${currentSkew.toFixed(2)}deg) rotateX(${currentRotX.toFixed(2)}deg)`
    })

    return () => {
      io.disconnect()
      unsubscribe()
      bendEl.style.transform = ''
    }
  }, [index])

  // Measure pointer against stationary `slotRef` to eliminate 3D hit-test wobble
  const handleMouseMove = (e) => {
    const slot = slotRef.current
    const qt = quickTiltRef.current
    if (!slot || !qt) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    isHoveredRef.current = true
    const rect = slot.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))

    qt.rotateY((px - 0.5) * 6)
    qt.rotateX((0.5 - py) * 5)
    qt.y(-4)

    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 244, 214, 0.42) 0%, rgba(201, 169, 110, 0.12) 36%, transparent 70%)`
    }
  }

  const handleMouseLeave = () => {
    isHoveredRef.current = false
    const qt = quickTiltRef.current
    if (!qt) return
    qt.rotateX(0)
    qt.rotateY(0)
    qt.y(0)
  }

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    playWoodTap()
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      slug: product.slug
    })
  }

  return (
    <div
      ref={slotRef}
      className="product-card-slot"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={bendRef} className="product-card-bend-layer">
        <div ref={cardRef} className="product-card product-card--kinetic product-card--peelable">
          <div ref={glareRef} className="product-card-glare" aria-hidden="true" />

          <Link to={`/san-pham/${product.slug}`} className="product-card-image product-card-peel-stage">
            {product.sectionLabel && (
              <span className="product-card-craft-badge">
                <span className="craft-badge-dot" />
                {product.sectionLabel}
              </span>
            )}

            {/* Revealed hover layer underneath (product_*_hover.jpg) */}
            <div className="product-card-peel-under" aria-hidden="true">
              <img
                src={hoverImage}
                alt=""
                loading="lazy"
                className="product-card-img product-card-img--hover"
              />
              {/* Soft GPU-composited shadow hugging the diagonal fold line */}
              <div className="product-card-peel-crease-shadow" />
              <span className="product-card-peel-tag">Chi tiết thủ công</span>
            </div>

            {/* Pure-GPU translate3d rotated diagonal peel mask (zero clip-path repaint) */}
            <div className="product-card-peel-mask">
              <div className="product-card-peel-counter">
                <div className="product-card-peel-front-stage">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="product-card-img product-card-img--primary"
                  />
                  {/* Woven-sedge underside flap clipped cleanly by the exact same diagonal crease */}
                  <div className="product-card-peel-flap" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="product-card-overlay"></div>
          </Link>

          <div className="product-card-body">
            <h3 className="product-card-name">
              <Link to={`/san-pham/${product.slug}`}>{product.name}</Link>
            </h3>
            <p className="product-card-desc">{product.shortDesc}</p>
            <div className="product-card-footer">
              <span className="product-card-price">{product.priceDisplay}</span>
              <div className="product-card-actions">
                <button className="btn-add-cart" onClick={handleAddToCart} title="Thêm vào giỏ">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 01-8 0" />
                  </svg>
                </button>
                <Link to={`/san-pham/${product.slug}`} className="btn-view">Xem thêm →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
