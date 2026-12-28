import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowsClockwise,
  MagnifyingGlass,
  Package,
  Phone,
  X
} from '@phosphor-icons/react'
import { formatPrice, getApiUrl } from '../../utils/api'

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Hoàn thành',
  cancelled: 'Đã hủy'
}

const STATUS_FILTERS = ['all', 'pending', 'confirmed', 'shipping', 'delivered', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (text, type = 'success') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await fetch(getApiUrl('/api/admin/orders'), {
        headers: { Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}` }
      })
      const data = await res.json()
      setOrders(data.orders || [])
    } catch {
      showToast('Không thể tải danh sách đơn hàng', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    try {
      const res = await fetch(getApiUrl(`/api/admin/orders/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}`
        },
        body: JSON.stringify({ status })
      })
      if (!res.ok) throw new Error('Không thể cập nhật trạng thái')
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
      showToast(`Đã chuyển đơn #${id} sang "${STATUS_LABELS[status]}"`)
    } catch (err) {
      showToast(err.message || 'Lỗi cập nhật trạng thái', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const counts = useMemo(() => {
    const map = { all: orders.length }
    STATUS_FILTERS.slice(1).forEach((s) => {
      map[s] = orders.filter((o) => o.status === s).length
    })
    return map
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((order) => {
      if (filter !== 'all' && order.status !== filter) return false
      if (!q) return true
      return (
        String(order.id).includes(q) ||
        (order.customer_name || '').toLowerCase().includes(q) ||
        (order.phone || '').toLowerCase().includes(q) ||
        (order.address || '').toLowerCase().includes(q)
      )
    })
  }, [orders, filter, search])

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

      <div className="adm-page-head">
        <div>
          <span className="adm-page-kicker">Quản lý bán hàng</span>
          <h1 className="adm-page-title">Đơn Hàng</h1>
          <p className="adm-page-sub">
            Theo dõi trạng thái xử lý, giao vận và đối soát thanh toán ({orders.length} đơn hàng)
          </p>
        </div>
        <div className="adm-page-actions">
          <button
            type="button"
            className="adm-btn adm-btn--secondary"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            <ArrowsClockwise size={16} weight="bold" className={refreshing ? 'adm-spin' : ''} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Unified Toolbar */}
      <div className="adm-toolbar">
        <div className="adm-filter-pills" role="tablist" aria-label="Lọc theo trạng thái đơn hàng">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={filter === s}
              className={`adm-pill ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              <span>{s === 'all' ? 'Tất cả' : STATUS_LABELS[s]}</span>
              <span className="adm-pill-count">{counts[s] || 0}</span>
            </button>
          ))}
        </div>

        <div className="adm-toolbar-right">
          <div className="adm-search-box">
            <span className="adm-search-icon">
              <MagnifyingGlass size={16} weight="bold" />
            </span>
            <input
              type="text"
              placeholder="Tìm mã đơn, khách hàng, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="adm-search-clear"
                onClick={() => setSearch('')}
                aria-label="Xóa từ khóa"
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="adm-card">
          <div className="adm-loading-state">
            <div className="adm-spinner" />
            <span>Đang tải danh sách đơn hàng...</span>
          </div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty-state">
            <span className="adm-empty-icon">
              <Package size={24} weight="duotone" />
            </span>
            <h3>Không tìm thấy đơn hàng phù hợp</h3>
            <p>Thử đổi bộ lọc trạng thái hoặc xóa từ khóa tìm kiếm để xem tất cả đơn hàng.</p>
            {(filter !== 'all' || search) && (
              <button
                type="button"
                className="adm-btn adm-btn--secondary adm-btn--sm"
                onClick={() => {
                  setFilter('all')
                  setSearch('')
                }}
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="adm-table-card adm-desktop-table">
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Tổng tiền</th>
                    <th>Thanh toán</th>
                    <th>Trạng thái</th>
                    <th>Ngày đặt</th>
                    <th style={{ textAlign: 'right' }}>Cập nhật</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link to={`/admin/orders/${order.id}`} className="adm-order-id">
                          #{order.id}
                        </Link>
                      </td>
                      <td>
                        <strong style={{ display: 'block', color: 'var(--adm-forest-dark)' }}>
                          {order.customer_name}
                        </strong>
                        <span className="adm-muted adm-tabular">{order.phone}</span>
                      </td>
                      <td className="adm-price">{formatPrice(order.total || 0)}</td>
                      <td>
                        <span className="adm-cat-chip">
                          {order.payment_method === 'cod' ? 'COD' : 'Chuyển khoản'}
                        </span>
                      </td>
                      <td>
                        <span className={`adm-status adm-status--${order.status}`}>
                          <span className="adm-status-dot" />
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td className="adm-muted adm-tabular">
                        {new Date(order.created_at).toLocaleDateString('vi-VN')}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="adm-row-actions">
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => updateStatus(order.id, e.target.value)}
                            className="adm-select"
                            aria-label={`Trạng thái đơn #${order.id}`}
                          >
                            {Object.entries(STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="adm-btn-icon"
                            title="Xem chi tiết đơn hàng"
                            aria-label={`Xem chi tiết đơn #${order.id}`}
                          >
                            <ArrowRight size={15} weight="bold" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Card List */}
          <div className="adm-mobile-cards">
            {filteredOrders.map((order) => (
              <div key={order.id} className="adm-mobile-card">
                <div className="adm-mobile-card-top">
                  <Link to={`/admin/orders/${order.id}`} className="adm-order-id">
                    Đơn #{order.id}
                  </Link>
                  <span className={`adm-status adm-status--${order.status}`}>
                    <span className="adm-status-dot" />
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>

                <div>
                  <strong style={{ color: 'var(--adm-forest-dark)', display: 'block' }}>
                    {order.customer_name}
                  </strong>
                  <span className="adm-muted adm-tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Phone size={13} weight="duotone" />
                    {order.phone}
                  </span>
                </div>

                <div className="adm-mobile-card-meta">
                  <div>
                    <span className="adm-muted">Tổng cộng</span>
                    <div className="adm-price">{formatPrice(order.total || 0)}</div>
                  </div>
                  <div>
                    <span className="adm-muted">Thanh toán / Ngày</span>
                    <div className="adm-tabular" style={{ fontWeight: 600, color: 'var(--adm-text)' }}>
                      {order.payment_method === 'cod' ? 'COD' : 'CK'} •{' '}
                      {new Date(order.created_at).toLocaleDateString('vi-VN')}
                    </div>
                  </div>
                </div>

                <div className="adm-mobile-card-foot">
                  <select
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="adm-select"
                    style={{ flex: 1 }}
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <Link to={`/admin/orders/${order.id}`} className="adm-btn adm-btn--secondary adm-btn--sm">
                    Chi tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
