import { useState } from 'react'
import { Link } from 'react-router-dom'
import BeforeAfterSlider from '../components/ui/BeforeAfterSlider'
import CraftJourneyTimeline from '../components/ui/CraftJourneyTimeline'
import SocialImpactBento from '../components/ui/SocialImpactBento'
import HeroSection from '../components/ui/HeroSection'
import ProductCard from '../components/ui/ProductCard'
import SocialLinks from '../components/ui/SocialLinks'
import { IconMedallion } from '../components/ui/BrandIcon'
import KineticMarquee from '../components/motion/KineticMarquee'
import { HeritageMotifLayer } from '../components/motion/HeritageMotifs'
import MagneticWrap from '../components/motion/MagneticWrap'
import UnrollMatReveal from '../components/motion/UnrollMatReveal'
import { products } from '../data/products'
import { useScrollReveal } from '../hooks/useAnimations'

function RevealSection({ className, children, ...props }) {
  const ref = useScrollReveal()
  return <div ref={ref} className={`reveal ${className || ''}`} {...props}>{children}</div>
}

function Accordion() {
  const [active, setActive] = useState(0)
  const items = [
    { icon: 'plant', tone: 'primary', title: 'Sứ mệnh', text: 'Gìn giữ và nâng tầm nghề dệt chiếu cói hơn 100 năm tại Làng nghề Phú Tân (xã An Cư, huyện Tuy An, tỉnh Phú Yên bên cạnh đầm Ô Loan), tạo sinh kế bền vững cho 219 hộ gia đình với trên 550 lao động trực tiếp.' },
    { icon: 'target', tone: 'brass', title: 'Tầm nhìn', text: 'Chuyển đổi từ chiếu truyền thống biên lợi nhuận thấp sang dòng phụ kiện thời trang và đồ gia dụng trung–cao cấp kết hợp họa tiết Đông Hồ & Chăm Pa, nâng thu nhập bình quân lên khoảng 66.000₫/giờ (cao hơn gần 12 lần).' },
    { icon: 'leaf', tone: 'primary', title: 'Giá trị bền vững & IoT chống mốc', text: 'Kết hợp kinh tế tuần hoàn (tận dụng cói ngắn làm lót nồi, lót ly) với quy trình bảo quản chống mốc IoT LoRa – 4G chi phí thấp, hoàn toàn không dùng hóa chất chống mốc nặng mùi.' },
    { icon: 'handshake', tone: 'earth', title: 'Cộng đồng không cạnh tranh', text: 'Không mở xưởng riêng cạnh tranh với làng nghề; đặt hàng theo lô qua HTX An Cư, giữ nguyên kỹ thuật thủ công của nghệ nhân và đóng góp trực tiếp vào SDG 1 (1.4) & SDG 8 Liên Hợp Quốc.' }
  ]

  return (
    <div className="philosophy-content reveal-right">
      {items.map((item, i) => (
        <div key={i} className={`accordion-item ${active === i ? 'active' : ''}`}>
          <div className="accordion-header" onClick={() => setActive(active === i ? -1 : i)}>
            <h3 className="accordion-title icon-inline-row" style={{ gap: '0.75rem' }}>
              <IconMedallion name={item.icon} tone={item.tone} size="sm" />
              <span>{item.title}</span>
            </h3>
            <div className="accordion-icon">
              <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
            </div>
          </div>
          <div className="accordion-body">
            <p>{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <HeroSection
        badge="Thủ công truyền thống Việt Nam"
        title='Gìn Nghề — <em><span style="white-space:nowrap">Giữ Sinh Kế</span></em>'
        subtitle="Từ một chiếc chiếu truyền thống, chúng tôi tạo nên những sản phẩm mang giá trị mới — gìn giữ nghề xưa, lan tỏa bản sắc văn hóa dân tộc và kiến tạo tương lai xanh."
        image="/assets/images/hero_banner.jpg"
        cta={
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
            <MagneticWrap>
              <Link to="/san-pham" className="hero-cta">
                Khám phá sản phẩm
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
            </MagneticWrap>
            <MagneticWrap>
              <Link
                to="/quet-ma"
                className="hero-cta"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  border: '1.5px solid rgba(255, 255, 255, 0.7)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 7V5a2 2 0 0 1 2-2h2"></path>
                  <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
                  <path d="M21 17v2a2 2 0 0 1-2 2h-2"></path>
                  <path d="M7 21H5a2 2 0 0 1-2-2v-2"></path>
                  <rect x="7" y="7" width="10" height="10" rx="1.5"></rect>
                </svg>
                Quét mã / Xác thực
              </Link>
            </MagneticWrap>
          </div>
        }
      />

      {/* Dual-Direction Velocity-Reactive Heritage Marquee */}
      <KineticMarquee />

      {/* Quote Banner — Trải chiếu cói theo nhịp cuộn */}
      <UnrollMatReveal
        className="unroll-mat-quote-section"
        rollLabel="PHÚ TÂN 1924 • TRẢI CHIẾU DI SẢN"
      >
        <div className="quote-banner quote-banner--mat">
          <p className="quote-text">Từ một chiếc chiếu truyền thống, chúng tôi tạo nên những sản phẩm mang giá trị mới – gìn giữ nghề xưa, lan tỏa bản sắc văn hóa dân tộc và kiến tạo tương lai xanh.</p>
        </div>
      </UnrollMatReveal>

      {/* Products */}
      <section className="section section-cream section-with-motifs" id="products">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <RevealSection className="section-header">
            <span className="section-label">Sản phẩm thủ công</span>
            <h2 className="section-title">Hệ Sinh Thái Sản Phẩm</h2>
            <div className="section-divider"></div>
            <p className="section-description">Mỗi sản phẩm là sự kết hợp giữa kỹ thuật đan truyền thống và thiết kế hiện đại, mang đến vẻ đẹp tự nhiên cho cuộc sống hàng ngày.</p>
          </RevealSection>
          <div className="products-grid stagger-children">
            {products.map((p, idx) => <ProductCard key={p.id} product={p} index={idx} />)}
          </div>
        </div>
      </section>

      {/* Before / After Transformation Slider */}
      <section className="section section-cream section-with-motifs" style={{ paddingTop: '1rem', paddingBottom: '3.5rem' }}>
        <HeritageMotifLayer variant="lagoon-waves" />
        <div className="section-inner">
          <BeforeAfterSlider />
        </div>
      </section>

      {/* Craft Journey 5-Step Pinned Scrollytelling */}
      <section className="section section-with-motifs" id="quy-trinh">
        <HeritageMotifLayer variant="cham-floral" />
        <div className="section-inner">
          <CraftJourneyTimeline />

          {/* Editorial Highlight Card: Quy trình IoT Chống Mốc (with Nano Banana warehouse photo) */}
          <div
            style={{
              marginTop: '3.5rem',
              background: 'linear-gradient(135deg, #1a2e1a 0%, #244724 100%)',
              color: '#ffffff',
              borderRadius: '20px',
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              alignItems: 'stretch',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid rgba(201, 169, 110, 0.28)'
            }}
          >
            <div style={{ padding: '2.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ display: 'inline-block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent-gold)', marginBottom: '0.6rem' }}>
                Hạ tầng kỹ thuật bảo vệ chất lượng cao cấp
              </span>
              <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1.6rem', color: '#ffffff' }}>
                Quy Trình IoT Chống Mốc LoRa – 4G Tại Phú Tân
              </h3>
              <p style={{ margin: '0 0 1.35rem 0', fontSize: '0.94rem', color: 'rgba(255,255,255,0.88)', lineHeight: 1.65 }}>
                <strong>Máy chỉ đo và báo ẩm, không thay thế bàn tay nghệ nhân.</strong> Hệ thống cảm biến ESP32 + SHT30 dùng năng lượng mặt trời truyền sóng LoRa về đầu thu trung tâm tại HTX An Cư, cảnh báo đa kênh qua Zalo, loa HTX và gọi điện Tổ trưởng kho — bảo vệ trọn vẹn từng lô túi cói 750.000₫ không mốc, không hóa chất.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
                <MagneticWrap>
                  <Link
                    to="/iot"
                    className="hero-cta"
                    style={{ opacity: 1, transform: 'none', backgroundColor: 'var(--accent-gold)', color: '#1a2e1a', fontWeight: 700 }}
                  >
                    Khám phá Quy trình IoT Chống Mốc
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                  </Link>
                </MagneticWrap>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>
                  Ngưỡng ẩm 60/65/70/75% • 7 bước • Lộ trình 3 đợt
                </span>
              </div>
            </div>

            <div className="iot-editorial-photo" style={{ position: 'relative', minHeight: '260px', overflow: 'hidden' }}>
              <img
                src="/assets/images/iot_warehouse_hero.jpg"
                alt="Kho cói HTX An Cư xếp kệ thoáng khí gắn cảm biến IoT LoRa"
                loading="lazy"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, rgba(26,46,26,0.45) 0%, transparent 45%)',
                  pointerEvents: 'none'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="section section-cream section-with-motifs" id="philosophy">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <RevealSection className="section-header">
            <span className="section-label">Triết lý thương hiệu</span>
            <h2 className="section-title">Giá Trị Cốt Lõi</h2>
            <div className="section-divider"></div>
          </RevealSection>
          <div className="philosophy-grid">
            <div className="philosophy-image reveal-left">
              <img src="/assets/images/artisan_weaving.jpg" alt="Nghệ nhân đan chiếu cói" />
            </div>
            <Accordion />
          </div>
        </div>
      </section>

      {/* Social Impact Bento Grid */}
      <section className="section section-with-motifs" id="tac-dong">
        <HeritageMotifLayer variant="lagoon-waves" />
        <div className="section-inner">
          <SocialImpactBento />
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="contact">
        <RevealSection className="cta-content">
          <span className="section-label" style={{ color: 'var(--accent-gold)' }}>Liên hệ với chúng tôi</span>
          <h2 className="cta-title">Kết Nối Với Chiếu Nẫu</h2>
          <p className="cta-text">Bạn muốn tìm hiểu thêm về sản phẩm hoặc đặt hàng? Hãy liên hệ với chúng tôi qua các kênh bên dưới.</p>
          <SocialLinks />
        </RevealSection>
      </section>
    </>
  )
}
