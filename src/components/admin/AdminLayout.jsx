import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowSquareOut,
  CaretDown,
  CaretRight,
  ChatCircleText,
  List,
  Package,
  Plus,
  ShoppingBag,
  SidebarSimple,
  SignOut,
  SquaresFour,
  Ticket,
  UsersThree,
  X
} from '@phosphor-icons/react'
import { useAuth } from '../../contexts/AuthContext'
import { getApiUrl } from '../../utils/api'

const ROUTE_TITLES = [
  { match: /^\/admin\/?$/, label: 'Tổng quan', group: 'Điều hành' },
  { match: /^\/admin\/orders\/\d+/, label: 'Chi tiết đơn hàng', parent: { to: '/admin/orders', label: 'Đơn hàng' } },
  { match: /^\/admin\/orders/, label: 'Đơn hàng', group: 'Kinh doanh' },
  { match: /^\/admin\/products/, label: 'Sản phẩm', group: 'Kinh doanh' },
  { match: /^\/admin\/vouchers/, label: 'Mã giảm giá', group: 'Kinh doanh' },
  { match: /^\/admin\/chat/, label: 'Live Chat', group: 'Khách hàng' },
  { match: /^\/admin\/users/, label: 'Tài khoản', group: 'Hệ thống' }
]

export default function AdminLayout() {
  const { admin, token, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('chieunau_admin_sidebar_collapsed') === '1'
    } catch {
      return false
    }
  })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [badges, setBadges] = useState({ pendingOrders: 0, unreadChats: 0 })

  const accountRef = useRef(null)

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('chieunau_admin_sidebar_collapsed', next ? '1' : '0')
      } catch {
        // ignore storage restrictions
      }
      return next
    })
  }

  // Close mobile drawer & account menu on route changes
  useEffect(() => {
    setDrawerOpen(false)
    setAccountOpen(false)
  }, [location.pathname, location.search])

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    const onDocClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAccountOpen(false)
        setDrawerOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Fetch live pending orders & unread chat badges
  useEffect(() => {
    if (!token) return
    let active = true

    const loadBadges = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` }
        const [dashRes, chatRes] = await Promise.allSettled([
          fetch(getApiUrl('/api/admin/dashboard'), { headers }).then((r) => (r.ok ? r.json() : null)),
          fetch(getApiUrl('/api/admin/livechat'), { headers }).then((r) => (r.ok ? r.json() : null))
        ])

        if (!active) return

        const pendingOrders =
          dashRes.status === 'fulfilled' && dashRes.value
            ? Number(dashRes.value.pendingOrders || 0)
            : 0

        const unreadChats =
          chatRes.status === 'fulfilled' && chatRes.value?.sessions
            ? chatRes.value.sessions.reduce((sum, s) => sum + Number(s.unread || 0), 0)
            : 0

        setBadges({ pendingOrders, unreadChats })
      } catch {
        // Silent background badge refresh
      }
    }

    loadBadges()
    const timer = setInterval(loadBadges, 20000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [token, location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const routeMeta =
    ROUTE_TITLES.find((r) => r.match.test(location.pathname)) || { label: 'Quản trị' }

  const orderIdMatch = location.pathname.match(/^\/admin\/orders\/(\d+)/)
  const currentTitle = orderIdMatch ? `Đơn #${orderIdMatch[1]}` : routeMeta.label
  const adminInitial = (admin?.username || 'A').charAt(0).toUpperCase()

  return (
    <div
      className={`admin-layout ${collapsed ? 'is-sidebar-collapsed' : ''} ${
        drawerOpen ? 'is-mobile-drawer-open' : ''
      }`}
    >
      {/* Mobile drawer backdrop */}
      <div
        className="admin-sidebar-backdrop"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <aside className="admin-sidebar" aria-label="Điều hướng quản trị Chiếu Nẫu">
        <div className="admin-sidebar-header">
          <img src="/logo.png" alt="Chiếu Nẫu" className="admin-sidebar-logo" />
          <div className="admin-sidebar-brand">
            <h3>Chiếu Nẫu</h3>
            <small>Executive Portal</small>
          </div>
          <button
            type="button"
            className="admin-sidebar-close-mobile"
            onClick={() => setDrawerOpen(false)}
            aria-label="Đóng menu"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="admin-sidebar-scroll">
          <div className="admin-nav-group">
            <span className="admin-nav-section-label">Điều hành</span>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Tổng quan"
            >
              <span className="admin-nav-icon">
                <SquaresFour size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Tổng quan</span>
            </NavLink>
          </div>

          <div className="admin-nav-group">
            <span className="admin-nav-section-label">Kinh doanh</span>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Đơn hàng"
            >
              <span className="admin-nav-icon">
                <Package size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Đơn hàng</span>
              {badges.pendingOrders > 0 && (
                <>
                  <span className="admin-nav-badge admin-nav-badge--amber">
                    {badges.pendingOrders}
                  </span>
                  <span className="admin-nav-dot" aria-hidden="true" />
                </>
              )}
            </NavLink>

            <NavLink
              to="/admin/products"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Sản phẩm"
            >
              <span className="admin-nav-icon">
                <ShoppingBag size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Sản phẩm</span>
            </NavLink>

            <NavLink
              to="/admin/vouchers"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Mã giảm giá"
            >
              <span className="admin-nav-icon">
                <Ticket size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Mã giảm giá</span>
            </NavLink>
          </div>

          <div className="admin-nav-group">
            <span className="admin-nav-section-label">Chăm sóc & Hệ thống</span>
            <NavLink
              to="/admin/chat"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Live Chat"
            >
              <span className="admin-nav-icon">
                <ChatCircleText size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Live Chat</span>
              {badges.unreadChats > 0 && (
                <>
                  <span className="admin-nav-badge admin-nav-badge--coral">
                    {badges.unreadChats}
                  </span>
                  <span className="admin-nav-dot" aria-hidden="true" />
                </>
              )}
            </NavLink>

            <NavLink
              to="/admin/users"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              title="Tài khoản"
            >
              <span className="admin-nav-icon">
                <UsersThree size={20} weight="duotone" />
              </span>
              <span className="admin-nav-label">Tài khoản</span>
            </NavLink>
          </div>
        </div>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-user">
            <span className="admin-sidebar-avatar">{adminInitial}</span>
            <div className="admin-sidebar-user-meta">
              <strong>{admin?.username || 'admin'}</strong>
              <span>Quản trị viên hệ thống</span>
            </div>
          </div>

          <div className="admin-sidebar-footer-actions">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-sidebar-action"
              title="Xem cửa hàng"
            >
              <ArrowSquareOut size={15} weight="bold" />
              <span>Cửa hàng</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="admin-sidebar-action admin-sidebar-action--danger"
              title="Đăng xuất"
            >
              <SignOut size={15} weight="bold" />
              <span>Thoát</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="admin-main-shell">
        {/* Sticky Executive Topbar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-icon-btn admin-mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở thanh điều hướng"
            >
              <List size={20} weight="bold" />
            </button>

            <button
              type="button"
              className="admin-icon-btn admin-desktop-collapse-btn"
              onClick={toggleCollapse}
              aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            >
              <SidebarSimple size={19} weight="duotone" />
            </button>

            <nav className="admin-breadcrumb" aria-label="Breadcrumb">
              <Link to="/admin">Chiếu Nẫu</Link>
              {routeMeta.parent && (
                <>
                  <CaretRight size={13} weight="bold" />
                  <Link to={routeMeta.parent.to}>{routeMeta.parent.label}</Link>
                </>
              )}
              <CaretRight size={13} weight="bold" />
              <span className="admin-breadcrumb-current">{currentTitle}</span>
            </nav>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-system-pill" title="Hệ thống máy chủ & API đang hoạt động">
              <span className="admin-system-dot" />
              Hệ thống ổn định
            </span>

            <Link
              to="/admin/products?action=create"
              className="admin-topbar-btn admin-topbar-btn--primary"
              title="Thêm sản phẩm mới"
            >
              <Plus size={15} weight="bold" />
              <span>Thêm sản phẩm</span>
            </Link>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-topbar-btn"
              title="Mở cửa hàng Chiếu Nẫu"
            >
              <ArrowSquareOut size={15} weight="bold" />
              <span>Xem cửa hàng</span>
            </a>

            <div className="admin-account-wrap" ref={accountRef}>
              <button
                type="button"
                className="admin-account-trigger"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <span className="admin-account-avatar">{adminInitial}</span>
                <span className="adm-account-name">{admin?.username || 'admin'}</span>
                <CaretDown size={13} weight="bold" />
              </button>

              {accountOpen && (
                <div className="admin-account-menu" role="menu">
                  <div className="admin-account-menu-head">
                    <strong>{admin?.username || 'admin'}</strong>
                    <span>Quản trị viên • HTX An Cư</span>
                  </div>
                  <Link to="/admin/users" className="admin-account-menu-item" role="menuitem">
                    <UsersThree size={16} weight="duotone" />
                    <span>Quản lý tài khoản</span>
                  </Link>
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-account-menu-item"
                    role="menuitem"
                  >
                    <ArrowSquareOut size={16} weight="duotone" />
                    <span>Mở trang cửa hàng</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="admin-account-menu-item admin-account-menu-item--danger"
                    role="menuitem"
                  >
                    <SignOut size={16} weight="duotone" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
