import { useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useCart } from '../../contexts/CartContext'
import { playWoodTap } from '../../utils/audioEffects'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const cardRef = useRef(null)
  const glareRef = useRef(null)

  const handleMouseMove = (e) => {
    const card = cardRef.current
    if (!card) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const rect = card.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height

    const rotateY = (px - 0.5) * 10
    const rotateX = (0.5 - py) * 9

    gsap.to(card, {
      rotateX,
      rotateY,
      y: -6,
      transformPerspective: 900,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto'
    })

    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255, 244, 214, 0.55) 0%, rgba(201, 169, 110, 0.16) 35%, transparent 70%)`
    }
  }

  const handleMouseLeave = () => {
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
    <div
      ref={cardRef}
      className="product-card product-card--kinetic"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={glareRef} className="product-card-glare" aria-hidden="true" />
      <Link to={`/san-pham/${product.slug}`} className="product-card-image">
        {product.sectionLabel && (
          <span className="product-card-craft-badge">
            <span className="craft-badge-dot" />
            {product.sectionLabel}
          </span>
        )}
        <img src={product.image} alt={product.name} loading="lazy" />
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
  )
}
