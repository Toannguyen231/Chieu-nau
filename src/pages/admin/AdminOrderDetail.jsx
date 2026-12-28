import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle,
  ClockCountdown,
  CreditCard,
  EnvelopeSimple,
  MapPin,
  Note,
  Package,
  Phone,
  Truck,
  User,
  X,
  XCircle
} from '@phosphor-icons/react'
import { formatPrice, getApiUrl } from '../../utils/api'

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Hoàn thành',
  cancelled: 'Đã hủy'
}

const STEPPER_STEPS = [
  { key: 'pending', label: 'Chờ xác nhận', icon: ClockCountdown },
  { key: 'confirmed', label: 'Đã xác nhận', icon: CheckCircle },
  { key: 'shipping', label: 'Đang giao', icon: Truck },
  { key: 'delivered', label: 'Hoàn thành', icon: Package }
]

const NEXT_STATUS_ACTION = {
  pending: { next: 'confirmed', label: 'Xác nhận đơn hàng' },
  confirmed: { next: 'shipping', label: 'Chuyển sang giao hàng' },
  shipping: { next: 'delivered', label: 'Đánh dấu hoàn thành' }
}

export default function AdminOrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('pending')
  const [updating, setUpdating] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (text, type = 'success') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3200)
  }

  const fetchOrder = () => {
    setLoading(true)
    setError('')
    fetch(getApiUrl(`/api/admin/orders/${id}`), {
      headers: { Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}` }
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Không tải được đơn hàng'))))
      .then((data) => {
        setOrder(data.order)
        setSelectedStatus(data.order?.status || 'pending')
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrder()
  }, [id])

  const updateStatus = async (status) => {
    setUpdating(true)
    try {
      const res = await fetch(getApiUrl(`/api/admin/orders/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('chieunau_admin_token')}`
        },
        body: JSON.stringify({ status })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Cập nhật thất bại')
      setOrder(data.order)
      setSelectedStatus(data.order.status)
      showToast(`Đã cập nhật trạng thái thành "${STATUS_LABELS[data.order.status]}"`)
    } catch (err) {
      showToast(err.message || 'Lỗi cập nhật trạng thái đơn hàng', 'error')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="adm-card">
        <div className="adm-loading-state">
          <div className="adm-spinner" />
          <span>Đang tải chi tiết đơn hàng #{id}...</span>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="adm-card">
        <div className="adm-empty-state">
          <span className="adm-empty-icon">
            <Package size={24} weight="duotone" />
          </span>
          <h3>{error || 'Không tìm thấy đơn hàng'}</h3>
          <Link to="/admin/orders" className="adm-btn adm-btn--secondary adm-btn--sm">
            <ArrowLeft size={14} weight="bold" />
            <span>Quay lại danh sách</span>
          </Link>
        </div>
      </div>
    )
  }

  const currentStepIdx = STEPPER_STEPS.findIndex((s) => s.key === order.status)
  const nextAction = NEXT_STATUS_ACTION[order.status]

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

      {/* Header */}
      <div className="adm-page-head">
        <div>
          <span className="adm-page-kicker">Chi tiết đơn hàng</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h1 className="adm-page-title adm-tabular">Đơn hàng #{order.id}</h1>
            <span className={`adm-status adm-status--${order.status}`}>
              <span className="adm-status-dot" />
              {STATUS_LABELS[order.status] || order.status}
            </span>
          </div>
          <p className="adm-page-sub adm-tabular">
            Tạo lúc {new Date(order.created_at).toLocaleString('vi-VN')}
          </p>
        </div>

        <div className="adm-page-actions">
          <Link to="/admin/orders" className="adm-btn adm-btn--secondary">
            <ArrowLeft size={15} weight="bold" />
            <span>Danh sách đơn</span>
          </Link>
          {nextAction && (
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={updating}
              onClick={() => updateStatus(nextAction.next)}
            >
              <CheckCircle size={16} weight="bold" />
              <span>{updating ? 'Đang xử lý...' : nextAction.label}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Executive Detail Grid */}
      <div className="adm-order-detail-grid">
        {/* Left Column: Stepper Timeline + Product Table & Totals */}
        <div className="adm-order-col">
          {/* Status Timeline */}
          <section className="adm-card">
            <div className="adm-card-head">
              <h2 className="adm-card-title">
                <Truck size={18} weight="duotone" color="#2d5a2d" />
                <span>Tiến trình xử lý đơn</span>
              </h2>
            </div>
            <div className="adm-card-body">
              {order.status === 'cancelled' ? (
                <div className="adm-cancelled-banner">
                  <XCircle size={22} weight="fill" />
                  <span>Đơn hàng này đã bị hủy. Bạn vẫn có thể khôi phục trạng thái ở bảng bên phải nếu cần.</span>
                </div>
              ) : (
                <div className="adm-stepper" aria-label="Tiến trình trạng thái đơn hàng">
                  {STEPPER_STEPS.map((step, idx) => {
                    const IconComp = step.icon
                    const isDone = idx < currentStepIdx || order.status === 'delivered'
                    const isCurrent = idx === currentStepIdx && order.status !== 'delivered'
                    return (
                      <div
                        key={step.key}
                        className={`adm-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
                      >
                        <span className="adm-step-node">
                          {isDone ? <Check size={16} weight="bold" /> : <IconComp size={16} weight="duotone" />}
                        </span>
                        <span className="adm-step-label">{step.label}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Items & Pricing Summary */}
          <section className="adm-table-card">
            <div className="adm-card-head">
              <h2 className="adm-card-title">
                <Package size={18} weight="duotone" color="#2d5a2d" />
                <span>Sản phẩm trong đơn ({order.items?.length || 0})</span>
              </h2>
            </div>

            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Đơn giá</th>
                    <th>SL</th>
                    <th style={{ textAlign: 'right' }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items || []).map((item, idx) => (
                    <tr key={item.productId || idx}>
                      <td>
                        <div className="adm-order-product-cell">
                          <img
                            src={item.image || '/assets/images/product_tui_xach.jpg'}
                            alt={item.name}
                            onError={(e) => {
                              e.target.onerror = null
                              e.target.src = '/assets/images/product_tui_xach.jpg'
                            }}
                          />
                          <strong style={{ color: 'var(--adm-forest-dark)' }}>{item.name}</strong>
                        </div>
                      </td>
                      <td className="adm-muted adm-tabular">{formatPrice(item.price || 0)}</td>
                      <td className="adm-tabular" style={{ fontWeight: 600 }}>×{item.quantity}</td>
                      <td className="adm-price" style={{ textAlign: 'right' }}>
                        {formatPrice((item.price || 0) * (item.quantity || 1))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-summary-rows">
              <div className="adm-summary-row">
                <span>Tạm tính</span>
                <span className="adm-tabular" style={{ fontWeight: 600 }}>
                  {formatPrice(order.subtotal || 0)}
                </span>
              </div>
              {order.voucher_code && (
                <div className="adm-summary-row adm-summary-row--discount">
                  <span>Mã ưu đãi ({order.voucher_code})</span>
                  <span className="adm-tabular">-{formatPrice(order.discount_amount || 0)}</span>
                </div>
              )}
              <div className="adm-summary-row">
                <span>Phí vận chuyển ({order.shipping_method === 'express' ? 'Giao nhanh' : 'Tiêu chuẩn'})</span>
                <span className="adm-tabular" style={{ fontWeight: 600 }}>
                  {order.shipping_fee ? formatPrice(order.shipping_fee) : 'Miễn phí'}
                </span>
              </div>
              <div className="adm-summary-row adm-summary-row--total">
                <span>Tổng thanh toán</span>
                <span className="adm-tabular">{formatPrice(order.total || 0)}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Customer Info + Payment & Status Update */}
        <div className="adm-order-col">
          <section className="adm-card">
            <div className="adm-card-head">
              <h2 className="adm-card-title">
                <User size={18} weight="duotone" color="#2d5a2d" />
                <span>Khách hàng & Giao nhận</span>
              </h2>
            </div>
            <div className="adm-card-body">
              <div className="adm-info-rows">
                <div className="adm-info-item">
                  <span className="adm-info-icon"><User size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Người nhận</span>
                    <span className="adm-info-val">{order.customer_name}</span>
                  </div>
                </div>
                <div className="adm-info-item">
                  <span className="adm-info-icon"><Phone size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Số điện thoại</span>
                    <a href={`tel:${order.phone}`} className="adm-info-val adm-tabular" style={{ color: 'var(--adm-forest)' }}>
                      {order.phone}
                    </a>
                  </div>
                </div>
                <div className="adm-info-item">
                  <span className="adm-info-icon"><EnvelopeSimple size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Email</span>
                    <span className="adm-info-val">{order.email || 'Chưa cung cấp'}</span>
                  </div>
                </div>
                <div className="adm-info-item">
                  <span className="adm-info-icon"><MapPin size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Địa chỉ giao hàng</span>
                    <span className="adm-info-val">{order.address}</span>
                  </div>
                </div>
                <div className="adm-info-item">
                  <span className="adm-info-icon"><Note size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Ghi chú đơn</span>
                    <span className="adm-info-val">{order.note || 'Không có ghi chú'}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="adm-card">
            <div className="adm-card-head">
              <h2 className="adm-card-title">
                <CreditCard size={18} weight="duotone" color="#2d5a2d" />
                <span>Thanh toán & Cập nhật trạng thái</span>
              </h2>
            </div>
            <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="adm-info-rows">
                <div className="adm-info-item">
                  <span className="adm-info-icon"><CreditCard size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Phương thức thanh toán</span>
                    <span className="adm-info-val">
                      {order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng'}
                    </span>
                  </div>
                </div>
                <div className="adm-info-item">
                  <span className="adm-info-icon"><Truck size={16} weight="duotone" /></span>
                  <div>
                    <span className="adm-info-label">Hình thức giao hàng</span>
                    <span className="adm-info-val">
                      {order.shipping_method === 'express' ? 'Giao hàng nhanh' : 'Giao hàng tiêu chuẩn'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="adm-field" style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--adm-border)' }}>
                <label htmlFor="order-status-select">Chọn trạng thái xử lý</label>
                <select
                  id="order-status-select"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {Object.entries(STATUS_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="adm-btn adm-btn--primary"
                disabled={updating || selectedStatus === order.status}
                onClick={() => updateStatus(selectedStatus)}
                style={{ width: '100%' }}
              >
                <CheckCircle size={16} weight="bold" />
                <span>{updating ? 'Đang cập nhật...' : 'Cập nhật trạng thái'}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
