import { Suspense, lazy, useEffect, useState } from 'react'
import HeroSection from '../components/ui/HeroSection'
import SocialLinks from '../components/ui/SocialLinks'
import { IconMedallion } from '../components/ui/BrandIcon'
import { HeritageMotifLayer } from '../components/motion/HeritageMotifs'
import { giftSets } from '../data/products'
import { useCart } from '../contexts/CartContext'
import { useScrollReveal } from '../hooks/useAnimations'
import { isWebGLAvailable } from '../components/three/webglSupport'

const B2BGiftBox3D = lazy(() => import('../components/three/B2BGiftBox3D'))

function Reveal({ className, children }) {
  const ref = useScrollReveal()
  return <div ref={ref} className={`reveal ${className || ''}`}>{children}</div>
}

export default function B2BGiftsPage() {
  const { addToCart } = useCart()
  const [can3D, setCan3D] = useState(false)

  useEffect(() => {
    setCan3D(isWebGLAvailable())
  }, [])

  return (
    <>
      <HeroSection
        badge="B2B Corporate Gifts"
        title='Giải Pháp Quà Tặng Xanh<br/><em>Cho Doanh Nghiệp</em>'
        subtitle="Tinh hoa làng nghề Việt — mỗi phần quà là một câu chuyện bền vững, mang thông điệp xanh đến đối tác và khách hàng của bạn."
        image="/assets/images/hero_b2b_gifts.jpg"
        inner
        className="hero-b2b"
      />

      <div className="quote-banner reveal">
        <p className="quote-text">Mỗi phần quà từ Chiếu Nẫu không chỉ là một món quà — mà là câu chuyện về nghệ nhân, về làng nghề, và về cam kết phát triển bền vững của doanh nghiệp bạn.</p>
      </div>

      <section className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="cham-floral" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Bộ sưu tập quà tặng</span>
            <h2 className="section-title">Bộ Quà Tặng Doanh Nghiệp</h2>
            <div className="section-divider"></div>
            <p className="section-description">Ba bộ quà tặng được thiết kế riêng cho doanh nghiệp, kết hợp tinh hoa thủ công với đóng gói sinh thái cao cấp.</p>
          </Reveal>

          {can3D && (
            <Suspense
              fallback={
                <div className="p3d-loading-fallback" style={{ marginBottom: '2.5rem' }}>
                  <div className="p3d-spinner" />
                  <span>Đang chuẩn bị xưởng hộp quà 3D cá nhân hóa...</span>
                </div>
              }
            >
              <B2BGiftBox3D onFallback={() => setCan3D(false)} />
            </Suspense>
          )}

          <div className="gift-sets-grid stagger-children">
            {giftSets.map(set => (
              <div key={set.id} className="gift-set-card">
                <div className="gift-set-image">
                  <img src={set.image} alt={set.name} loading="lazy" />
                  <div className="gift-set-badge">{set.badge}</div>
                </div>
                <div className="gift-set-body">
                  <h3 className="gift-set-name">{set.name}</h3>
                  <ul className="gift-set-items">
                    {set.items.map((item, i) => <li key={i}><span className="gift-set-check">✓</span> {item}</li>)}
                  </ul>
                  <div className="gift-set-footer">
                    <span className="gift-set-price">{set.priceDisplay}</span>
                    <button className="btn-add-to-cart-sm" onClick={() => addToCart({ id: set.id, name: set.name, price: set.price, image: set.image, slug: set.slug })}>
                      Thêm vào giỏ
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Dịch vụ tùy chỉnh</span>
            <h2 className="section-title">Tùy Chỉnh Theo Thương Hiệu</h2>
            <div className="section-divider"></div>
          </Reveal>
          <div className="values-grid stagger-children">
            <div className="value-card"><div className="value-icon"><IconMedallion name="tag" tone="brass" size="md" /></div><h3>Gắn Logo Doanh Nghiệp</h3><p>Quà Tết, quà Trung thu, quà tri ân khách hàng gắn logo thương hiệu trên sản phẩm thủ công cói Phú Tân.</p></div>
            <div className="value-card"><div className="value-icon"><IconMedallion name="package" tone="primary" size="md" /></div><h3>Bao Bì Cói Cho Thương Hiệu</h3><p>Hộp/giỏ cói làm bao bì cho thương hiệu trà, cà phê, bánh trung thu, mỹ phẩm thiên nhiên và đặc sản địa phương.</p></div>
            <div className="value-card"><div className="value-icon"><IconMedallion name="handshake" tone="earth" size="md" /></div><h3>MOQ Nhỏ/Vừa & Đơn Thử Nghiệm</h3><p>Trong khi các đối thủ lớn thường yêu cầu MOQ từ 100 sản phẩm/mẫu trở lên, Chiếu Nẫu linh hoạt phục vụ các đơn nhỏ/vừa và đơn thử nghiệm cho doanh nghiệp, nhà nhập khẩu và cửa hàng độc lập quốc tế.</p></div>
            <div className="value-card"><div className="value-icon"><IconMedallion name="shield" tone="primary" size="md" /></div><h3>Đóng Gói Chuẩn QC & Mã QR</h3><p>Bao bì giấy kèm gói hút ẩm silica, thẻ báo ẩm và mã QR Chiếu Nẫu kể chuyện cánh đồng cói Phú Tân cùng tên nghệ nhân thực hiện.</p></div>
          </div>
        </div>
      </section>

      <section className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="cham-floral" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Mở rộng phân khúc B2B & Dịch vụ</span>
            <h2 className="section-title">Giải Pháp Cho Lưu Trú, Workshop & Xuất Khẩu</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Được hệ thống hóa từ 50 phân khúc thị trường mục tiêu trong hồ sơ dự án Chiếu Nẫu.
            </p>
          </Reveal>
          <div className="values-grid stagger-children">
            <div className="value-card" style={{ textAlign: 'left' }}>
              <div className="value-icon"><IconMedallion name="hotel" tone="earth" size="md" /></div>
              <h3>Không Gian Lưu Trú & Ẩm Thực</h3>
              <p>Đồ trang trí, nội thất, thảm, khay cói thủ công cho khách sạn, resort, homestay, villa, nhà hàng, quán café và spa.</p>
            </div>
            <div className="value-card" style={{ textAlign: 'left' }}>
              <div className="value-icon"><IconMedallion name="palette" tone="brass" size="md" /></div>
              <h3>Workshop Thủ Công & CSR</h3>
              <p>Tổ chức workshop trải nghiệm thủ công cho doanh nghiệp (CSR, team building), trường học và khách du lịch.</p>
            </div>
            <div className="value-card" style={{ textAlign: 'left' }}>
              <div className="value-icon"><IconMedallion name="globe" tone="primary" size="md" /></div>
              <h3>Cung Ứng Nguyên Liệu & Xuất Khẩu</h3>
              <p>Cung cấp cói nguyên liệu, tấm cói hoặc bán thành phẩm cho studio thiết kế và hướng tới thị trường quốc tế dài hạn.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <Reveal className="cta-content">
          <span className="section-label" style={{ color: 'var(--accent-gold)' }}>Báo giá</span>
          <h2 className="cta-title">Nhận Báo Giá Ngay</h2>
          <p className="cta-text">Liên hệ với chúng tôi để nhận báo giá chi tiết cho đơn hàng doanh nghiệp.</p>
          <SocialLinks />
        </Reveal>
      </section>
    </>
  )
}
