import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useCart } from '../../contexts/CartContext'
import { playWoodTap } from '../../utils/audioEffects'
import { subscribeScrollVelocity } from '../motion/scrollVelocityBus'

/**
 * ProductCard — Tactile Woven Sedge Mat Card
 *
 * Features:
 * 1. Soft mat inertial bend (`skewY` + gentle `rotateX` damped elastically back
 *    to flat) driven by the shared `window.__chieuNauLenis` scroll velocity bus,
 *    scoped via IntersectionObserver so off-screen cards incur zero GPU work.
 * 2. Desktop hover corner-peel ("lật mép chiếu") revealing `product.imageHover`
 *    underneath a tactile woven-sedge curled flap.
 * 3. Subtle 3D pointer tilt & warm sunlight glare isolated on its own layer so
 *    it never conflicts with scroll bend or entrance reveals.
 */
export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart()
  const slotRef = useRef(null)
  const bendRef = useRef(null)
  const cardRef = useRef(null)
  const glareRef = useRef(null)
  const isInViewRef = useRef(false)
  const isHoveredRef = useRef(false)
  const weaveId = useId().replace(/:/g, '')

  const hoverImage = product.imageHover || product.image

  // Scroll-velocity subtle mat flex (only computes while card is near viewport)
  useEffect(() => {
    const slot = slotRef.current
    const bendEl = bendRef.current
    if (!slot || !bendEl) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const mobileQuery = window.matchMedia('(max-width: 767px)')
    // Alternating gentle phase so grid cards ripple organically like a woven mat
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
      const maxSkew = isMobile ? 1.35 : 2.5
      const maxRotX = isMobile ? 2.1 : 4.0

      // Calmly flatten bend while user inspects the card on pointer hover
      const activeVel = isHoveredRef.current ? 0 : velocity * phaseFactor
      const targetSkew = Math.max(-maxSkew, Math.min(maxSkew, activeVel * 0.11))
      const targetRotX = Math.max(-maxRotX, Math.min(maxRotX, -activeVel * 0.17))

      // Elastic damping back to flat when scrolling stops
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

  const handleMouseMove = (e) => {
    const card = cardRef.current
    if (!card) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    isHoveredRef.current = true
    const rect = card.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height

    const rotateY = (px - 0.5) * 8
    const rotateX = (0.5 - py) * 7

    gsap.to(card, {
      rotateX,
      rotateY,
      y: -6,
      transformPerspective: 950,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto'
    })

    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255, 244, 214, 0.48) 0%, rgba(201, 169, 110, 0.14) 36%, transparent 70%)`
    }
  }

  const handleMouseLeave = () => {
    isHoveredRef.current = false
    const card = cardRef.current
    if (!card) return
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
      overwrite: 'auto'
    })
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
    <div ref={slotRef} className="product-card-slot">
      <div ref={bendRef} className="product-card-bend-layer">
        <div
          ref={cardRef}
          className="product-card product-card--kinetic product-card--peelable"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div ref={glareRef} className="product-card-glare" aria-hidden="true" />

          <Link to={`/san-pham/${product.slug}`} className="product-card-image product-card-peel-stage">
            {product.sectionLabel && (
              <span className="product-card-craft-badge">
                <span className="craft-badge-dot" />
                {product.sectionLabel}
              </span>
            )}

            {/* Revealed hover layer underneath (product_*_hover.jpg with warm artisan macro focus) */}
            <div className="product-card-peel-under" aria-hidden="true">
              <img
                src={hoverImage}
                alt=""
                loading="lazy"
                className="product-card-img product-card-img--hover"
              />
              <span className="product-card-peel-tag">Chi tiết thủ công</span>
            </div>

            {/* Primary top photo that peels back cleanly from bottom-right corner on hover */}
            <div className="product-card-peel-front">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="product-card-img product-card-img--primary"
              />
            </div>

            {/* Curled woven-sedge underside corner flap */}
            <div className="product-card-peel-flap" aria-hidden="true">
              <svg className="product-card-peel-weave" viewBox="0 0 120 120" preserveAspectRatio="none">
                <defs>
                  <pattern id={`flapWeave-${weaveId}`} width="16" height="10" patternUnits="userSpaceOnUse">
                    <path d="M0 3 H16 M0 8 H16" stroke="#8c6932" strokeWidth="0.9" strokeOpacity="0.45" />
                    <path d="M4 0 V5 M12 5 V10" stroke="#5d4218" strokeWidth="1" strokeOpacity="0.42" />
                    <path d="M1 2 H7 M9 7 H15" stroke="#fff7e2" strokeWidth="0.8" strokeOpacity="0.55" />
                  </pattern>
                </defs>
                <rect width="120" height="120" fill={`url(#flapWeave-${weaveId})`} />
              </svg>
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
