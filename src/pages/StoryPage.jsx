import { Link } from 'react-router-dom'
import HeroSection from '../components/ui/HeroSection'
import BeforeAfterSlider from '../components/ui/BeforeAfterSlider'
import ArtisanSeal from '../components/ui/ArtisanSeal'
import { IconMedallion } from '../components/ui/BrandIcon'
import KineticMarquee from '../components/motion/KineticMarquee'
import { HeritageMotifLayer } from '../components/motion/HeritageMotifs'
import UnrollMatReveal from '../components/motion/UnrollMatReveal'
import { useCounter, useScrollReveal } from '../hooks/useAnimations'

function Reveal({ className, children }) {
  const ref = useScrollReveal()
  return <div ref={ref} className={`reveal ${className || ''}`}>{children}</div>
}

function StatItem({ target, suffix, label }) {
  const ref = useCounter(target, suffix)
  return (
    <div className="stat-item">
      <div className="stat-number" ref={ref}>0</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

export default function StoryPage() {
  const founders = [
    {
      name: 'Phạm Hà',
      tag: 'Vị trí điều hành cốt lõi',
      role: 'Trưởng nhóm / Nhân sự & Phát triển sản phẩm',
      background: 'Điều phối chung dự án, nghiên cứu tệp khách hàng, phân tích kênh bán hàng và phát triển sản phẩm. Sinh trưởng trong gia đình 3 thế hệ làm nghề chiếu cói tại làng Phú Tân.',
      icon: 'leaf',
      tone: 'primary'
    },
    {
      name: 'Võ Thùy Thanh Thư',
      tag: 'Vị trí điều hành cốt lõi',
      role: 'Phụ trách Marketing',
      background: 'Xây dựng nội dung truyền thông, hỗ trợ phân tích thị trường và đối thủ cạnh tranh.',
      icon: 'megaphone',
      tone: 'earth'
    },
    {
      name: 'Nguyễn Minh Anh',
      tag: 'Vị trí điều hành cốt lõi',
      role: 'Phụ trách Thương hiệu & Sản phẩm',
      background: 'Xây dựng câu chuyện thương hiệu, thiết kế và phát triển các dòng sản phẩm mới kết hợp kỹ thuật đan thủ công và thẩm mỹ hiện đại.',
      icon: 'fashion',
      tone: 'brass'
    },
    {
      name: 'Lê Cao Trí',
      tag: 'Vị trí điều hành cốt lõi',
      role: 'Phụ trách Chiến lược & Quản lý tài chính (kiêm nhiệm)',
      background: 'Hoạch định chiến lược kinh doanh tổng thể, lập và theo dõi ngân sách, kiểm soát dòng tiền, định giá sản phẩm dựa trên chi phí thực tế tại Phú Tân.',
      icon: 'chart',
      tone: 'primary'
    },
    {
      name: 'Nguyễn Ngọc Toàn',
      tag: 'Thành viên đồng sáng lập (5 thành viên)',
      role: 'Kỹ thuật phần mềm & Hạ tầng số',
      background: 'Nền tảng Kỹ thuật phần mềm bổ trợ cho nhóm 5 thành viên: phụ trách hạ tầng công nghệ số, website và số hóa quy trình kiểm soát chất lượng (QC).',
      icon: 'laptop',
      tone: 'brass'
    }
  ]

  const advisors = [
    {
      name: 'PGS. TS. Bùi Huy Khôi',
      title: 'Trưởng bộ môn Marketing, ĐH Công nghiệp TP.HCM',
      role: 'Giảng viên hướng dẫn — Chiến lược thương hiệu & Quản trị',
      contact: 'buihuykhoi@iuh.edu.vn'
    },
    {
      name: 'ThS. Nguyễn Tấn Hoàng Hải',
      title: 'Giảng viên Trường Đại học Luật TP.HCM',
      role: 'Tuân thủ pháp lý doanh nghiệp',
      contact: 'nthoanghai@gmail.com'
    },
    {
      name: 'Nghệ nhân Trần Thị Mỹ Trang',
      title: 'Quản lý điều hành HTX Chiếu cói An Cư, Phú Yên',
      role: 'Kỹ thuật sản xuất truyền thống & Kết nối nghệ nhân',
      contact: 'HTX An Cư — Tuy An'
    },
    {
      name: 'Cử nhân Nguyễn Thị Bích Ngọc',
      title: 'Thiết kế Thời trang, Trường ĐH Công nghiệp TP.HCM',
      role: 'Thẩm mỹ & Thiết kế sản phẩm',
      contact: 'bichngocnn02@gmail.com'
    },
    {
      name: 'Bà Nguyễn Thị Thu Thủy',
      title: 'Thương lái kinh doanh chiếu cói tại Phú Yên',
      role: 'Am hiểu thị trường địa phương & Kênh phân phối',
      contact: 'Thị trường Phú Yên'
    }
  ]

  const marketSegments = [
    {
      icon: 'bag',
      tone: 'primary',
      title: 'Tiêu dùng cá nhân & Quà tặng (B2C)',
      desc: 'Chiếu ngủ/gia đình/trẻ em, chiếu picnic/yoga, quà tặng cá nhân (tân gia, cưới, Tết) và nhóm người Phú Yên xa quê.'
    },
    {
      icon: 'gift',
      tone: 'brass',
      title: 'Quà tặng & Bao bì doanh nghiệp (B2B)',
      desc: 'Quà Tết, quà Trung thu, quà tri ân khách hàng gắn logo; hộp/giỏ cói làm bao bì cho thương hiệu trà, cà phê, bánh trung thu, mỹ phẩm thiên nhiên và đặc sản địa phương.'
    },
    {
      icon: 'hotel',
      tone: 'earth',
      title: 'Lưu trú, Ẩm thực & Dịch vụ',
      desc: 'Đồ trang trí, nội thất, thảm, khay cho khách sạn, resort, homestay, villa, nhà hàng, quán café, spa; kết hợp workshop thủ công cho doanh nghiệp (CSR, team building), trường học và khách du lịch.'
    },
    {
      icon: 'globe',
      tone: 'primary',
      title: 'Cung ứng nguyên liệu & Xuất khẩu',
      desc: 'Cung cấp cói nguyên liệu, tấm cói hoặc bán thành phẩm cho studio thiết kế, và hướng tới thị trường quốc tế dài hạn.'
    }
  ]

  const marketGaps = [
    {
      num: '01',
      title: 'Khoảng trống thương hiệu Quạt cói nội địa',
      desc: 'Thị trường quạt cói bán lẻ và quà tặng trong nước gần như chưa có thương hiệu Việt Nam nào định vị bài bản.'
    },
    {
      num: '02',
      title: 'Phục vụ đơn nhỏ/vừa & đơn thử nghiệm (MOQ linh hoạt)',
      desc: 'Các đối thủ lớn thường yêu cầu số lượng đặt hàng tối thiểu (MOQ) cao từ 100 sản phẩm/mẫu trở lên — tạo cơ hội cho Chiếu Nẫu phục vụ các đơn hàng nhỏ/vừa hoặc đơn thử nghiệm cho nhà nhập khẩu và cửa hàng độc lập quốc tế.'
    },
    {
      num: '03',
      title: 'Câu chuyện vùng nguyên liệu khác biệt',
      desc: 'Khai thác câu chuyện vùng nguyên liệu Tây Nguyên (Đắk Lắk) tạo ra sự khác biệt rõ rệt so với các vùng cói truyền thống khác như Thái Bình, Thanh Hóa, Nga Sơn hay Đồng bằng sông Cửu Long.'
    }
  ]

  const coreFiveQualities = [
    {
      badge: '1. Chất Liệu',
      title: 'Cói Phú Tân nguyên bản',
      desc: 'Sợi cói được chọn từ cánh đồng 25 ha ven đầm Ô Loan, phơi 2–3 nắng to dẻo dai và lên sắc mật ong tự nhiên. Không hóa chất, không pha nhựa PE/PP.'
    },
    {
      badge: '2. Chất Nghề',
      title: 'Đan tay 100% truyền đời',
      desc: 'Mỗi sản phẩm đi qua bàn tay nghệ nhân làng nghề hơn 100 năm: kỹ thuật đan lưới ô vuông, đan xoáy ốc coiling, đan xòe nan mà máy móc không thể thay thế.'
    },
    {
      badge: '3. Chất Riêng',
      title: 'Mỗi sản phẩm là độc bản',
      desc: 'Từng tác phẩm có sai số thủ công vi tế — đó không phải lỗi mà là "dấu vân tay" của nghệ nhân, khiến mỗi chiếc túi là phiên bản duy nhất trên đời.'
    },
    {
      badge: '4. Chất Văn Hóa',
      title: 'Mỗi món đồ là một câu chuyện',
      desc: 'Gắn liền với hình tượng sông Sê-rê-pốk chảy ngược, nắng Ban Mê, thổ cẩm Ê Đê – M\'nông, biểu tượng mặt trời tụ sinh khí và nét đẹp xứ Nẫu Phú Yên.'
    },
    {
      badge: '5. Chất Bền Vững',
      title: 'Nuôi sống cộng đồng bản địa',
      desc: 'Tận dụng phần cói ngắn loại ra làm lót nồi, lót ly theo hướng kinh tế tuần hoàn; đồng thời chi trả tiền công giả định 200.000₫/túi (~66.000₫/giờ), cao hơn gần 12 lần dệt chiếu truyền thống.'
    }
  ]

  return (
    <>
      <HeroSection
        badge="Câu chuyện di sản"
        title='Hành Trình Của <em>Chiếu Nẫu</em>'
        subtitle="Khởi nguồn từ Làng nghề dệt chiếu cói Phú Tân hơn 100 năm tuổi ven đầm Ô Loan, Phú Yên — chúng tôi tiếp nối ngọn lửa cha ông để kiến tạo sinh kế xanh bền vững."
        image="/assets/images/story_hero.jpg"
        inner
      />

      <KineticMarquee compact />

      {/* Narrative Section 1: Làng nghề Phú Tân */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="lagoon-waves" />
        <div className="section-inner">
          <div className="narrative-section">
            <div className="narrative-image reveal-left">
              <img src="/assets/images/story_hero.jpg" alt="Đồng cói Phú Tân ven đầm Ô Loan" />
            </div>
            <div className="narrative-text reveal-right">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <ArtisanSeal size={64} />
                <h3 style={{ margin: 0 }}>Làng nghề Phú Tân — Hơn 100 năm bên đầm Ô Loan</h3>
              </div>
              <p>
                <strong>Làng nghề dệt chiếu cói Phú Tân (xã An Cư, huyện Tuy An, tỉnh Phú Yên)</strong> nằm bên cạnh đầm Ô Loan, sở hữu lịch sử hình thành hơn 100 năm và được UBND tỉnh Phú Yên công nhận là làng nghề vào năm 2013. Theo số liệu từ Tạp chí điện tử Làng nghề Việt (2024), toàn làng duy trì <strong>219 hộ gia đình làm nghề</strong> với <strong>trên 550 lao động trực tiếp</strong> (so với giai đoạn năm 2018 từng ghi nhận hơn 600 lao động, tổng giá trị tiêu thụ bình quân trên 5,3 tỷ đồng/năm và thu nhập bình quân khoảng 4 triệu đồng/người/tháng theo VnExpress).
              </p>
              <p>
                Quy trình dệt một đôi chiếu truyền thống đòi hỏi sự phối hợp của <strong>hai người</strong> (một người luồn cói, một người dập go) qua <strong>năm công đoạn vất vả</strong>: cắt cói ở vùng nước mặn sình bùn từ 2–3 giờ sáng (hai vụ chính vào tháng 5 và tháng 7 âm lịch), chẻ cói, phơi cói, nhuộm cói và dệt.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Narrative Section 2: Thách thức & Sự ra đời của Chiếu Nẫu */}
      <section className="section section-sage">
        <div className="section-inner">
          <div className="narrative-section reverse">
            <div className="narrative-image reveal-right">
              <img src="/assets/images/artisan_weaving.jpg" alt="Nghệ nhân dệt chiếu Phú Tân" />
            </div>
            <div className="narrative-text reveal-left">
              <h3>Áp lực sinh kế & Mô hình hợp tác không cạnh tranh</h3>
              <p>
                Thực tế ghi nhận tại làng nghề cho thấy sự chênh lệch lớn giữa công sức và thu nhập: nghệ nhân Phạm Thị Huệ (65 tuổi, đời thứ 5 làm nghề) đạt thu nhập hơn 3 triệu đồng/tháng; trong khi bà Phùng Thị Sâm (63 tuổi, gần 50 năm gắn bó) dệt từ 5 giờ sáng đến 13 giờ trưa được 3 đôi chiếu nhưng chỉ nhận <strong>45.000 đồng tiền công</strong> (khoảng 45.000–60.000 đồng/ngày công, tương đương <strong>5.625 đồng/giờ</strong>). Trước sức ép cạnh tranh từ chiếu dệt máy (<strong>130.000–160.000 đồng/cặp</strong> so với <strong>50.000–60.000 đồng/cặp</strong> của chiếu thủ công), phần lớn lao động trẻ không còn mặn mà kế thừa nghề.
              </p>
              <p>
                Thuộc lĩnh vực Thủ công mỹ nghệ và Sản phẩm tiêu dùng xanh, gắn với chủ đề <em>Cộng đồng bền vững & Thực hành kinh tế tuần hoàn</em> tại <strong>Cuộc thi Ý tưởng Khởi nghiệp 2026 (BizSpark Initiative)</strong> (hoàn thiện tại TP. Hồ Chí Minh ngày 27/08/2026 dưới sự hướng dẫn của PGS.TS Bùi Huy Khôi), <strong>Chiếu Nẫu</strong> giữ vững nguyên tắc cốt lõi: <strong>không mở xưởng riêng để cạnh tranh với làng nghề</strong>, mà đóng vai trò đơn vị kết nối, đặt hàng theo lô qua <strong>HTX An Cư</strong>, chuẩn hóa chất lượng và mở rộng kênh tiêu thụ mới.
              </p>
              <p>
                Thay vì bán chiếu truyền thống biên lợi nhuận thấp, Chiếu Nẫu tái định vị kỹ thuật thủ công thành các dòng sản phẩm phân khúc trung–cao cấp kết hợp họa tiết văn hóa <strong>Đông Hồ và Chăm Pa</strong>: túi cói <em>Cối Nắng Ban Mê</em> (giá bán giả định 750.000₫/túi), <em>Quạt Cói Thổ Cẩm</em>, <em>Thảm Mặt Trời</em>, cùng lót nồi, lót ly tận dụng phần cói ngắn loại ra.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Pull-Quote — Tái sử dụng hiệu ứng Trải Chiếu Theo Cú Kéo */}
      <UnrollMatReveal
        className="unroll-mat-quote-section"
        rollLabel="HTX AN CƯ • KHÔNG CẠNH TRANH LÀNG NGHỀ"
      >
        <div className="quote-banner quote-banner--mat">
          <p className="quote-text">Chiếu Nẫu không mở xưởng riêng để cạnh tranh với làng nghề — chúng tôi đồng hành cùng HTX An Cư giữ nguyên kỹ thuật trăm năm và mở rộng cánh cửa sinh kế xanh cho hơn 550 nghệ nhân Phú Tân.</p>
        </div>
      </UnrollMatReveal>

      {/* 5 Chất Cốt Lõi */}
      <section className="section section-cream section-with-motifs">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Đặc tính sản phẩm</span>
            <h2 className="section-title">"5 Chất" Làm Nên Giá Trị Chiếu Nẫu</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Định vị giá trị cốt lõi giúp Chiếu Nẫu chinh phục phân khúc khách hàng yêu văn hóa và lối sống xanh.
            </p>
          </Reveal>

          <div className="values-grid stagger-children">
            {coreFiveQualities.map((item, idx) => (
              <div key={idx} className="value-card" style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-warm)', textTransform: 'uppercase' }}>
                  {item.badge}
                </span>
                <h3 style={{ margin: '8px 0', fontSize: '1.2rem', color: 'var(--primary-dark)' }}>{item.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before / After Transformation */}
      <section className="section" style={{ paddingTop: '1.5rem', paddingBottom: '3rem' }}>
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Đổi mới sáng tạo</span>
            <h2 className="section-title">Chuyển Mình Từ Chiếu Thô Đến Phụ Kiện Cao Cấp</h2>
            <div className="section-divider"></div>
          </Reveal>
          <BeforeAfterSlider />
        </div>
      </section>

      {/* Thị trường mục tiêu & 3 Khoảng trống cạnh tranh */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="cham-floral" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Chiến lược thị trường</span>
            <h2 className="section-title">Thị Trường Mục Tiêu & 3 Khoảng Trống Cạnh Tranh</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Khách hàng trọng tâm là người trẻ từ <strong>24–35 tuổi</strong> (đặc biệt là nữ giới) tại các đô thị lớn như <strong>TP. Hồ Chí Minh, Hà Nội, Đà Nẵng</strong> — kết hợp hệ thống hóa <strong>50 phân khúc thị trường tiềm năng</strong> thuộc 4 mảng chính trên cả kênh B2C, B2B và dịch vụ trải nghiệm.
            </p>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            {marketSegments.map((seg, idx) => (
              <div key={idx} className="value-card" style={{ textAlign: 'left', padding: '1.6rem' }}>
                <div style={{ marginBottom: '0.85rem' }}>
                  <IconMedallion name={seg.icon} tone={seg.tone} size="md" />
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'var(--primary-dark)' }}>{seg.title}</h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{seg.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: '#f5f7f2', borderRadius: '16px', padding: '2rem', border: '1px solid rgba(45,90,45,0.14)' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="section-label">Market Gaps</span>
              <h3 style={{ margin: '0.4rem 0 0 0', fontSize: '1.45rem', color: 'var(--primary-dark)' }}>3 Khoảng Trống Thị Trường Tạo Lợi Thế Dẫn Đầu</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
              {marketGaps.map((gap) => (
                <div key={gap.num} style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1.35rem', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <span style={{ display: 'inline-block', fontSize: '0.78rem', fontWeight: 700, color: '#ffffff', backgroundColor: 'var(--primary)', padding: '3px 10px', borderRadius: '999px', marginBottom: '0.65rem' }}>
                    Khoảng trống #{gap.num}
                  </span>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.05rem', color: 'var(--primary-dark)' }}>{gap.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{gap.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Đội ngũ sáng lập */}
      <section className="section section-cream">
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Con người kiến tạo</span>
            <h2 className="section-title">Nhóm Đồng Sáng Lập (5 Thành Viên)</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              5 thành viên với nền tảng chuyên môn bổ trợ lẫn nhau (Quản trị kinh doanh, Marketing, Xây dựng thương hiệu & Quản trị thời trang, Kỹ thuật phần mềm), tối ưu chi phí vận hành giai đoạn đầu.
            </p>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
            {founders.map((member, i) => (
              <div
                key={i}
                className="value-card"
                style={{
                  textAlign: 'left',
                  padding: '1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
                    <IconMedallion name={member.icon} tone={member.tone} size="md" />
                    <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '12px', backgroundColor: 'rgba(45,90,45,0.1)', color: 'var(--primary)', fontWeight: 600 }}>
                      {member.tag}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '1.25rem', color: 'var(--primary-dark)' }}>{member.name}</h3>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-warm)', marginBottom: '12px' }}>
                    {member.role}
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {member.background}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hội đồng Cố vấn */}
      <section className="section">
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Nền tảng chuyên môn</span>
            <h2 className="section-title">Hội Đồng Cố Vấn & Đồng Hành</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Hội đồng cố vấn bao phủ 5 mắt xích: chiến lược thương hiệu, tuân thủ pháp lý, kỹ thuật sản xuất truyền thống, thẩm mỹ sản phẩm và am hiểu thị trường địa phương — đồng hành cùng đội ngũ cộng tác viên sản xuất là các hộ dân, nghệ nhân Phú Tân.
            </p>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
            {advisors.map((adv, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: '#ffffff',
                  padding: '1.5rem',
                  borderRadius: '14px',
                  boxShadow: 'var(--shadow-sm)',
                  border: '1px solid rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {adv.role}
                  </span>
                  <h4 style={{ margin: '6px 0', fontSize: '1.15rem', color: 'var(--primary-dark)' }}>{adv.name}</h4>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {adv.title}
                  </p>
                </div>
                <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px dashed #eee', fontSize: '0.8rem', color: '#888' }}>
                  {adv.contact}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Thống kê làng nghề */}
      <section className="section section-dark">
        <div className="section-inner">
          <div className="stats-grid visible">
            <StatItem target={219} suffix=" hộ" label="Gia đình làng nghề Phú Tân" />
            <StatItem target={550} suffix="+" label="Lao động dệt chiếu trực tiếp" />
            <StatItem target={25} suffix=" ha" label="Vùng nguyên liệu cói Ô Loan" />
            <StatItem target={100} suffix="+ năm" label="Di sản làng nghề truyền thống" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-content visible">
          <span className="section-label" style={{ color: 'var(--accent-gold)' }}>Bộ sưu tập di sản</span>
          <h2 className="cta-title">Khám Phá Sản Phẩm Chiếu Nẫu</h2>
          <p className="cta-text">Mỗi chiếc giỏ, chiếc quạt, tấm thảm là một tác phẩm chứa đựng tâm huyết của nghệ nhân Phú Tân và ước mơ của người trẻ.</p>
          <Link to="/san-pham" className="hero-cta" style={{ opacity: 1, transform: 'none' }}>
            Xem bộ sưu tập
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </Link>
        </div>
      </section>
    </>
  )
}
