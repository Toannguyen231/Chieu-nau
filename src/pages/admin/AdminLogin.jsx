import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ChartLineUp,
  Eye,
  EyeSlash,
  LockKey,
  Plant,
  ShieldCheck,
  User,
  WarningCircle
} from '@phosphor-icons/react'
import { useAuth } from '../../contexts/AuthContext'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { login, isAdmin } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true })
      return
    }
    const t = setTimeout(() => setMounted(true), 40)
    return () => clearTimeout(t)
  }, [isAdmin, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(username, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  if (isAdmin) return null

  return (
    <div className="adm-login-page">
      <div className={`adm-login-frame ${mounted ? 'is-visible' : ''}`}>
        {/* Left: Organic Artisan Luxury Heritage Panel */}
        <aside className="adm-login-aside" aria-hidden="true">
          <svg className="adm-login-weave" width="100%" height="100%">
            <defs>
              <pattern id="adminLoginWeave" width="32" height="16" patternUnits="userSpaceOnUse">
                <path d="M0 4 H32 M0 12 H32" stroke="#f5e6c4" strokeWidth="1" />
                <path d="M8 0 V8 M24 8 V16" stroke="#c9a96e" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#adminLoginWeave)" />
          </svg>

          <div className="adm-login-aside-top">
            <span className="adm-login-kicker">
              <Plant size={14} weight="duotone" />
              Làng nghề Phú Tân • Phú Yên
            </span>
            <h2>
              Cổng Điều Hành <em>Chiếu Nẫu</em>
            </h2>
            <p>
              Quản trị đơn hàng thủ công, tồn kho sản phẩm, mã ưu đãi và hỗ trợ khách hàng trực tuyến trên cùng một không gian tinh gọn.
            </p>
          </div>

          <div className="adm-login-highlights">
            <div className="adm-login-highlight">
              <span className="adm-login-highlight-icon">
                <ChartLineUp size={18} weight="duotone" />
              </span>
              <span>Theo dõi doanh thu & tiến trình xử lý đơn theo thời gian thực</span>
            </div>
            <div className="adm-login-highlight">
              <span className="adm-login-highlight-icon">
                <ShieldCheck size={18} weight="duotone" />
              </span>
              <span>Xác thực JWT bảo mật • Phân quyền vận hành riêng biệt</span>
            </div>
          </div>
        </aside>

        {/* Right: Clean Executive Login Form */}
        <div className="adm-login-main">
          <div className="adm-login-brand">
            <img src="/logo.png" alt="Chiếu Nẫu" className="adm-login-logo" />
            <div>
              <h1>Đăng nhập quản trị</h1>
              <p>Nhập thông tin tài khoản nhân sự Chiếu Nẫu</p>
            </div>
          </div>

          {error && (
            <div className="adm-alert-error" role="alert" style={{ marginBottom: '1rem' }}>
              <WarningCircle size={18} weight="fill" style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="adm-login-form" autoComplete="on">
            <div className="adm-field">
              <label htmlFor="admin-username">Tên đăng nhập</label>
              <div className="adm-input-wrap">
                <span className="adm-input-icon">
                  <User size={18} weight="duotone" />
                </span>
                <input
                  id="admin-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập (VD: admin)"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="adm-field">
              <label htmlFor="admin-password">Mật khẩu</label>
              <div className="adm-input-wrap">
                <span className="adm-input-icon">
                  <LockKey size={18} weight="duotone" />
                </span>
                <input
                  id="admin-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="adm-pw-toggle"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPw ? <EyeSlash size={18} weight="duotone" /> : <Eye size={18} weight="duotone" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="adm-btn adm-btn--primary adm-login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="adm-spinner" style={{ width: 18, height: 18, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />
                  <span>Đang xác thực...</span>
                </>
              ) : (
                <>
                  <span>Đăng nhập hệ thống</span>
                  <ArrowRight size={17} weight="bold" />
                </>
              )}
            </button>
          </form>

          <div className="adm-login-foot">
            <Link to="/" className="adm-link">
              <ArrowLeft size={14} weight="bold" />
              <span>Quay về trang chủ</span>
            </Link>
            <span className="adm-login-secure">
              <ShieldCheck size={15} weight="duotone" color="#2d5a2d" />
              <span>Phiên làm việc được mã hóa JWT</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
