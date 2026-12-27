import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HeroSection from '../components/ui/HeroSection'
import SocialLinks from '../components/ui/SocialLinks'
import { BrandIcon, IconMedallion } from '../components/ui/BrandIcon'
import { HeritageMotifLayer } from '../components/motion/HeritageMotifs'
import MagneticWrap from '../components/motion/MagneticWrap'
import { useScrollReveal } from '../hooks/useAnimations'
import '../styles/iot.css'

gsap.registerPlugin(ScrollTrigger)

function Reveal({ className, children }) {
  const ref = useScrollReveal()
  return <div ref={ref} className={`reveal ${className || ''}`}>{children}</div>
}

const THRESHOLD_STAGES = [
  {
    id: 'phoi-lan-1',
    name: 'Cói sau chẻ đang phơi',
    warn: 65,
    danger: 75,
    warnText: 'Trên 65%',
    dangerText: 'Trên 75%',
    action: 'Trời mưa phải thu ngay vào hiên'
  },
  {
    id: 'phoi-lan-2',
    name: 'Cói sau nhuộm đang phơi',
    warn: 60,
    danger: 70,
    warnText: 'Trên 60%',
    dangerText: 'Trên 70%',
    action: 'Chưa khô tuyệt đối không cho dệt'
  },
  {
    id: 'luu-kho',
    name: 'Kho cói khô và kho thành phẩm',
    warn: 60,
    danger: 70,
    warnText: 'Trên 60%',
    dangerText: 'Trên 70%',
    action: 'Kệ cách nền 20 cm, cách tường 30 cm'
  }
]

const BOTTLENECKS = [
  {
    num: '01',
    title: 'Phơi lần 1 sau khi chẻ cói',
    desc: 'Cần phơi 2–3 nắng tốt để cói lên màu mật ong và ăn màu nhuộm; nếu gặp mưa hoặc trời âm u, sợi cói bị thâm và mốc ngay từ đầu.'
  },
  {
    num: '02',
    title: 'Phơi lần 2 sau khi nhuộm',
    desc: 'Sau khi nhúng bó cói vào nồi nước màu đang sôi, thợ phải phơi cho khô hẳn mới được đưa vào dệt; nếu phơi chưa khô đã cuộn lại sẽ gây mốc ngầm trong lõi, đến khi dệt xong mới phát hiện mùi hôi và sẫm màu.'
  },
  {
    num: '03',
    title: 'Lưu kho nền đất, mái tôn',
    desc: 'Kho hộ dân thường thiếu gió lưu thông; khi độ ẩm vượt quá 70% kéo dài 2–3 ngày, cói khô và thành phẩm sẽ xuất hiện đốm trắng, mùi hôi.'
  }
]

const SEVEN_STEPS = [
  {
    step: '01',
    icon: 'gauge',
    tagline: 'Kiểm soát ngay từ nguyên liệu',
    stat: 'Máy cầm tay ~600.000₫',
    image: '/assets/images/hero_social_impact.jpg',
    imageCaption: 'Kiểm tra độ ẩm bó cói thu hoạch từ cánh đồng Phú Tân',
    title: 'Kiểm tra cói đầu vào',
    desc: 'Sử dụng máy đo ẩm cầm tay (khoảng 600.000 đồng) để kiểm tra độ ẩm nguyên liệu trước khi đưa vào xử lý.'
  },
  {
    step: '02',
    icon: 'sun',
    tagline: 'Ngưỡng phơi sau chẻ: >65% / >75%',
    stat: '2–3 nắng tốt tự nhiên',
    image: '/assets/images/iot_drying_yard.jpg',
    imageCaption: 'Sân phơi cói Phú Tân bên đầm Ô Loan với cảm biến LoRa ngoài trời',
    title: 'Phơi lần 1 sau chẻ cói',
    desc: 'Phơi đủ 2–3 nắng tốt để sợi cói đạt độ dẻo và màu mật ong chuẩn. Trời mưa phải thu ngay vào hiên.'
  },
  {
    step: '03',
    icon: 'palette',
    tagline: 'Ngưỡng phơi sau nhuộm: >60% / >70%',
    stat: 'Khô hẳn từ lõi mới dệt',
    image: '/assets/images/hero_care_guide.jpg',
    imageCaption: 'Phơi khô kiệt lõi cói sau khi nhuộm để chặn mốc ngầm',
    title: 'Phơi lần 2 sau nhuộm màu',
    desc: 'Phơi khô hẳn từ lõi trước khi cuộn hoặc đưa lên khung dệt để tránh mốc ngầm gây mùi hôi và sẫm màu.'
  },
  {
    step: '04',
    icon: 'leaf',
    tagline: 'Không hóa chất chống mốc nặng mùi',
    stat: 'Vôi bột + Hun bồ kết',
    image: '/assets/images/iot_warehouse_hero.jpg',
    imageCaption: 'Vệ sinh kho HTX sạch thoáng bằng vôi bột và bồ kết tự nhiên',
    title: 'Vệ sinh và xử lý kho sạch',
    desc: 'Quét dọn kho, rắc vôi bột dưới nền và đốt bồ kết hun kho trước khi nhập hàng mới; tuyệt đối không sử dụng hóa chất chống mốc nặng mùi để giữ uy tín sản phẩm sạch.'
  },
  {
    step: '05',
    icon: 'package',
    tagline: 'Bảo vệ & Kể chuyện di sản',
    stat: 'Giấy + Silica + Thẻ ẩm + QR',
    image: '/assets/images/iot_packaging_qr.jpg',
    imageCaption: 'Bao bì giấy mộc, gói hút ẩm silica, thẻ báo ẩm và mã QR Chiếu Nẫu',
    title: 'Đóng gói bảo vệ và gắn QR',
    desc: 'Đóng gói sản phẩm bằng bao bì giấy, đặt kèm gói hút ẩm silica và thẻ báo ẩm, đồng thời dán mã QR Chiếu Nẫu kể câu chuyện về cánh đồng cói Phú Tân và tên nghệ nhân làm ra sản phẩm.'
  },
  {
    step: '06',
    icon: 'wind',
    tagline: 'Ngưỡng lưu kho: >60% / >70%',
    stat: 'Cách nền 20 cm • Tường 30 cm',
    image: '/assets/images/iot_warehouse_hero.jpg',
    imageCaption: 'Kệ gỗ thoáng khí cách nền 20 cm, cách tường 30 cm giám sát bằng cảm biến SHT30',
    title: 'Xếp kệ đạt chuẩn và thông gió',
    desc: 'Xếp nguyên liệu và thành phẩm lên kệ cao (cách nền 20 cm, cách tường 30 cm) và bật quạt thông gió khi cảm biến báo ẩm cao.'
  },
  {
    step: '07',
    icon: 'seal',
    tagline: 'Bảo toàn giá trị sản phẩm 750.000₫',
    stat: '5 tiêu chí QC nghiêm ngặt',
    image: '/assets/images/iot_packaging_qr.jpg',
    imageCaption: 'Kiểm định QC lần cuối trước khi xuất xưởng từ HTX An Cư',
    title: 'Kiểm tra QC cuối cùng',
    desc: 'Kiểm định toàn diện về mốc, mùi hôi, màu sắc và đường may viền trước khi giao hàng theo đúng quy chuẩn của Chiếu Nẫu.'
  }
]

const ROADMAP_PHASES = [
  {
    phase: 'Đợt 1 (2–4 tuần)',
    budget: 'Ngân sách khoảng 5–7 triệu đồng',
    title: 'Thí điểm & Chứng minh hiệu quả',
    desc: 'Lắp đặt 5 bộ đo tại kho hộ dân và kho HTX, 1 trạm đo ngoài sân phơi và 1 đầu thu trung tâm tại HTX. Tiêu chí đánh giá là số lô hàng bị mốc giảm xuống.'
  },
  {
    phase: 'Đợt 2 (1–3 tháng)',
    budget: 'Ngân sách khoảng 10–15 triệu đồng',
    title: 'Chuẩn hóa thiết bị & Đóng gói',
    desc: 'Bổ sung thêm quạt thông gió, máy hút ẩm cũ và thống nhất quy chuẩn đóng gói giấy kèm thẻ báo ẩm trên toàn tổ hợp tác.'
  },
  {
    phase: 'Đợt 3 (3–6 tháng)',
    budget: 'Tự chủ chi phí từ doanh thu',
    title: 'Gắn QR đồng loạt & Mở rộng kênh bán',
    desc: 'Triển khai dán mã QR đồng loạt, đẩy mạnh bán túi Cối Nắng Ban Mê, quạt thổ cẩm, thảm mặt trời trên sàn thương mại điện tử và kênh khách sạn, homestay; trích một phần tiền lãi để tự chủ chi phí sim 4G và bảo trì thiết bị.'
  }
]

const BILL_OF_MATERIALS = [
  { item: 'Mạch ESP32 + cảm biến SHT30 + pin + tấm nắng', qty: '6 bộ', cost: '450.000 – 550.000 đồng/bộ' },
  { item: 'Đầu thu LoRa 4G đặt tại HTX', qty: '1 bộ', cost: 'Khoảng 2.000.000 đồng' },
  { item: 'Máy đo ẩm cầm tay', qty: '1 cái', cost: 'Khoảng 600.000 đồng' },
  { item: 'Quạt thông gió 25W', qty: '2 cái', cost: 'Khoảng 400.000 đồng/cái' },
  { item: 'Gói hút ẩm silica + thẻ báo ẩm', qty: '100 bộ', cost: 'Khoảng 5.000 đồng/bộ' },
  { item: 'Sim 4G dùng chung', qty: '1 sim', cost: 'Khoảng 50.000 đồng/tháng' }
]

const OPERATION_ROLES = [
  {
    icon: 'handshake',
    tone: 'primary',
    group: 'HTX An Cư & Nghệ nhân Trần Thị Mỹ Trang',
    duties: 'Điều phối đơn hàng theo lô (ưu tiên đơn hàng giá cao cho các hộ giữ kho khô, không mốc), giữ chuẩn QC và bảo tồn kỹ thuật dệt.'
  },
  {
    icon: 'megaphone',
    tone: 'earth',
    group: 'Tổ trưởng kho',
    duties: 'Tiếp nhận cảnh báo mức đỏ (khi ẩm rất cao quá 2 tiếng) và điều phối mở quạt, trở cói, thu cói khi trời mưa.'
  },
  {
    icon: 'broadcast',
    tone: 'brass',
    group: 'Tổ trẻ (2–3 thanh niên trong làng có phụ cấp)',
    duties: 'Đảm nhiệm kiểm tra pin, lau cảm biến vào thứ 7 hàng tuần, theo dõi số liệu trực tuyến và làm mã QR kể chuyện di sản.'
  },
  {
    icon: 'grains',
    tone: 'primary',
    group: 'Hộ dân, thợ dệt, thợ nhuộm',
    duties: 'Trực tiếp theo dõi cảnh báo, thực hiện phơi – thu – dệt – may viền và ghi chép đầy đủ vào Sổ theo dõi kho 5 cột.'
  }
]

export default function IoTProcessPage() {
  const [selectedStageId, setSelectedStageId] = useState('luu-kho')
  const [humidity, setHumidity] = useState(56)
  const [overTwoHours, setOverTwoHours] = useState(false)
  const [activeSevenStep, setActiveSevenStep] = useState(0)

  const stepsSectionRef = useRef(null)
  const stepCardRefs = useRef([])

  useEffect(() => {
    const container = stepsSectionRef.current
    if (!container) return

    const ctx = gsap.context(() => {
      stepCardRefs.current.forEach((el, idx) => {
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 56%',
          end: 'bottom 42%',
          onEnter: () => setActiveSevenStep(idx),
          onEnterBack: () => setActiveSevenStep(idx)
        })
      })
    }, stepsSectionRef)

    return () => ctx.revert()
  }, [])

  const stage = THRESHOLD_STAGES.find((s) => s.id === selectedStageId) || THRESHOLD_STAGES[2]
  const currentStep = SEVEN_STEPS[activeSevenStep]

  const level = humidity > stage.danger ? 'danger' : humidity > stage.warn ? 'warn' : 'safe'
  const callTriggered = level === 'danger' && overTwoHours

  const zaloMessage =
    stage.id === 'luu-kho' && humidity === 78
      ? '"Kho HTX ẩm 78%, mở quạt, kiểm tra lô cói phơi ngày 3/9"'
      : level === 'safe'
        ? 'Không phát tin nhắn cảnh báo — độ ẩm nằm trong ngưỡng an toàn.'
        : `"${stage.name} đạt ${humidity}% (${level === 'danger' ? 'ẩm rất cao' : 'ẩm cao'}). Mở quạt, kiểm tra ngay — ${stage.action}."`

  return (
    <>
      <HeroSection
        badge="Quy trình kỹ thuật ngày 06/09/2026"
        title='Quy Trình IoT <em>Bảo Quản Chống Mốc</em>'
        subtitle="Hạ tầng kỹ thuật chi phí thấp tại làng nghề Phú Tân & HTX An Cư — kiểm soát nhiệt độ và độ ẩm kho để bảo vệ chất lượng đầu ra cho từng lô sản phẩm thủ công cao cấp."
        image="/assets/images/iot_warehouse_hero.jpg"
        inner
      />

      {/* Nguyên tắc vận hành & 3 điểm nghẽn ẩm mốc */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="iot-waves" />
        <div className="section-inner">
          <div className="iot-principle-banner">
            <div className="iot-principle-icon" aria-hidden="true">
              <BrandIcon name="shield" size={30} weight="duotone" color="#e6cb97" />
            </div>
            <div>
              <h3>Nguyên Tắc Bất Di Bất Dịch: Máy Chỉ Đo & Báo Ẩm, Không Thay Thế Bàn Tay Con Người</h3>
              <p>
                Toàn bộ bí quyết nghề nghiệp như kỹ thuật chọn cói, pha màu nhuộm, dệt, bo mép và may viền tay vẫn được giữ nguyên tại nhà dân và trong tay nghệ nhân, <strong>tuyệt đối không đưa lên mạng</strong>. Hệ thống công nghệ chỉ thu thập và truyền tải hai thông số là <strong>nhiệt độ và độ ẩm kho</strong>.
              </p>
            </div>
          </div>

          <Reveal className="section-header" style={{ marginTop: '3.5rem' }}>
            <span className="section-label">Thực tế sợi cói nước mặn Phú Tân</span>
            <h2 className="section-title">Ba Điểm Nghẽn Gây Ẩm Mốc & Tiêu Chuẩn QC</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Sợi cói Phú Tân trồng ở vùng đất ẩm nước mặn nên thu hoạch về vốn đã nặng nước. Nếu không kiểm soát tốt độ ẩm, sản phẩm sẽ hỏng ngay ở ba khâu nhạy cảm nhất:
            </p>
          </Reveal>

          <div className="iot-arch-grid">
            {BOTTLENECKS.map((b) => (
              <div key={b.num} className="iot-tier-card">
                <span className="iot-tier-badge">Điểm nghẽn #{b.num}</span>
                <h3>{b.title}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2rem', padding: '1.35rem 1.6rem', borderRadius: '12px', backgroundColor: '#faf7f2', borderLeft: '4px solid var(--accent-warm)' }}>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
              <strong>Tiêu chuẩn kiểm soát chất lượng (QC) Chiếu Nẫu:</strong> Mọi lô hàng đều phải kiểm tra nghiêm ngặt tình trạng <strong>mốc, mùi hôi, sẫm màu, độ đều màu và mép bung</strong>. Chỉ cần một lô hàng bị mốc sẽ làm mất niềm tin của khách hàng đối với sản phẩm túi giá 750.000 đồng, gây thiệt hại công sức và chi phí nhuộm lại hoặc hủy bỏ hàng.
            </p>
          </div>
        </div>
      </section>

      {/* Kiến trúc hệ thống 3 tầng LoRa - 4G */}
      <section className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Thiết kế phù hợp hạ tầng nông thôn</span>
            <h2 className="section-title">Kiến Trúc IoT 3 Tầng LoRa – 4G & Cảnh Báo Đa Kênh</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Đơn giản, tiết kiệm chi phí và không yêu cầu từng hộ dân phải lắp đặt mạng internet hay kéo dây điện phức tạp ra kho.
            </p>
          </Reveal>

          <div className="iot-arch-grid">
            <div className="iot-tier-card">
              <span className="iot-tier-badge">Tầng 1 • Hộ dân & Kho HTX</span>
              <h3>Bộ đo ESP32 + SHT30 năng lượng mặt trời</h3>
              <p>
                Mỗi điểm lắp đặt một bộ đo gồm mạch <strong>ESP32</strong> kết hợp cảm biến nhiệt độ – độ ẩm <strong>SHT30</strong>, sử dụng pin và tấm năng lượng mặt trời nhỏ. Truyền dữ liệu qua sóng vô tuyến <strong>LoRa</strong> tầm xa (khoảng cách <strong>1–2 km</strong>).
              </p>
              <div className="iot-tier-meta">Chi phí khoảng 400.000 – 550.000 đồng/bộ</div>
            </div>

            <div className="iot-tier-card">
              <span className="iot-tier-badge">Tầng 2 • Trung tâm HTX An Cư</span>
              <h3>Đầu thu trung tâm LoRa 4G dùng chung</h3>
              <p>
                Một đầu thu trung tâm LoRa 4G duy nhất đặt tại nhà <strong>HTX An Cư</strong>, gom dữ liệu từ tất cả các bộ đo trong làng và đẩy số liệu lên phần mềm trực tuyến miễn phí.
              </p>
              <div className="iot-tier-meta">Đầu thu ~2.000.000₫ • 1 sim 4G chung ~50.000₫/tháng (quỹ HTX)</div>
            </div>

            <div className="iot-tier-card">
              <span className="iot-tier-badge">Tầng 3 • Giám sát & 3 lớp cảnh báo</span>
              <h3>Phù hợp mọi lứa tuổi trong làng nghề</h3>
              <p>
                <strong>1. Zalo tự động</strong> cho hộ dân kèm hướng dẫn thao tác.<br />
                <strong>2. Phát loa tại nhà HTX An Cư</strong> cho nghệ nhân lớn tuổi không dùng smartphone.<br />
                <strong>3. Gọi điện tự động cho Tổ trưởng HTX</strong> nếu độ ẩm duy trì mức "rất cao" quá 2 tiếng chưa xử lý.
              </p>
              <div className="iot-tier-meta">Không bỏ sót cảnh báo cả ngày lẫn đêm</div>
            </div>
          </div>
        </div>
      </section>

      {/* Bộ mô phỏng ngưỡng độ ẩm + Bảng ngưỡng chuẩn */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="lagoon-waves" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Bảng ngưỡng chuẩn hóa</span>
            <h2 className="section-title">Ngưỡng Độ Ẩm & Minh Họa Cơ Chế Cảnh Báo</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Bảng ngưỡng độ ẩm chuẩn được in và dán trực tiếp tại kho HTX cũng như kho của từng hộ dân. Bạn có thể chọn khâu sản xuất và kéo mức độ ẩm bên dưới để xem phản ứng của 3 kênh cảnh báo theo đúng quy trình.
            </p>
          </Reveal>

          <div className="iot-sim-box">
            <div className="iot-sim-grid">
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.6rem' }}>
                  1. Chọn khâu sản xuất / lưu trữ
                </div>
                <div className="iot-stage-tabs">
                  {THRESHOLD_STAGES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`iot-stage-btn ${selectedStageId === item.id ? 'active' : ''}`}
                      onClick={() => setSelectedStageId(item.id)}
                    >
                      <span>{item.name}</span>
                      <small>&gt;{item.warn}% / &gt;{item.danger}%</small>
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.4rem' }}>
                  2. Điều chỉnh độ ẩm đo từ cảm biến SHT30
                </div>
                <div className="iot-slider-header">
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Độ ẩm hiện tại:</span>
                  <span className={`iot-humidity-readout ${level}`}>{humidity}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={90}
                  value={humidity}
                  onChange={(e) => setHumidity(Number(e.target.value))}
                  className="iot-range-input"
                  aria-label="Độ ẩm đo từ cảm biến SHT30"
                />

                <div className="iot-preset-row">
                  <button
                    type="button"
                    className="iot-preset-btn"
                    onClick={() => { setHumidity(55); setOverTwoHours(false) }}
                  >
                    An toàn (55%)
                  </button>
                  <button
                    type="button"
                    className="iot-preset-btn"
                    onClick={() => { setHumidity(stage.warn + 3); setOverTwoHours(false) }}
                  >
                    Ẩm cao ({stage.warn + 3}%)
                  </button>
                  <button
                    type="button"
                    className="iot-preset-btn iot-preset-btn--danger"
                    onClick={() => { setSelectedStageId('luu-kho'); setHumidity(78); setOverTwoHours(true) }}
                  >
                    Thử ví dụ: Kho HTX ẩm 78% (&gt;2h)
                  </button>
                </div>

                <label className="iot-duration-toggle">
                  <input
                    type="checkbox"
                    checked={overTwoHours}
                    onChange={(e) => setOverTwoHours(e.target.checked)}
                  />
                  <span>Ẩm mức "rất cao" duy trì quá 2 tiếng chưa có người xử lý</span>
                </label>
              </div>

              <div>
                <div className={`iot-status-banner ${level}`}>
                  <div className="icon-inline-row" style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                    {level === 'safe' && <><BrandIcon name="check" size="md" weight="duotone" /><span>Trạng thái an toàn — Trong ngưỡng bảo quản</span></>}
                    {level === 'warn' && <><BrandIcon name="warning" size="md" weight="duotone" /><span>Ẩm cao ({stage.warnText}) — Mở quạt, kiểm tra ngay</span></>}
                    {level === 'danger' && <><BrandIcon name="siren" size="md" weight="duotone" /><span>Ẩm rất cao ({stage.dangerText}) — Xử lý ngay lập tức</span></>}
                  </div>
                  <div style={{ fontSize: '0.88rem' }}>
                    <strong>Yêu cầu thao tác đi kèm:</strong> {stage.action}
                  </div>
                </div>

                <div className="iot-channels-list">
                  <div className={`iot-channel-item ${level === 'warn' ? 'active-warn' : level === 'danger' ? 'active-danger' : ''}`}>
                    <div className="iot-channel-header">
                      <span className="icon-inline-row"><BrandIcon name="chat" size="sm" weight="duotone" />Kênh 1: Nhắn tin Zalo tự động cho hộ dân</span>
                      <span className={`iot-channel-pill ${level === 'safe' ? 'standby' : level === 'warn' ? 'triggered-warn' : 'triggered-danger'}`}>
                        {level === 'safe' ? 'Chờ' : 'Đã gửi'}
                      </span>
                    </div>
                    <p className="iot-channel-body">{zaloMessage}</p>
                  </div>

                  <div className={`iot-channel-item ${level === 'warn' ? 'active-warn' : level === 'danger' ? 'active-danger' : ''}`}>
                    <div className="iot-channel-header">
                      <span className="icon-inline-row"><BrandIcon name="speaker" size="sm" weight="duotone" />Kênh 2: Phát loa tại nhà HTX An Cư</span>
                      <span className={`iot-channel-pill ${level === 'safe' ? 'standby' : level === 'warn' ? 'triggered-warn' : 'triggered-danger'}`}>
                        {level === 'safe' ? 'Im lặng' : 'Đang phát loa'}
                      </span>
                    </div>
                    <p className="iot-channel-body">
                      {level === 'safe'
                        ? 'Hệ thống ở trạng thái giám sát bình thường.'
                        : `Thông báo bằng giọng nói cho nghệ nhân lớn tuổi không dùng smartphone để kịp thời trở cói hoặc che chắn (${stage.action}).`}
                    </p>
                  </div>

                  <div className={`iot-channel-item ${callTriggered ? 'active-danger' : ''}`}>
                    <div className="iot-channel-header">
                      <span className="icon-inline-row"><BrandIcon name="phone" size="sm" weight="duotone" />Kênh 3: Gọi điện tự động cho Tổ trưởng HTX</span>
                      <span className={`iot-channel-pill ${callTriggered ? 'triggered-danger' : 'standby'}`}>
                        {callTriggered ? 'Đang gọi khẩn' : 'Chưa kích hoạt'}
                      </span>
                    </div>
                    <p className="iot-channel-body">
                      {callTriggered
                        ? `Độ ẩm ${humidity}% duy trì mức rất cao quá 2 tiếng chưa có người xử lý — tự động gọi báo Tổ trưởng kho điều phối mở quạt, trở cói, thu cói ngay.`
                        : 'Chỉ kích hoạt khi độ ẩm duy trì mức "rất cao" quá 2 tiếng mà chưa có người xử lý.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="iot-table-wrap" style={{ marginTop: '2.25rem' }}>
            <table className="iot-table">
              <thead>
                <tr>
                  <th>Khâu sản xuất / Lưu trữ</th>
                  <th>Ẩm cao (Mở quạt, kiểm tra)</th>
                  <th>Ẩm rất cao (Xử lý ngay)</th>
                  <th>Yêu cầu thao tác đi kèm</th>
                </tr>
              </thead>
              <tbody>
                {THRESHOLD_STAGES.map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 600 }}>{row.name}</td>
                    <td style={{ color: '#b45309', fontWeight: 700 }}>{row.warnText}</td>
                    <td style={{ color: '#b91c1c', fontWeight: 700 }}>{row.dangerText}</td>
                    <td>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Quy trình 7 bước bảo quản khép kín — Pinned Scrollytelling */}
      <section ref={stepsSectionRef} className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="cham-floral" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Kể chuyện theo nhịp cuộn • Chuẩn hóa khép kín</span>
            <h2 className="section-title">Quy Trình 7 Bước Bảo Quản Chống Mốc</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Cuộn qua từng bước để theo dõi quy trình khép kín từ nguyên liệu đầu vào đến lúc xuất xưởng đạt chuẩn QC tại làng nghề Phú Tân.
            </p>
          </Reveal>

          <div className="scrolly-layout">
            <div className="scrolly-steps-col">
              {SEVEN_STEPS.map((s, idx) => {
                const isActive = activeSevenStep === idx
                return (
                  <div
                    key={s.step}
                    ref={(el) => { stepCardRefs.current[idx] = el }}
                    className={`scrolly-step-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveSevenStep(idx)}
                  >
                    <div className="scrolly-step-top">
                      <span className="scrolly-step-badge">
                        <BrandIcon name={s.icon} size="xs" weight="duotone" />
                        Bước {s.step} / 07
                      </span>
                      <span className="scrolly-step-stat">{s.stat}</span>
                    </div>
                    <h3 className="scrolly-step-title">{s.title}</h3>
                    <p className="scrolly-step-desc">{s.desc}</p>
                  </div>
                )
              })}
            </div>

            <div className="scrolly-visual-col">
              <div className="scrolly-stage-frame">
                {SEVEN_STEPS.map((s, idx) => (
                  <img
                    key={s.step}
                    src={s.image}
                    alt={s.title}
                    className={`scrolly-stage-img ${activeSevenStep === idx ? 'is-active' : ''}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                  />
                ))}
                <div className="scrolly-stage-gradient" />
                <div className="scrolly-stage-overlay">
                  <div className="scrolly-stage-top">
                    <span className="scrolly-stage-counter">
                      BƯỚC {currentStep.step} / 07
                    </span>
                    <span className="scrolly-stage-icon" aria-hidden="true">
                      <BrandIcon name={currentStep.icon} size="md" weight="duotone" color="#f3dfb8" />
                    </span>
                  </div>

                  <div className="scrolly-stage-caption">
                    <span className="scrolly-stage-tagline">{currentStep.tagline}</span>
                    <h3>{currentStep.title}</h3>
                    <p className="icon-inline-row"><BrandIcon name="pin" size="xs" weight="duotone" color="#e6cb97" /><span>{currentStep.imageCaption}</span></p>
                    <div className="scrolly-stage-progress" aria-hidden="true">
                      {SEVEN_STEPS.map((s, i) => (
                        <span
                          key={s.step}
                          className={`scrolly-stage-dot ${i <= activeSevenStep ? 'is-done' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lộ trình 3 đợt & Bảng dự toán 6 nhóm vật tư */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Triển khai thực tế theo giai đoạn</span>
            <h2 className="section-title">Lộ Trình 3 Đợt & Dự Toán Vật Tư Thí Điểm</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Không đầu tư dàn trải ngay từ đầu: bắt đầu bằng chiến lược <strong>thí điểm trong 1 tháng tại 3 hộ dân và kho HTX</strong> để chứng minh hiệu quả giảm mốc, tạo niềm tin cho cả làng tự nguyện tham gia, sau đó mở rộng theo 3 đợt.
            </p>
          </Reveal>

          <div className="iot-phases-grid">
            {ROADMAP_PHASES.map((p, idx) => (
              <div key={idx} className="iot-phase-card">
                <div className="iot-phase-meta">
                  <span className="iot-phase-tag">{p.phase}</span>
                  <span className="iot-phase-budget">{p.budget}</span>
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem', color: 'var(--primary-dark)' }}>{p.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.desc}</p>
              </div>
            ))}
          </div>

          <h3 style={{ margin: '2.75rem 0 1rem 0', fontSize: '1.3rem', color: 'var(--primary-dark)', textAlign: 'center' }}>
            Danh Mục 6 Nhóm Vật Tư Thí Điểm Ban Đầu
          </h3>
          <div className="iot-table-wrap">
            <table className="iot-table">
              <thead>
                <tr>
                  <th>Tên vật tư / Thiết bị</th>
                  <th>Số lượng làm thử</th>
                  <th>Chi phí tham khảo</th>
                </tr>
              </thead>
              <tbody>
                {BILL_OF_MATERIALS.map((m, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{m.item}</td>
                    <td>{m.qty}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{m.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Phân công vận hành & Sổ theo dõi kho 5 cột */}
      <section className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="iot-waves" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Gắn kết liên thế hệ tại Phú Tân</span>
            <h2 className="section-title">Phân Công Vận Hành & Sổ Theo Dõi Kho</h2>
            <div className="section-divider"></div>
          </Reveal>

          <div className="values-grid stagger-children">
            {OPERATION_ROLES.map((r, idx) => (
              <div key={idx} className="value-card" style={{ textAlign: 'left', padding: '1.6rem' }}>
                <div className="value-icon">
                  <IconMedallion name={r.icon} tone={r.tone} size="md" shape="circle" />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{r.group}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.6 }}>{r.duties}</p>
              </div>
            ))}
          </div>

          <h3 style={{ margin: '2.75rem 0 0.75rem 0', fontSize: '1.25rem', color: 'var(--primary-dark)', textAlign: 'center' }}>
            Cấu Trúc Sổ Theo Dõi Kho (5 Cột Dành Cho Hộ Dân & Kho HTX)
          </h3>
          <div className="iot-table-wrap">
            <table className="iot-table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Mã lô theo ngày phơi/nhuộm</th>
                  <th>Ẩm đo (%)</th>
                  <th>Đã làm gì</th>
                  <th>Người ghi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>03/09</td>
                  <td>Lô phơi 03/09 (ví dụ minh họa)</td>
                  <td style={{ color: '#b91c1c', fontWeight: 700 }}>78%</td>
                  <td>Mở quạt thông gió, kiểm tra lô cói phơi ngày 3/9 theo cảnh báo Zalo</td>
                  <td>Tổ trưởng kho / Hộ dân</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <Reveal className="cta-content">
          <span className="section-label" style={{ color: 'var(--accent-gold)' }}>Khép kín từ kho tới tay khách hàng</span>
          <h2 className="cta-title">Xác Thực Nguồn Gốc & Mã QR Chiếu Nẫu</h2>
          <p className="cta-text">
            Mỗi sản phẩm sau khi đạt kiểm định QC cuối cùng đều được đóng gói giấy, kèm gói hút ẩm silica, thẻ báo ẩm và dán mã QR kể chuyện làng nghề Phú Tân.
          </p>
          <div style={{ marginBottom: '1.75rem' }}>
            <MagneticWrap>
              <Link to="/quet-ma" className="hero-cta" style={{ opacity: 1, transform: 'none' }}>
                Trải nghiệm Quét mã / Xác thực sản phẩm →
              </Link>
            </MagneticWrap>
          </div>
          <SocialLinks />
        </Reveal>
      </section>
    </>
  )
}
