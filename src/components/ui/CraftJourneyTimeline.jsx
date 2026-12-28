import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { playWoodTap } from '../../utils/audioEffects'
import { BrandIcon } from './BrandIcon'
import ShuttleWeaveReveal, { ShuttleLoomTrack, ShuttleStageWeave } from '../motion/ShuttleWeaveReveal'

gsap.registerPlugin(ScrollTrigger)

const steps = [
  {
    id: 1,
    stepNum: '01',
    badge: 'Bước 01',
    title: 'Gieo Trồng & Tuyển Chọn Cói',
    tagline: 'Cánh đồng cói 25 ha ven đầm Ô Loan',
    icon: 'plant',
    image: '/assets/images/hero_social_impact.jpg',
    imageCaption: 'Cánh đồng cói Phú Tân ven đầm Ô Loan, xã An Cư, Tuy An',
    detail: 'Tại làng nghề Phú Tân (xã An Cư, huyện Tuy An, tỉnh Phú Yên), cây cói được canh tác tự nhiên ven đầm Ô Loan. Nghệ nhân cắt cói ở vùng nước mặn sình bùn từ 2–3 giờ sáng (hai vụ chính tháng 5 và tháng 7 âm lịch), chọn từng cọng cói già thân tròn đều, sợi dai.',
    highlight: '100% nguyên liệu bản địa Phú Yên ven đầm Ô Loan',
    stat: '25 ha vùng nguyên liệu'
  },
  {
    id: 2,
    stepNum: '02',
    badge: 'Bước 02',
    title: 'Chẻ Sợi & Phơi Nắng Gió Xứ Nẫu',
    tagline: 'Phơi 2–3 nắng tốt kết hợp trạm đo ẩm LoRa năng lượng mặt trời',
    icon: 'sun',
    image: '/assets/images/iot_drying_yard.jpg',
    imageCaption: 'Sân phơi cói Phú Tân bên đầm Ô Loan cùng cảm biến LoRa ngoài trời',
    detail: 'Cói tươi sau khi chẻ sợi được trải phơi 2–3 nắng tốt để sợi khô kiệt tự nhiên, lên màu mật ong chuẩn và ăn màu nhuộm. Kết hợp trạm đo ẩm LoRa ngoài sân phơi giúp bà con chủ động thu cói vào hiên ngay khi trời chuyển mưa.',
    highlight: 'Phơi 2–3 nắng tốt tự nhiên, 0% hóa chất chống mốc',
    stat: '2–3 nắng tốt tự nhiên'
  },
  {
    id: 3,
    stepNum: '03',
    badge: 'Bước 03',
    title: 'Nhuộm Màu & Phơi Khô Lõi Lần 2',
    tagline: 'Họa tiết Đông Hồ, Chăm Pa & bảng sắc thổ cẩm',
    icon: 'palette',
    image: '/assets/images/hero_care_guide.jpg',
    imageCaption: 'Nhuộm sắc văn hóa & kiểm soát ẩm chặt chẽ trước khi đưa lên khung dệt',
    detail: 'Những bó cói được nhúng vào nồi nước màu đang sôi với các tông màu lấy cảm hứng từ văn hóa bản địa, sau đó phơi khô hẳn từ lõi (ngưỡng an toàn ≤ 60%) rồi mới cuộn lại hoặc đưa vào dệt để tuyệt đối không phát sinh mốc ngầm.',
    highlight: 'Phơi khô hoàn toàn từ lõi, không hóa chất nặng mùi',
    stat: 'Ngưỡng ẩm chuẩn ≤ 60%'
  },
  {
    id: 4,
    stepNum: '04',
    badge: 'Bước 04',
    title: 'Đan Tay Thủ Công Truyền Đời',
    tagline: 'Kỹ thuật hơn 100 năm di sản làng nghề Phú Tân',
    icon: 'craft',
    image: '/assets/images/artisan_weaving.jpg',
    imageCaption: 'Bàn tay nghệ nhân Phú Tân giữ trọn bí quyết nghề truyền đời',
    detail: 'Giữ nguyên toàn bộ bí quyết dệt, đan ô vuông (basket-weave), đan xoáy ốc (coiling), đan xòe nan, bo mép và may viền tay tại nhà dân. Chiếu Nẫu không mở xưởng riêng cạnh tranh mà đặt hàng theo lô qua HTX An Cư.',
    highlight: '219 hộ gia đình & trên 550 lao động trực tiếp',
    stat: '550+ lao động làng nghề'
  },
  {
    id: 5,
    stepNum: '05',
    badge: 'Bước 05',
    title: 'Cách Tân Sản Phẩm & Chuẩn QC Xuất Xưởng',
    tagline: 'Cối Nắng Ban Mê, Quạt Thổ Cẩm, Thảm Mặt Trời & Đóng gói QR',
    icon: 'sparkle',
    image: '/assets/images/iot_packaging_qr.jpg',
    imageCaption: 'Đóng gói giấy sinh thái kèm gói hút ẩm silica, thẻ báo ẩm & mã QR Chiếu Nẫu',
    detail: 'Từ chiếu truyền thống biên lợi nhuận thấp, sợi cói Phú Tân trở thành sản phẩm phân khúc trung–cao cấp với tiền công giả định 200.000₫/túi (khoảng 66.000₫/giờ — cao hơn gần 12 lần mức 5.625₫/giờ), kiểm định QC chặt chẽ trước khi đến tay khách hàng.',
    highlight: 'Nâng thu nhập lên khoảng 66.000₫/giờ (SDG 1.4 & SDG 8)',
    stat: 'Gần 12× thu nhập/giờ lao động'
  }
]

export default function CraftJourneyTimeline() {
  const [activeStep, setActiveStep] = useState(0)
  const containerRef = useRef(null)
  const cardRefs = useRef([])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 961px)',
        isMobile: '(max-width: 960px)'
      },
      (context) => {
        const { isMobile } = context.conditions
        cardRefs.current.forEach((el, idx) => {
          if (!el) return
          ScrollTrigger.create({
            trigger: el,
            start: isMobile ? 'top 64%' : 'top 56%',
            end: isMobile ? 'bottom 46%' : 'bottom 42%',
            onEnter: () => setActiveStep(idx),
            onEnterBack: () => setActiveStep(idx)
          })
        })
      },
      containerRef
    )

    return () => mm.revert()
  }, [])

  const handleSelectStep = (idx) => {
    setActiveStep(idx)
    playWoodTap()
  }

  const current = steps[activeStep]

  return (
    <section ref={containerRef} className="craft-journey-section" aria-label="Quy trình thủ công làng nghề">
      <div className="section-header">
        <span className="section-label">Kể chuyện theo nhịp cuộn</span>
        <h2 className="section-title">Hành Trình Tinh Hoa Sợi Cói Phú Tân</h2>
        <div className="section-divider" />
        <p className="section-description">
          Cuộn nhẹ xuống để theo dõi trọn vẹn 5 công đoạn từ đồng cói nước mặn bên đầm Ô Loan đến tác phẩm thủ công đạt chuẩn QC & IoT chống mốc.
        </p>
      </div>

      {/* Pinned Scrollytelling Editorial Layout */}
      <div className="scrolly-layout">
        {/* Left: Scrollable Step Narrative Cards (Alternating Left-Right Weft Entrance) */}
        <div className="scrolly-steps-col" role="tablist" aria-label="Các bước quy trình thủ công">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx
            return (
              <ShuttleWeaveReveal key={step.id} index={idx}>
                <div
                  ref={(el) => { cardRefs.current[idx] = el }}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  className={`scrolly-step-card ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelectStep(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleSelectStep(idx)
                    }
                  }}
                >
                  <div className="scrolly-step-top">
                    <span className="scrolly-step-badge">
                      <BrandIcon name={step.icon} size="xs" weight="duotone" />
                      {step.badge} / 05
                    </span>
                    <span className="scrolly-step-stat">{step.stat}</span>
                  </div>
                  <h3 className="scrolly-step-title">{step.title}</h3>
                  <p className="scrolly-step-desc">{step.detail}</p>
                  <div className="scrolly-step-highlight">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{step.highlight}</span>
                  </div>
                </div>
              </ShuttleWeaveReveal>
            )
          })}
        </div>

        {/* Right: Sticky Loom Beam (Wooden Shuttle) + Cinema Frame */}
        <div className="scrolly-visual-col">
          <ShuttleLoomTrack
            triggerRef={containerRef}
            activeStep={activeStep}
            totalSteps={steps.length}
            stepTitle={current.title}
          />
          <div className="scrolly-stage-frame">
            {steps.map((step, idx) => (
              <img
                key={step.id}
                src={step.image}
                alt={step.title}
                className={`scrolly-stage-img ${activeStep === idx ? 'is-active' : ''}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            ))}
            <ShuttleStageWeave stepKey={activeStep} />
            <div className="scrolly-stage-gradient" />
            <div className="scrolly-stage-overlay">
              <div className="scrolly-stage-top">
                <span className="scrolly-stage-counter">
                  CÔNG ĐOẠN {current.stepNum} / 05
                </span>
                <span className="scrolly-stage-icon" aria-hidden="true">
                  <BrandIcon name={current.icon} size="md" weight="duotone" color="#f3dfb8" />
                </span>
              </div>

              <div className="scrolly-stage-caption">
                <span className="scrolly-stage-tagline">{current.tagline}</span>
                <h3>{current.title}</h3>
                <p className="icon-inline-row"><BrandIcon name="pin" size="xs" weight="duotone" color="#e6cb97" /><span>{current.imageCaption}</span></p>
                <div className="scrolly-stage-progress" aria-hidden="true">
                  {steps.map((s, i) => (
                    <span
                      key={s.id}
                      className={`scrolly-stage-dot ${i <= activeStep ? 'is-done' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
