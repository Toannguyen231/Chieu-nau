import { useEffect, useRef } from 'react'

const TOP_ITEMS = [
  'PHÚ TÂN 100+ NĂM DI SẢN',
  'ĐẦM Ô LOAN — PHÚ YÊN',
  'GÌN NGHỀ — GIỮ SINH KẾ',
  'ĐÔNG HỒ & CHĂM PA',
  'HTX AN CƯ — KHÔNG CẠNH TRANH LÀNG NGHỀ'
]

const BOTTOM_ITEMS = [
  'CỐI NẮNG BAN MÊ',
  'QUẠT CÓI THỔ CẨM',
  'TÚI BÁN NGUYỆT SÊ-RÊ-PỐK',
  'THẢM MẶT TRỜI TUẦN HOÀN',
  'IOT CHỐNG MỐC LORA – 4G'
]

/**
 * Dual-direction editorial kinetic marquee that accelerates & subtly reverses response to scroll velocity.
 */
export default function KineticMarquee({ compact = false }) {
  const topTrackRef = useRef(null)
  const bottomTrackRef = useRef(null)

  useEffect(() => {
    const topEl = topTrackRef.current
    const bottomEl = bottomTrackRef.current
    if (!topEl || !bottomEl) return

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let xTop = 0
    let xBottom = -50
    let boost = 0
    let rafId = 0

    const onScroll = (e) => {
      const vel = e?.detail?.velocity || 0
      boost = Math.max(-2.6, Math.min(2.6, vel * 0.085))
    }

    window.addEventListener('chieunau:scroll', onScroll)

    const animate = () => {
      // Smoothly decay velocity boost back to base drift
      boost *= 0.92
      const baseSpeed = 0.028

      xTop -= baseSpeed + boost * 0.14
      xBottom += baseSpeed * 0.85 + boost * 0.12

      // Wrap seamlessly between -50% and 0% (tracks render 2 identical copies)
      if (xTop <= -50) xTop += 50
      if (xTop > 0) xTop -= 50

      if (xBottom >= 0) xBottom -= 50
      if (xBottom < -50) xBottom += 50

      topEl.style.transform = `translate3d(${xTop}%, 0, 0)`
      bottomEl.style.transform = `translate3d(${xBottom}%, 0, 0)`

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('chieunau:scroll', onScroll)
    }
  }, [])

  const renderGroup = (items, keyPrefix) => (
    <div className="kinetic-marquee-group" key={keyPrefix}>
      {items.map((text, idx) => (
        <span className="kinetic-marquee-item" key={`${keyPrefix}-${idx}`}>
          <span className="kinetic-marquee-diamond" aria-hidden="true">❖</span>
          <span>{text}</span>
        </span>
      ))}
    </div>
  )

  return (
    <div className={`kinetic-marquee-band ${compact ? 'kinetic-marquee-band--compact' : ''}`} aria-hidden="true">
      <div className="kinetic-marquee-row kinetic-marquee-row--primary">
        <div className="kinetic-marquee-track" ref={topTrackRef}>
          {renderGroup(TOP_ITEMS, 't1')}
          {renderGroup(TOP_ITEMS, 't2')}
        </div>
      </div>

      {!compact && (
        <div className="kinetic-marquee-row kinetic-marquee-row--secondary">
          <div className="kinetic-marquee-track" ref={bottomTrackRef}>
            {renderGroup(BOTTOM_ITEMS, 'b1')}
            {renderGroup(BOTTOM_ITEMS, 'b2')}
          </div>
        </div>
      )}
    </div>
  )
}
