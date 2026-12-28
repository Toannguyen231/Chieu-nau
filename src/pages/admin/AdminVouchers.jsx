import { useEffect, useMemo, useState } from 'react'
import {
  ArrowsClockwise,
  DeviceMobile,
  Globe,
  LockSimple,
  MagnifyingGlass,
  Plus,
  Ticket,
  Trash,
  WarningCircle,
  X
} from '@phosphor-icons/react'
import { formatPrice, getApiUrl } from '../../utils/api'

const INITIAL_FORM = {
  code: '',
  description: '',
  discountType: 'percent',
  discountPercent: 10,
  discountAmountFixed: 20000,
  minOrderValue: 0,
  maxDiscount: 100000,
  appOnly: false,
  oncePerCustomer: true,
  usageLimit: 100
}

export default function AdminVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState('all') // 'all' | 'active' | 'locked' | 'app'
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  const token = localStorage.getItem('chieunau_admin_token')

  const showToast = (text, type = 'success') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3200)
  }

  const fetchVouchers = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      else setRefreshing(true)
      const res = await fetch(getApiUrl('/api/admin/vouchers'), {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (res.ok) {
        setVouchers(data.vouchers || [])
      } else {
        showToast(data.message || 'Lỗi tải danh sách mã giảm giá', 'error')
      }
    } catch {
      showToast('Không thể kết nối máy chủ', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchVouchers()
  }, [])

  const handleToggleActive = async (voucher) => {
    try {
      const res = await fetch(getApiUrl(`/api/admin/vouchers/${voucher.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ active: !voucher.active })
      })
      if (res.ok) {
        showToast(`Đã ${voucher.active ? 'tạm khóa' : 'kích hoạt'} mã ${voucher.code}`)
        fetchVouchers(true)
      }
    } catch {
      showToast('Lỗi khi cập nhật trạng thái', 'error')
    }
  }

  const handleDelete = async (voucher) => {
    if (!window.confirm(`Bạn có chắc muốn xóa vĩnh viễn voucher ${voucher.code}?`)) return
    try {
      const res = await fetch(getApiUrl(`/api/admin/vouchers/${voucher.id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        showToast(`Đã xóa voucher ${voucher.code}`)
        fetchVouchers(true)
      }
    } catch {
      showToast('Lỗi khi xóa voucher', 'error')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const payload = {
        code: form.code,
        description: form.description,
        discountPercent: form.discountType === 'percent' ? Number(form.discountPercent) : 0,
        discountAmountFixed: form.discountType === 'fixed' ? Number(form.discountAmountFixed) : 0,
        minOrderValue: Number(form.minOrderValue) || 0,
        maxDiscount: form.discountType === 'percent' ? Number(form.maxDiscount) : 0,
        appOnly: form.appOnly,
        oncePerCustomer: form.oncePerCustomer,
        usageLimit: Number(form.usageLimit) || 100
      }

      const res = await fetch(getApiUrl('/api/admin/vouchers'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      const data = await res.json()
      if (res.ok) {
        showToast(`Tạo thành công voucher ${data.voucher.code}`)
        setShowModal(false)
        setForm(INITIAL_FORM)
        fetchVouchers(true)
      } else {
        setFormError(data.message || 'Không thể tạo mã giảm giá')
      }
    } catch {
      setFormError('Lỗi kết nối máy chủ')
    } finally {
      setSubmitting(false)
    }
  }

  const counts = useMemo(
    () => ({
      all: vouchers.length,
      active: vouchers.filter((v) => v.active).length,
      locked: vouchers.filter((v) => !v.active).length,
      app: vouchers.filter((v) => v.appOnly).length
    }),
    [vouchers]
  )

  const filteredVouchers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return vouchers.filter((v) => {
      if (filter === 'active' && !v.active) return false
      if (filter === 'locked' && v.active) return false
      if (filter === 'app' && !v.appOnly) return false
      if (!q) return true
      return (
        (v.code || '').toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q)
      )
    })
  }, [vouchers, filter, search])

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
          <span className="adm-page-kicker">Khuyến mãi & Giữ chân</span>
          <h1 className="adm-page-title">Mã Giảm Giá (Vouchers)</h1>
          <p className="adm-page-sub">
            Quản lý chiến dịch ưu đãi, mã độc quyền App PWA và giới hạn lượt sử dụng
          </p>
        </div>
        <div className="adm-page-actions">
          <button
            type="button"
            className="adm-btn adm-btn--secondary"
            onClick={() => fetchVouchers(true)}
            disabled={refreshing}
          >
            <ArrowsClockwise size={16} weight="bold" className={refreshing ? 'adm-spin' : ''} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            onClick={() => {
              setForm(INITIAL_FORM)
              setFormError('')
              setShowModal(true)
            }}
          >
            <Plus size={16} weight="bold" />
            <span>Thêm voucher</span>
          </button>
        </div>
      </div>

      {/* Unified Toolbar */}
      <div className="adm-toolbar">
        <div className="adm-filter-pills">
          <button
            type="button"
            className={`adm-pill ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            <span>Tất cả</span>
            <span className="adm-pill-count">{counts.all}</span>
          </button>
          <button
            type="button"
            className={`adm-pill ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            <span>Đang bật</span>
            <span className="adm-pill-count">{counts.active}</span>
          </button>
          <button
            type="button"
            className={`adm-pill ${filter === 'locked' ? 'active' : ''}`}
            onClick={() => setFilter('locked')}
          >
            <span>Đã khóa</span>
            <span className="adm-pill-count">{counts.locked}</span>
          </button>
          <button
            type="button"
            className={`adm-pill ${filter === 'app' ? 'active' : ''}`}
            onClick={() => setFilter('app')}
          >
            <span>Độc quyền App</span>
            <span className="adm-pill-count">{counts.app}</span>
          </button>
        </div>

        <div className="adm-toolbar-right">
          <div className="adm-search-box">
            <span className="adm-search-icon">
              <MagnifyingGlass size={16} weight="bold" />
            </span>
            <input
              type="text"
              placeholder="Tìm mã code hoặc mô tả..."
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
            <span>Đang tải danh sách mã giảm giá...</span>
          </div>
        </div>
      ) : filteredVouchers.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty-state">
            <span className="adm-empty-icon">
              <Ticket size={24} weight="duotone" />
            </span>
            <h3>Không có mã giảm giá nào</h3>
            <p>Tạo mã ưu đãi đầu tiên để kích cầu đơn hàng trên website và ứng dụng PWA.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="adm-table-card adm-desktop-table">
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Mã Code</th>
                    <th>Mô tả</th>
                    <th>Mức giảm</th>
                    <th>Đơn tối thiểu</th>
                    <th>Phạm vi</th>
                    <th>Lượt dùng</th>
                    <th>Trạng thái</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVouchers.map((v) => {
                    const used = Number(v.usedCount || 0)
                    const limit = Math.max(1, Number(v.usageLimit || 100))
                    const pct = Math.min(100, Math.round((used / limit) * 100))
                    return (
                      <tr key={v.id}>
                        <td>
                          <span className="adm-code-chip">
                            <Ticket size={14} weight="duotone" />
                            {v.code}
                          </span>
                        </td>
                        <td style={{ maxWidth: 230 }}>
                          <div style={{ fontSize: '0.84rem', color: 'var(--adm-text)' }}>
                            {v.description || 'Không có mô tả'}
                          </div>
                          {v.oncePerCustomer && (
                            <span className="adm-muted" style={{ fontSize: '0.73rem' }}>
                              Giới hạn 1 lần / khách hàng
                            </span>
                          )}
                        </td>
                        <td>
                          {v.discountPercent ? (
                            <div>
                              <strong className="adm-price">Giảm {v.discountPercent}%</strong>
                              {v.maxDiscount ? (
                                <div className="adm-muted adm-tabular" style={{ fontSize: '0.74rem' }}>
                                  Tối đa {formatPrice(v.maxDiscount)}
                                </div>
                              ) : null}
                            </div>
                          ) : (
                            <strong className="adm-price">Giảm {formatPrice(v.discountAmountFixed || 0)}</strong>
                          )}
                        </td>
                        <td className="adm-tabular">
                          {v.minOrderValue ? formatPrice(v.minOrderValue) : '0₫'}
                        </td>
                        <td>
                          {v.appOnly ? (
                            <span className="adm-status adm-status--brass">
                              <DeviceMobile size={13} weight="duotone" />
                              App PWA
                            </span>
                          ) : (
                            <span className="adm-cat-chip" style={{ display: 'inline-flex', gap: 4 }}>
                              <Globe size={13} weight="duotone" />
                              Web & App
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="adm-usage-meter">
                            <div className="adm-usage-text">
                              <strong>{used}</strong> / {limit}
                            </div>
                            <div className="adm-stock-bar-track">
                              <div
                                className={`adm-stock-bar-fill ${pct > 85 ? 'adm-stock-bar-fill--low' : 'adm-stock-bar-fill--ok'}`}
                                style={{ width: `${Math.max(pct, 4)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`adm-status ${v.active ? 'adm-status--active' : 'adm-status--locked'}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleToggleActive(v)}
                            title={v.active ? 'Bấm để tạm khóa' : 'Bấm để kích hoạt'}
                          >
                            <span className="adm-status-dot" />
                            {v.active ? 'Đang bật' : 'Đã khóa'}
                          </button>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="adm-btn-icon adm-btn-icon--danger"
                            onClick={() => handleDelete(v)}
                            title="Xóa voucher"
                          >
                            <Trash size={16} weight="duotone" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="adm-mobile-cards">
            {filteredVouchers.map((v) => (
              <div key={v.id} className="adm-mobile-card">
                <div className="adm-mobile-card-top">
                  <span className="adm-code-chip">
                    <Ticket size={14} weight="duotone" />
                    {v.code}
                  </span>
                  <button
                    type="button"
                    className={`adm-status ${v.active ? 'adm-status--active' : 'adm-status--locked'}`}
                    onClick={() => handleToggleActive(v)}
                  >
                    <span className="adm-status-dot" />
                    {v.active ? 'Đang bật' : 'Đã khóa'}
                  </button>
                </div>
                <p className="adm-muted" style={{ margin: 0 }}>{v.description}</p>
                <div className="adm-mobile-card-meta">
                  <div>
                    <span className="adm-muted">Ưu đãi</span>
                    <div className="adm-price">
                      {v.discountPercent ? `Giảm ${v.discountPercent}%` : `Giảm ${formatPrice(v.discountAmountFixed || 0)}`}
                    </div>
                  </div>
                  <div>
                    <span className="adm-muted">Lượt dùng</span>
                    <div className="adm-tabular" style={{ fontWeight: 700 }}>
                      {v.usedCount || 0} / {v.usageLimit}
                    </div>
                  </div>
                </div>
                <div className="adm-mobile-card-foot">
                  <span className="adm-muted" style={{ fontSize: '0.76rem' }}>
                    {v.appOnly ? 'Độc quyền App PWA' : 'Áp dụng Web & App'}
                  </span>
                  <button
                    type="button"
                    className="adm-btn-icon adm-btn-icon--danger"
                    onClick={() => handleDelete(v)}
                    aria-label="Xóa voucher"
                  >
                    <Trash size={15} weight="duotone" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Create Voucher Modal */}
      {showModal && (
        <div className="adm-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>
                <Ticket size={20} weight="duotone" color="#2d5a2d" />
                <span>Thêm Mã Giảm Giá Mới</span>
              </h3>
              <button
                type="button"
                className="adm-btn-icon"
                onClick={() => setShowModal(false)}
                aria-label="Đóng hộp thoại"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="adm-modal-body">
                {formError && (
                  <div className="adm-alert-error">
                    <WarningCircle size={17} weight="fill" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Mã Voucher *</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: BANMAI15"
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700 }}
                    />
                  </div>
                  <div className="adm-field">
                    <label>Giới hạn lượt dùng</label>
                    <input
                      type="number"
                      min="1"
                      value={form.usageLimit}
                      onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>Mô tả chương trình</label>
                  <input
                    type="text"
                    placeholder="VD: Giảm 15% mừng tuần lễ thủ công xanh"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Loại giảm giá</label>
                    <select
                      value={form.discountType}
                      onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    >
                      <option value="percent">Theo phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định (₫)</option>
                    </select>
                  </div>
                  <div className="adm-field">
                    <label>
                      {form.discountType === 'percent' ? 'Mức giảm (%)' : 'Số tiền giảm (₫)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.discountType === 'percent' ? form.discountPercent : form.discountAmountFixed}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [form.discountType === 'percent' ? 'discountPercent' : 'discountAmountFixed']:
                            e.target.value
                        })
                      }
                    />
                  </div>
                </div>

                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Đơn tối thiểu (₫)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.minOrderValue}
                      onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                    />
                  </div>
                  {form.discountType === 'percent' && (
                    <div className="adm-field">
                      <label>Giảm tối đa (₫)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="0 = Không giới hạn"
                        value={form.maxDiscount}
                        onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                      />
                    </div>
                  )}
                </div>

                <label className="adm-switch-row">
                  <div>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <DeviceMobile size={15} weight="duotone" />
                      Chỉ áp dụng trên App PWA
                    </strong>
                    <small>Khuyến khích khách cài đặt ứng dụng Chiếu Nẫu</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.appOnly}
                    onChange={(e) => setForm({ ...form, appOnly: e.target.checked })}
                  />
                </label>

                <label className="adm-switch-row">
                  <div>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <LockSimple size={15} weight="duotone" />
                      Mỗi khách dùng 1 lần duy nhất
                    </strong>
                    <small>Tránh lạm dụng mã ưu đãi nhiều lần trên cùng tài khoản</small>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.oncePerCustomer}
                    onChange={(e) => setForm({ ...form, oncePerCustomer: e.target.checked })}
                  />
                </label>
              </div>

              <div className="adm-modal-foot">
                <button
                  type="button"
                  className="adm-btn adm-btn--secondary"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : 'Tạo voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
