import { useEffect, useMemo, useState } from 'react'
import {
  ArrowsClockwise,
  Crown,
  EnvelopeSimple,
  Headset,
  Key,
  LockSimple,
  MagnifyingGlass,
  PencilSimple,
  Phone,
  Plus,
  ShoppingBag,
  Trash,
  User,
  UsersThree,
  WarningCircle,
  X
} from '@phosphor-icons/react'
import { useAuth } from '../../contexts/AuthContext'
import { formatPrice, getApiUrl } from '../../utils/api'

const ROLE_META = {
  customer: { label: 'Khách hàng', icon: User, statusClass: 'adm-status--confirmed' },
  staff: { label: 'Nhân viên', icon: Headset, statusClass: 'adm-status--delivered' },
  admin: { label: 'Quản trị viên', icon: Crown, statusClass: 'adm-status--brass' }
}

const INITIAL_USER_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'customer',
  status: 'active'
}

export default function AdminUsers() {
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filterRole, setFilterRole] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [passwordUser, setPasswordUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)

  const [formData, setFormData] = useState(INITIAL_USER_FORM)
  const [newPassword, setNewPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (text, type = 'success') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3200)
  }

  const fetchUsers = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await fetch(getApiUrl('/api/admin/users'), {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setUsers(data.users || [])
      }
    } catch {
      showToast('Không thể tải danh sách tài khoản', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [token])

  const handleOpenCreate = () => {
    setFormData(INITIAL_USER_FORM)
    setFormError('')
    setShowCreateModal(true)
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!formData.name.trim()) return setFormError('Vui lòng nhập họ và tên')
    if (!formData.password || formData.password.length < 6) {
      return setFormError('Mật khẩu phải có ít nhất 6 ký tự')
    }

    setSubmitting(true)
    try {
      const res = await fetch(getApiUrl('/api/admin/users'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (!res.ok) {
        setFormError(data.message || 'Lỗi khi tạo tài khoản')
      } else {
        setShowCreateModal(false)
        showToast('Tạo tài khoản mới thành công')
        fetchUsers(true)
      }
    } catch {
      setFormError('Lỗi kết nối máy chủ')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${editingUser.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (!res.ok) {
        setFormError(data.message || 'Lỗi khi cập nhật')
      } else {
        setEditingUser(null)
        showToast('Cập nhật thông tin tài khoản thành công')
        fetchUsers(true)
      }
    } catch {
      setFormError('Lỗi kết nối máy chủ')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!newPassword || newPassword.length < 6) {
      return setFormError('Mật khẩu mới phải có ít nhất 6 ký tự')
    }
    setSubmitting(true)
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${passwordUser.id}/password`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword })
      })
      const data = await res.json()
      if (!res.ok) {
        setFormError(data.message || 'Lỗi khi đổi mật khẩu')
      } else {
        setPasswordUser(null)
        setNewPassword('')
        showToast('Đặt lại mật khẩu thành công')
      }
    } catch {
      setFormError('Lỗi kết nối máy chủ')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    setSubmitting(true)
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${deletingUser.id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.message || 'Không thể xóa tài khoản', 'error')
      } else {
        setDeletingUser(null)
        showToast('Đã xóa tài khoản khỏi hệ thống')
        fetchUsers(true)
      }
    } catch {
      showToast('Lỗi kết nối máy chủ', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleStatus = async (user) => {
    if (user.isPrimaryAdmin) {
      showToast('Không thể khóa tài khoản Quản trị viên chính', 'error')
      return
    }
    const newStatus = user.status === 'locked' ? 'active' : 'locked'
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${user.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })
      if (res.ok) {
        showToast(`Đã ${newStatus === 'locked' ? 'tạm khóa' : 'mở khóa'} tài khoản ${user.name}`)
        fetchUsers(true)
      }
    } catch {
      showToast('Không thể cập nhật trạng thái tài khoản', 'error')
    }
  }

  const counts = useMemo(
    () => ({
      all: users.length,
      customer: users.filter((u) => u.role === 'customer').length,
      staff: users.filter((u) => u.role === 'staff').length,
      admin: users.filter((u) => u.role === 'admin').length,
      locked: users.filter((u) => u.status === 'locked').length
    }),
    [users]
  )

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((u) => {
      if (filterRole === 'locked' && u.status !== 'locked') return false
      if (filterRole !== 'all' && filterRole !== 'locked' && u.role !== filterRole) return false
      if (!q) return true
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phone || '').includes(q) ||
        (u.username || '').toLowerCase().includes(q)
      )
    })
  }, [users, filterRole, searchQuery])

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
          <span className="adm-page-kicker">Phân quyền & Thành viên</span>
          <h1 className="adm-page-title">Quản Lý Tài Khoản</h1>
          <p className="adm-page-sub">
            Quản lý tài khoản khách hàng, nhân viên tư vấn và quản trị viên hệ thống
          </p>
        </div>
        <div className="adm-page-actions">
          <button
            type="button"
            className="adm-btn adm-btn--secondary"
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
          >
            <ArrowsClockwise size={16} weight="bold" className={refreshing ? 'adm-spin' : ''} />
            <span>Làm mới</span>
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={handleOpenCreate}>
            <Plus size={16} weight="bold" />
            <span>Thêm tài khoản</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--slate">
              <UsersThree size={21} weight="duotone" />
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{counts.all}</div>
            <div className="adm-kpi-label">Tổng tài khoản</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--forest">
              <ShoppingBag size={21} weight="duotone" />
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{counts.customer}</div>
            <div className="adm-kpi-label">Khách hàng đăng ký</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--brass">
              <Crown size={21} weight="duotone" />
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{counts.admin + counts.staff}</div>
            <div className="adm-kpi-label">Quản trị & Nhân viên</div>
          </div>
        </div>

        <div className="adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-kpi-medallion adm-kpi-medallion--amber">
              <LockSimple size={21} weight="duotone" />
            </span>
          </div>
          <div>
            <div className="adm-kpi-value">{counts.locked}</div>
            <div className="adm-kpi-label">Tài khoản đang khóa</div>
          </div>
        </div>
      </div>

      {/* Unified Toolbar */}
      <div className="adm-toolbar">
        <div className="adm-filter-pills">
          {[
            { id: 'all', label: 'Tất cả', count: counts.all },
            { id: 'customer', label: 'Khách hàng', count: counts.customer },
            { id: 'staff', label: 'Nhân viên', count: counts.staff },
            { id: 'admin', label: 'Quản trị', count: counts.admin },
            { id: 'locked', label: 'Bị khóa', count: counts.locked }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`adm-pill ${filterRole === tab.id ? 'active' : ''}`}
              onClick={() => setFilterRole(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="adm-pill-count">{tab.count}</span>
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
              placeholder="Tìm tên, email, SĐT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="adm-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa"
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Users Table & Mobile Cards */}
      {loading ? (
        <div className="adm-card">
          <div className="adm-loading-state">
            <div className="adm-spinner" />
            <span>Đang tải danh sách tài khoản...</span>
          </div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty-state">
            <span className="adm-empty-icon">
              <UsersThree size={24} weight="duotone" />
            </span>
            <h3>Không tìm thấy tài khoản phù hợp</h3>
            <p>Thử thay đổi bộ lọc vai trò hoặc từ khóa tìm kiếm.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="adm-table-card adm-desktop-table">
            <div className="adm-table-scroll">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Người dùng</th>
                    <th>Liên hệ</th>
                    <th>Vai trò</th>
                    <th>Chi tiêu</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const roleInfo = ROLE_META[user.role] || ROLE_META.customer
                    const RoleIcon = roleInfo.icon
                    const isLocked = user.status === 'locked'
                    const dateStr = user.created_at
                      ? new Date(user.created_at).toLocaleDateString('vi-VN')
                      : '—'
                    const avatarTone =
                      user.role === 'admin'
                        ? 'adm-avatar--admin'
                        : user.role === 'staff'
                        ? 'adm-avatar--staff'
                        : 'adm-avatar--customer'

                    return (
                      <tr key={user.id} className={isLocked ? 'adm-row-locked' : ''}>
                        <td>
                          <div className="adm-user-cell">
                            <span className={`adm-avatar ${avatarTone}`}>
                              {user.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                            <div>
                              <strong style={{ display: 'block', color: 'var(--adm-forest-dark)' }}>
                                {user.name}
                              </strong>
                              <span className="adm-muted adm-tabular" style={{ fontSize: '0.73rem' }}>
                                ID #{user.id} {user.isPrimaryAdmin ? '• Quản trị chính' : ''}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.82rem' }}>
                            {user.email && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                <EnvelopeSimple size={13} weight="duotone" color="#5b685b" />
                                {user.email}
                              </span>
                            )}
                            {user.phone ? (
                              <span className="adm-tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--adm-forest)', fontWeight: 600 }}>
                                <Phone size={13} weight="duotone" />
                                {user.phone}
                              </span>
                            ) : (
                              <span className="adm-muted">Chưa có SĐT</span>
                            )}
                          </div>
                        </td>

                        <td>
                          <span className={`adm-status ${roleInfo.statusClass}`}>
                            <RoleIcon size={13} weight="duotone" />
                            {roleInfo.label}
                          </span>
                        </td>

                        <td>
                          {user.role === 'customer' ? (
                            <div className="adm-tabular" style={{ fontSize: '0.82rem' }}>
                              <strong>{user.orderCount || 0}</strong> đơn
                              {user.totalSpent > 0 && (
                                <div style={{ color: 'var(--adm-brass-deep)', fontWeight: 700, fontSize: '0.76rem' }}>
                                  {formatPrice(user.totalSpent)}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="adm-muted">Nội bộ</span>
                          )}
                        </td>

                        <td>
                          <button
                            type="button"
                            className={`adm-status ${isLocked ? 'adm-status--locked' : 'adm-status--active'}`}
                            style={{ cursor: user.isPrimaryAdmin ? 'not-allowed' : 'pointer' }}
                            disabled={user.isPrimaryAdmin}
                            onClick={() => handleToggleStatus(user)}
                          >
                            <span className="adm-status-dot" />
                            {isLocked ? 'Đã khóa' : 'Hoạt động'}
                          </button>
                        </td>

                        <td className="adm-muted adm-tabular">{dateStr}</td>

                        <td style={{ textAlign: 'right' }}>
                          <div className="adm-row-actions">
                            <button
                              type="button"
                              className="adm-btn-icon"
                              title="Chỉnh sửa thông tin"
                              onClick={() => {
                                setEditingUser(user)
                                setFormData({
                                  name: user.name || '',
                                  email: user.email || '',
                                  phone: user.phone || '',
                                  role: user.role || 'customer',
                                  status: user.status || 'active'
                                })
                                setFormError('')
                              }}
                            >
                              <PencilSimple size={15} weight="duotone" />
                            </button>
                            <button
                              type="button"
                              className="adm-btn-icon"
                              title="Đặt lại mật khẩu"
                              onClick={() => {
                                setPasswordUser(user)
                                setNewPassword('')
                                setFormError('')
                              }}
                            >
                              <Key size={15} weight="duotone" />
                            </button>
                            {!user.isPrimaryAdmin && (
                              <button
                                type="button"
                                className="adm-btn-icon adm-btn-icon--danger"
                                title="Xóa tài khoản"
                                onClick={() => setDeletingUser(user)}
                              >
                                <Trash size={15} weight="duotone" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="adm-mobile-cards">
            {filteredUsers.map((user) => {
              const roleInfo = ROLE_META[user.role] || ROLE_META.customer
              const isLocked = user.status === 'locked'
              return (
                <div key={user.id} className="adm-mobile-card">
                  <div className="adm-mobile-card-top">
                    <strong style={{ color: 'var(--adm-forest-dark)' }}>{user.name}</strong>
                    <span className={`adm-status ${roleInfo.statusClass}`}>{roleInfo.label}</span>
                  </div>
                  <div className="adm-muted" style={{ fontSize: '0.8rem' }}>
                    {user.email || 'Chưa có email'} {user.phone ? `• ${user.phone}` : ''}
                  </div>
                  <div className="adm-mobile-card-foot">
                    <button
                      type="button"
                      className={`adm-status ${isLocked ? 'adm-status--locked' : 'adm-status--active'}`}
                      disabled={user.isPrimaryAdmin}
                      onClick={() => handleToggleStatus(user)}
                    >
                      <span className="adm-status-dot" />
                      {isLocked ? 'Đã khóa' : 'Hoạt động'}
                    </button>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn-icon"
                        onClick={() => {
                          setEditingUser(user)
                          setFormData({
                            name: user.name || '',
                            email: user.email || '',
                            phone: user.phone || '',
                            role: user.role || 'customer',
                            status: user.status || 'active'
                          })
                          setFormError('')
                        }}
                      >
                        <PencilSimple size={15} weight="duotone" />
                      </button>
                      <button
                        type="button"
                        className="adm-btn-icon"
                        onClick={() => {
                          setPasswordUser(user)
                          setNewPassword('')
                          setFormError('')
                        }}
                      >
                        <Key size={15} weight="duotone" />
                      </button>
                      {!user.isPrimaryAdmin && (
                        <button
                          type="button"
                          className="adm-btn-icon adm-btn-icon--danger"
                          onClick={() => setDeletingUser(user)}
                        >
                          <Trash size={15} weight="duotone" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="adm-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>
                <UsersThree size={20} weight="duotone" color="#2d5a2d" />
                <span>Thêm Tài Khoản Mới</span>
              </h3>
              <button type="button" className="adm-btn-icon" onClick={() => setShowCreateModal(false)}>
                <X size={16} weight="bold" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="adm-modal-body">
                {formError && (
                  <div className="adm-alert-error">
                    <WarningCircle size={17} weight="fill" />
                    <span>{formError}</span>
                  </div>
                )}
                <div className="adm-field">
                  <label>Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="example@gmail.com"
                    />
                  </div>
                  <div className="adm-field">
                    <label>Số điện thoại</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0901234567"
                    />
                  </div>
                </div>
                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Mật khẩu ban đầu *</label>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Tối thiểu 6 ký tự"
                    />
                  </div>
                  <div className="adm-field">
                    <label>Vai trò</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    >
                      <option value="customer">Khách hàng</option>
                      <option value="staff">Nhân viên tư vấn</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="adm-modal-foot">
                <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setShowCreateModal(false)}>
                  Hủy
                </button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                  {submitting ? 'Đang tạo...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="adm-modal-backdrop" onClick={() => setEditingUser(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>
                <PencilSimple size={20} weight="duotone" color="#2d5a2d" />
                <span>Chỉnh Sửa Tài Khoản #{editingUser.id}</span>
              </h3>
              <button type="button" className="adm-btn-icon" onClick={() => setEditingUser(null)}>
                <X size={16} weight="bold" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="adm-modal-body">
                {formError && (
                  <div className="adm-alert-error">
                    <WarningCircle size={17} weight="fill" />
                    <span>{formError}</span>
                  </div>
                )}
                <div className="adm-field">
                  <label>Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="adm-field-grid">
                  <div className="adm-field">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="adm-field">
                    <label>Số điện thoại</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>
                {!editingUser.isPrimaryAdmin && (
                  <div className="adm-field-grid">
                    <div className="adm-field">
                      <label>Vai trò</label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      >
                        <option value="customer">Khách hàng</option>
                        <option value="staff">Nhân viên tư vấn</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                    </div>
                    <div className="adm-field">
                      <label>Trạng thái</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="active">Đang hoạt động</option>
                        <option value="locked">Tạm khóa</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
              <div className="adm-modal-foot">
                <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setEditingUser(null)}>
                  Hủy
                </button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordUser && (
        <div className="adm-modal-backdrop" onClick={() => setPasswordUser(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>
                <Key size={20} weight="duotone" color="#2d5a2d" />
                <span>Đặt Lại Mật Khẩu</span>
              </h3>
              <button type="button" className="adm-btn-icon" onClick={() => setPasswordUser(null)}>
                <X size={16} weight="bold" />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit}>
              <div className="adm-modal-body">
                {formError && (
                  <div className="adm-alert-error">
                    <WarningCircle size={17} weight="fill" />
                    <span>{formError}</span>
                  </div>
                )}
                <p className="adm-muted" style={{ margin: 0 }}>
                  Đặt mật khẩu mới cho <strong>{passwordUser.name}</strong> ({passwordUser.email || passwordUser.phone}):
                </p>
                <div className="adm-field">
                  <label>Mật khẩu mới *</label>
                  <input
                    type="password"
                    required
                    placeholder="Nhập ít nhất 6 ký tự..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
              <div className="adm-modal-foot">
                <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setPasswordUser(null)}>
                  Hủy
                </button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
                  {submitting ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deletingUser && (
        <div className="adm-modal-backdrop" onClick={() => setDeletingUser(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>
                <WarningCircle size={20} weight="duotone" color="#dc2626" />
                <span>Xác Nhận Xóa Tài Khoản</span>
              </h3>
              <button type="button" className="adm-btn-icon" onClick={() => setDeletingUser(null)}>
                <X size={16} weight="bold" />
              </button>
            </div>
            <div className="adm-modal-body">
              <p style={{ margin: 0, fontSize: '0.9rem' }}>
                Bạn có chắc chắn muốn xóa tài khoản <strong>{deletingUser.name}</strong> ({deletingUser.email || deletingUser.phone}) không?
              </p>
              <div className="adm-alert-error">
                <WarningCircle size={16} weight="fill" />
                <span>Hành động này không thể hoàn tác. Dữ liệu cá nhân sẽ bị xóa vĩnh viễn.</span>
              </div>
            </div>
            <div className="adm-modal-foot">
              <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setDeletingUser(null)}>
                Hủy
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--danger"
                onClick={handleDeleteConfirm}
                disabled={submitting}
              >
                {submitting ? 'Đang xóa...' : 'Đồng ý xóa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
