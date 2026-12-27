import { Link } from 'react-router-dom'
import HeroSection from '../components/ui/HeroSection'
import SocialLinks from '../components/ui/SocialLinks'
import SocialImpactBento from '../components/ui/SocialImpactBento'
import { HeritageMotifLayer } from '../components/motion/HeritageMotifs'
import { useScrollReveal } from '../hooks/useAnimations'

function Reveal({ className, children }) {
  const ref = useScrollReveal()
  return <div ref={ref} className={`reveal ${className || ''}`}>{children}</div>
}

export default function SocialImpactPage() {
  return (
    <>
      <HeroSection
        badge="Báo cáo Tác động Xã hội & Sinh kế"
        title='Tác Động Xã Hội <em>& Giá Trị Sinh Kế</em>'
        subtitle="Đo lường bằng giá trị kinh tế trên mỗi giờ lao động của người thợ — từ 5.625 đồng/giờ dệt chiếu thủ công truyền thống lên khoảng 66.000 đồng/giờ (cao hơn gần 12 lần) với túi cói Chiếu Nẫu."
        image="/assets/images/hero_social_impact.jpg"
        inner
      />

      {/* Bento Grid Metrics */}
      <section className="section section-cream" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
        <div className="section-inner">
          <SocialImpactBento />
        </div>
      </section>

      {/* Chi tiết kinh tế lao động & Bảng so sánh trực quan */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="sun-weave" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Đòn bẩy thu nhập theo giờ lao động</span>
            <h2 className="section-title">So Sánh Giá Trị Giờ Lao Động Nghệ Nhân</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Đối chiếu trực tiếp từ số liệu trong hồ sơ dự án Chiếu Nẫu (BizSpark Initiative 2026) dựa trên khảo sát tại làng nghề dệt chiếu cói Phú Tân, xã An Cư, huyện Tuy An, tỉnh Phú Yên.
            </p>
          </Reveal>

          <div style={{ maxWidth: '920px', margin: '0 auto', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-md)', border: '1px solid rgba(0,0,0,0.08)' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--primary)', color: '#ffffff', textAlign: 'left' }}>
                  <th style={{ padding: '16px 20px', fontSize: '0.95rem' }}>Chỉ tiêu so sánh</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.95rem', backgroundColor: '#3e4a3e' }}>Dệt chiếu thủ công truyền thống</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.95rem', backgroundColor: 'var(--accent-warm)', color: '#1a2e1a' }}>Làm túi cói dự án Chiếu Nẫu (giả định)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '14px 20px', fontWeight: 600 }}>Thời gian hoàn thành</td>
                  <td style={{ padding: '14px 20px', color: '#666' }}>8 giờ cho 3 đôi chiếu (khoảng 2,67 giờ/đôi)</td>
                  <td style={{ padding: '14px 20px', color: 'var(--primary)', fontWeight: 700 }}>Khoảng 3 giờ lao động trực tiếp/túi</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #f0f0f0', backgroundColor: '#faf9f6' }}>
                  <td style={{ padding: '14px 20px', fontWeight: 600 }}>Năng suất lao động</td>
                  <td style={{ padding: '14px 20px', color: '#666' }}>0,375 đôi chiếu/giờ</td>
                  <td style={{ padding: '14px 20px', color: 'var(--primary)', fontWeight: 700 }}>1 túi/3 giờ</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '14px 20px', fontWeight: 600 }}>Giá bán / Tiền công</td>
                  <td style={{ padding: '14px 20px', color: '#c0392b' }}>Tiền công 45.000 đồng cho 3 đôi chiếu (giá bán 50.000–60.000 đồng/cặp; chiếu dệt máy 130.000–160.000 đồng/cặp)</td>
                  <td style={{ padding: '14px 20px', color: 'var(--primary)', fontWeight: 700 }}>Giá bán giả định 750.000 đồng/túi; tiền công giả định 200.000 đồng/túi</td>
                </tr>
                <tr style={{ backgroundColor: '#eaf4ea', borderTop: '2px solid var(--primary)' }}>
                  <td style={{ padding: '16px 20px', fontWeight: 700, color: 'var(--primary-dark)', fontSize: '1.05rem' }}>
                    Thu nhập bình quân/giờ
                  </td>
                  <td style={{ padding: '16px 20px', color: '#c0392b', fontWeight: 700 }}>
                    5.625 đồng/giờ
                  </td>
                  <td style={{ padding: '16px 20px', color: 'var(--primary)', fontWeight: 800, fontSize: '1.12rem' }}>
                    Khoảng 66.000 đồng/giờ <span style={{ fontSize: '0.85rem', color: '#8a5a2b' }}>(cao hơn gần 12 lần)</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ maxWidth: '920px', margin: '2rem auto 0 auto', padding: '1.5rem', borderRadius: '12px', backgroundColor: '#f5f7f2', borderLeft: '4px solid var(--primary)' }}>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
              <strong>Thực trạng quy mô làng nghề Phú Tân:</strong> Theo Tạp chí điện tử Làng nghề Việt (2024), toàn làng duy trì <strong>219 hộ gia đình</strong> với trên <strong>550 lao động trực tiếp</strong> — giảm so với giai đoạn năm 2018 từng ghi nhận hơn 600 lao động, tổng giá trị tiêu thụ bình quân trên 5,3 tỷ đồng/năm và thu nhập bình quân khoảng 4 triệu đồng/người/tháng (VnExpress). Chiếu Nẫu không so sánh giá bán đơn thuần giữa một chiếc túi và một đôi chiếu, mà đo lường trực tiếp bằng giá trị kinh tế tạo ra trên mỗi giờ lao động của người thợ.
            </p>
          </div>
        </div>
      </section>

      {/* Tiếng nói từ Nghệ nhân & Làng nghề */}
      <section className="section section-cream">
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Tiếng nói người trong cuộc</span>
            <h2 className="section-title">Những Người Giữ Hồn Chiếu Cói Phú Tân</h2>
            <div className="section-divider"></div>
          </Reveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
            {/* Nghệ nhân Phùng Thị Sâm */}
            <div className="value-card" style={{ textAlign: 'left', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(45,90,45,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                  👵
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary-dark)' }}>Bà Phùng Thị Sâm (63 tuổi)</h4>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Thôn Phú Tân, 50 năm gắn bó dệt chiếu</span>
                </div>
              </div>
              <p style={{ fontStyle: 'italic', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                "Mỗi ngày tôi dệt được 3 đôi chiếu, từ 5 giờ sáng đến 13 giờ thì về. Thu nhập cũng thấp lắm, 3 đôi chiếu thì được trả 45.000 đồng tiền công dệt. Người ở vùng này chuyển sang dệt máy hết rồi, đời sau cũng ít người theo nghề vì làm chiếu vừa cực lại vừa ít tiền..."
              </p>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed #ddd', fontSize: '0.82rem', color: 'var(--primary)' }}>
                Nguồn: Báo Thanh Niên ghi nhận thực trạng làng nghề chiếu Phú Tân (2024)
              </div>
            </div>

            {/* Nghệ nhân Phạm Thị Huệ */}
            <div className="value-card" style={{ textAlign: 'left', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(45,90,45,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                  🌾
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary-dark)' }}>Nghệ nhân Phạm Thị Huệ (65 tuổi)</h4>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Đời thứ 5 làm nghề chiếu cói Phú Tân • Thu nhập hơn 3 triệu đồng/tháng</span>
                </div>
              </div>
              <p style={{ fontStyle: 'italic', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                "Gia đình tôi làm nghề chiếu cói đã trải qua 5 đời và tôi là đời thứ 5. Khâu vất vả nhất là đi cắt cói ngoài đồng lúc tầm 2, 3 giờ sáng, nghề này đòi hỏi sự chịu khó, tỉ mỉ... Nghề này chủ yếu cho người lớn tuổi làm lúc nông nhàn để kiếm thêm thu nhập."
              </p>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed #ddd', fontSize: '0.82rem', color: 'var(--primary)' }}>
                Nguồn: Tạp chí Điện tử Làng nghề Việt (2024)
              </div>
            </div>

            {/* Nghệ nhân Trần Thị Mỹ Trang */}
            <div className="value-card" style={{ textAlign: 'left', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(45,90,45,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
                  🤝
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--primary-dark)' }}>Nghệ nhân Trần Thị Mỹ Trang</h4>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Quản lý điều hành HTX Chiếu cói An Cư — Cố vấn Sản xuất Chiếu Nẫu</span>
                </div>
              </div>
              <p style={{ fontStyle: 'italic', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                "Chiếu Nẫu không cạnh tranh với làng nghề mà đóng vai trò kết nối — chuẩn hóa chất lượng, thiết kế lại và mở kênh phân phối mới cho sản phẩm thủ công truyền thống. Dự án giúp bà con nhận được tiền công xứng đáng với bàn tay tài hoa của mình."
              </p>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed #ddd', fontSize: '0.82rem', color: 'var(--primary)' }}>
                HTX Sản xuất – Dịch vụ – Du lịch chiếu cói An Cư, Phú Yên
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cam kết Mục tiêu Bền vững Liên Hợp Quốc UN SDGs */}
      <section className="section section-with-motifs">
        <HeritageMotifLayer variant="lagoon-waves" />
        <div className="section-inner">
          <Reveal className="section-header">
            <span className="section-label">Phát triển bền vững</span>
            <h2 className="section-title">Đóng Góp Vào Khung SDG Của Liên Hợp Quốc</h2>
            <div className="section-divider"></div>
            <p className="section-description">
              Dự án thuộc Nhóm 2 – Cộng đồng bền vững & Thực hành kinh tế tuần hoàn trong khuôn khổ BizSpark Initiative 2026.
            </p>
          </Reveal>

          <div className="values-grid stagger-children">
            <div className="value-card" style={{ borderTop: '4px solid #e5243b' }}>
              <div className="value-icon" style={{ color: '#e5243b' }}>🎯</div>
              <h3 style={{ color: '#e5243b' }}>SDG 1 — Xóa Nghèo (Mục tiêu 1.4)</h3>
              <p>
                Tiếp cận nguồn lực kinh tế và cơ hội sinh kế bền vững: biến kỹ năng thủ công sẵn có của 219 hộ dân làng Phú Tân thành thu nhập ổn định hơn mà không chỉ dựa vào hỗ trợ tài chính tạm thời.
              </p>
            </div>
            <div className="value-card" style={{ borderTop: '4px solid #a21942' }}>
              <div className="value-icon" style={{ color: '#a21942' }}>💼</div>
              <h3 style={{ color: '#a21942' }}>SDG 8 — Việc Làm Tốt & Tăng Trưởng Kinh Tế</h3>
              <p>
                Xác định tiền công dựa trên thời gian lao động, kỹ năng và độ phức tạp của sản phẩm (khoảng <strong>66.000 đồng/giờ</strong> so với 5.625 đồng/giờ dệt chiếu truyền thống), tạo động lực kinh tế để thế hệ trẻ tiếp nối nghề truyền thống.
              </p>
            </div>
            <div className="value-card" style={{ borderTop: '4px solid #2d5a2d' }}>
              <div className="value-icon" style={{ color: '#2d5a2d' }}>♻️</div>
              <h3 style={{ color: '#2d5a2d' }}>Thực Hành Kinh Tế Tuần Hoàn</h3>
              <p>
                Tận dụng phần cói ngắn loại ra trong quá trình chọn nguyên liệu để chế tác các sản phẩm nhỏ như lót nồi, lót ly; bảo quản kho hoàn toàn bằng vôi bột, hun bồ kết và hệ thống IoT chống mốc không hóa chất.
              </p>
            </div>
          </div>

          {/* Cộng hưởng chiến lược Kinh doanh Di sản & IoT */}
          <div style={{ marginTop: '3rem', padding: '2rem', borderRadius: '16px', backgroundColor: '#f5f7f2', border: '1px solid rgba(45,90,45,0.16)' }}>
            <span className="section-label">Cấu trúc vận hành khép kín</span>
            <h3 style={{ margin: '0.4rem 0 1rem 0', fontSize: '1.4rem', color: 'var(--primary-dark)' }}>
              Sự Cộng Hưởng Giữa Kinh Doanh Di Sản & Công Nghệ IoT Chống Mốc
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
                <strong>Bảo vệ giá trị phân khúc cao cấp:</strong> Định vị túi cói 750.000₫ hay bao bì quà tặng doanh nghiệp đòi hỏi sự đồng nhất tuyệt đối về độ khô, màu sắc và không có mùi mốc. Hệ thống IoT giúp triệt tiêu rủi ro hư hỏng hàng hóa, giảm chi phí nhuộm lại và bảo vệ uy tín thương hiệu.
              </p>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.65 }}>
                <strong>Củng cố giữ nghề liên thế hệ:</strong> Nghệ nhân lớn tuổi được giải phóng khỏi nỗi lo trực thời tiết ban đêm để tiếp tục truyền dạy kỹ thuật thủ công, trong khi thanh niên địa phương (Tổ trẻ) có thêm công việc gắn với công nghệ — vận hành cảm biến, theo dõi dữ liệu và làm mã QR kèm phụ cấp ổn định ngay tại quê hương Phú Tân.
              </p>
            </div>
            <Link to="/iot" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.7rem 1.4rem', borderRadius: '10px', backgroundColor: 'var(--primary)', color: '#fff', fontWeight: 600 }}>
              Xem chi tiết Quy trình IoT Chống Mốc →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <Reveal className="cta-content">
          <span className="section-label" style={{ color: 'var(--accent-gold)' }}>Chung tay giữ nghề</span>
          <h2 className="cta-title">Đồng Hành Cùng Làng Nghề Chiếu Nẫu</h2>
          <p className="cta-text">
            Mỗi sản phẩm bạn cầm trên tay trực tiếp đóng góp 200.000₫ tiền công cho bàn tay tài hoa của người thợ Phú Tân, giúp ngọn lửa làng nghề trăm năm không bao giờ tắt.
          </p>
          <SocialLinks />
        </Reveal>
      </section>
    </>
  )
}
