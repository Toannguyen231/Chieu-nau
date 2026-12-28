import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import {
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  ClockCountdown,
  Coins,
  Package,
  Plus,
  ShoppingBag,
  TrendUp,
  Warning,
  X
} from '@phosphor-icons/react'
import { formatPrice, getApiUrl } from '../../utils/api'
import RevenueBarChart from '../../components/admin/RevenueBarChart'

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Hoàn thành',
  cancelled: 'Đã hủy'
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [confirmingId, setConfirmingId] = useState(null)
  const [toast, setToast] = useState(null)
  const kpiGridRef = useRef(null)

  const showToast = (text, type = 'success') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadDashboard = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const headers = { Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}` }
      const [dashRes, prodRes] = await Promise.allSettled([
        fetch(getApiUrl('/api/admin/dashboard'), { headers }).then((r) => (r.ok ? r.json() : null)),
        fetch(getApiUrl('/api/admin/products'), { headers }).then((r) => (r.ok ? r.json() : null))
      ])
      if (dashRes.status === 'fulfilled' && dashRes.value) {
        setStats(dashRes.value)
      }
      if (prodRes.status === 'fulfilled' && prodRes.value?.products) {
        setProducts(prodRes.value.products)
      }
    } catch {
      showToast('Không thể tải dữ liệu bảng điều khiển', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // Gentle KPI card entrance respecting prefers-reduced-motion
  useEffect(() => {
    if (loading || !kpiGridRef.current) return
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const ctx = gsap.context(() => {
      gsap.from('.adm-kpi-card', {
        y: 12,
        opacity: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      })
    }, kpiGridRef)

    return () => ctx.revert()
  }, [loading])

  const handleQuickConfirm = async (orderId) => {
    setConfirmingId(orderId)
    try {
      const res = await fetch(getApiUrl(`/api/admin/orders/${orderId}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}`
        },
        body: JSON.stringify({ status: 'confirmed' })
      })
      if (!res.ok) throw new Error('Cập nhật thất bại')
      showToast(`Đã xác nhận nhanh đơn hàng #${orderId}`)
      loadDashboard(true)
    } catch (err) {
      showToast(err.message || 'Lỗi xác nhận đơn hàng', 'error')
    } finally {
      setConfirmingId(null)
    }
  }

  if (loading) {
    return (
      <div className="adm-card">
        <div className="adm-loading-state">
          <div className="adm-spinner" />
          <span>Đang tổng hợp số liệu kinh doanh...</span>
        </div>
      </div>
    )
  }

  // Products sorted by lowest stock first for inventory watch
  const stockWatchList = [...products]
    .filter((p) => p.active !== false)
    .sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0))
    .slice(0, 5)

  const lowStockCount = products.filter((p) => Number(p.stock ?? 0) <= 10).length
  const pendingOrders = Number(stats?.pendingOrders || 0)

  return (
    <div className="admin-page">
      {toast && (
        <div className={`adm-toast adm-toast--${toast.type}`}>
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Đóng thông báo">
            <X size={15} weight="bold" />
          </button>
        </div>
      )}

      {/* Executive Page Header */}
      <div className="adm-page-head">
        <div>
          <span className="adm-page-kicker">Trung tâm điều hành</span>
          <h1 className="adm-page-title">Tổng Quan Kinh Doanh</h1>
          <p className="adm-page-sub">
            Theo dõi doanh thu, đơn hàng thủ công và tình trạng tồn kho tại làng nghề Phú Tân
          </p>
        </div>
        <div className="adm-page-actions">
          <button
            type="button"
            className="adm-btn adm-btn--secondary"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
          >
            <ArrowsClockwise size={16} weight="bold" className={refreshing ? 'adm-spin' : ''} />
            <span>Làm mới</span>
          </button>
          <Link to="/admin/products?action=create" className="adm-btn adm-btn--primary">
            <Plus size={16} weight="bold" />
            <span>Thêm sản phẩm</span>
          </Link>
        </div>
      </div>

      {/* Bento KPI Grid */}
      <div className="adm-kpi-grid" ref={kpiGridRef}>
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--forest">
              <Coins size={22} weight="duotone" />
            </span>
            <span className="adm-kpi-delta adm-kpi-delta--up">
              <TrendUp size={12} weight="bold" />
              +28.4%
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{formatPrice(stats?.totalRevenue || 0)}</div>
            <div className="adm-kpi-label">Tổng doanh thu thực tế</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--slate">
              <Package size={22} weight="duotone" />
            </span>
            <span className="adm-kpi-delta adm-kpi-delta--up">
              <TrendUp size={12} weight="bold" />
              +14.2%
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{stats?.totalOrders || 0}</div>
            <div className="adm-kpi-label">Tổng đơn hàng ghi nhận</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--amber">
              <ClockCountdown size={22} weight="duotone" />
            </span>
            <span
              className={`adm-kpi-delta ${
                pendingOrders > 0 ? 'adm-kpi-delta--warn' : 'adm-kpi-delta--up'
              }`}
            >
              {pendingOrders > 0 ? 'Cần duyệt ngay' : 'Đã xử lý hết'}
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{pendingOrders}</div>
            <div className="adm-kpi-label">Đơn chờ xác nhận</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--brass">
              <ShoppingBag size={22} weight="duotone" />
            </span>
            <span
              className={`adm-kpi-delta ${
                lowStockCount > 0 ? 'adm-kpi-delta--warn' : 'adm-kpi-delta--neutral'
              }`}
            >
              {lowStockCount > 0 ? `${lowStockCount} sắp hết` : 'Kho ổn định'}
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{stats?.totalProducts || products.length || 0}</div>
            <div className="adm-kpi-label">Sản phẩm & bộ quà tặng</div>
          </div>
        </div>
      </div>

      {/* Revenue Analytics Bar Chart */}
      <RevenueBarChart chartData={stats?.charts} />

      {/* Lower 2-Column Operational Bento */}
      <div className="adm-dash-split">
        {/* Recent Orders with Quick Confirm */}
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-card-title">
                <Package size={18} weight="duotone" color="#2d5a2d" />
                <span>Đơn hàng mới nhất</span>
              </h2>
              <p className="adm-card-sub">Theo dõi và duyệt nhanh đơn chờ xử lý</p>
            </div>
            <Link to="/admin/orders" className="adm-link">
              <span>Xem tất cả</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          {stats?.recentOrders?.length > 0 ? (
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link to={`/admin/orders/${order.id}`} className="adm-order-id">
                          #{order.id}
                        </Link>
                        <div className="adm-muted adm-tabular" style={{ fontSize: '0.72rem' }}>
                          {new Date(order.created_at).toLocaleDateString('vi-VN')}
                        </div>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--adm-forest-dark)' }}>
                          {order.customer_name}
                        </strong>
                      </td>
                      <td className="adm-price">{formatPrice(order.total || 0)}</td>
                      <td>
                        <span className={`adm-status adm-status--${order.status}`}>
                          <span className="adm-status-dot" />
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="adm-row-actions">
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              className="adm-btn adm-btn--primary adm-btn--sm"
                              disabled={confirmingId === order.id}
                              onClick={() => handleQuickConfirm(order.id)}
                            >
                              <CheckCircle size={14} weight="bold" />
                              <span>{confirmingId === order.id ? 'Đang duyệt...' : 'Duyệt nhanh'}</span>
                            </button>
                          )}
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="adm-btn adm-btn--secondary adm-btn--sm"
                          >
                            Chi tiết
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="adm-empty-state">
              <span className="adm-empty-icon">
                <Package size={24} weight="duotone" />
              </span>
              <h3>Chưa có đơn hàng nào</h3>
              <p>Đơn hàng mới đặt trên cửa hàng Chiếu Nẫu sẽ xuất hiện ngay tại đây.</p>
            </div>
          )}
        </section>

        {/* Low Stock Watch Panel */}
        <section className="adm-card">
          <div className="adm-card-head">
            <div>
              <h2 className="adm-card-title">
                <Warning size={18} weight="duotone" color="#b45309" />
                <span>Cảnh báo tồn kho</span>
              </h2>
              <p className="adm-card-sub">Theo dõi lượng hàng sẵn tại kho HTX An Cư</p>
            </div>
            <Link to="/admin/products" className="adm-link">
              <span>Quản lý kho</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>

          {stockWatchList.length > 0 ? (
            <div className="adm-stock-list">
              {stockWatchList.map((item) => {
                const stock = Number(item.stock ?? 0)
                const pct = Math.min(100, Math.round((stock / 100) * 100))
                const level = stock <= 5 ? 'low' : stock <= 20 ? 'mid' : 'ok'
                const labelText =
                  stock <= 5 ? 'Sắp hết hàng' : stock <= 20 ? 'Cần nhập thêm' : 'Ổn định'
                const labelColor =
                  stock <= 5 ? '#b91c1c' : stock <= 20 ? '#a15c07' : '#166534'

                return (
                  <div key={item.id} className="adm-stock-item">
                    <img
                      src={item.image || '/assets/images/product_tui_xach.jpg'}
                      alt={item.name}
                      className="adm-stock-thumb"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = '/assets/images/product_tui_xach.jpg'
                      }}
                    />
                    <div className="adm-stock-info">
                      <span className="adm-stock-name" title={item.name}>
                        {item.name}
                      </span>
                      <div className="adm-stock-bar-track">
                        <div
                          className={`adm-stock-bar-fill adm-stock-bar-fill--${level}`}
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </div>
                    <div className="adm-stock-qty">
                      <strong>{stock} sp</strong>
                      <span style={{ color: labelColor }}>{labelText}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="adm-empty-state">
              <span className="adm-empty-icon">
                <ShoppingBag size={24} weight="duotone" />
              </span>
              <h3>Chưa có dữ liệu tồn kho</h3>
              <p>Thêm sản phẩm để theo dõi số lượng tồn kho tự động.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
