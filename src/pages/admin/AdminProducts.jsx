import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowsClockwise,
  FloppyDisk,
  Image,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  ShoppingBag,
  Star,
  Trash,
  UploadSimple,
  X
} from '@phosphor-icons/react'
import { api, formatPrice } from '../../utils/api'

const CATEGORY_OPTIONS = [
  { id: 'all', name: 'Tất cả danh mục' },
  { id: 'tui-xach', name: 'Túi xách cói' },
  { id: 'lot-noi', name: 'Lót nồi cói' },
  { id: 'quat-coi', name: 'Quạt cói' },
  { id: 'tui-deo-cheo', name: 'Túi đeo chéo' },
  { id: 'qua-tang-doanh-nghiep', name: 'Quà doanh nghiệp' }
]

function generateSlug(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const DEFAULT_FORM_DATA = {
  name: '',
  slug: '',
  shortDesc: '',
  description: '',
  price: 0,
  priceMax: 0,
  priceDisplay: '',
  category: 'tui-xach',
  categoryName: 'Túi xách cói',
  image: '',
  imageHover: '',
  stock: 0,
  featured: false,
  active: true,
  type: 'product',
  specs: []
}

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const [isCreating, setIsCreating] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const [formData, setFormData] = useState(DEFAULT_FORM_DATA)
  const [originalFormData, setOriginalFormData] = useState(null)
  const [specs, setSpecs] = useState([])

  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState(null)
  const [toastMessage, setToastMessage] = useState(null)

  const mainImageInputRef = useRef(null)
  const hoverImageInputRef = useRef(null)

  const showToast = (text, type = 'success') => {
    setToastMessage({ text, type })
    setTimeout(() => setToastMessage(null), 3400)
  }

  const fetchProducts = async (silent = false) => {
    try {
      if (!silent) setLoading(true)
      else setRefreshing(true)
      const data = await api.getAdminProducts()
      setProducts(data.products || [])
    } catch (err) {
      showToast(err.message || 'Lỗi tải danh sách sản phẩm', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleStartCreate = () => {
    const initData = { ...DEFAULT_FORM_DATA, specs: [] }
    setFormData(initData)
    setOriginalFormData(JSON.stringify(initData))
    setSpecs([])
    setEditingProduct(null)
    setIsCreating(true)
  }

  // Open create form automatically when arriving from Topbar "+ Thêm sản phẩm"
  useEffect(() => {
    if (searchParams.get('action') === 'create') {
      handleStartCreate()
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const categoryCounts = useMemo(() => {
    const map = { all: products.length }
    CATEGORY_OPTIONS.slice(1).forEach((c) => {
      map[c.id] = products.filter((p) => p.category === c.id).length
    })
    return map
  }, [products])

  const filteredProducts = useMemo(() => {
    return [...products]
      .filter((p) => {
        const matchCat = selectedCategory === 'all' || p.category === selectedCategory
        const q = searchTerm.trim().toLowerCase()
        const matchSearch =
          !q ||
          p.name?.toLowerCase().includes(q) ||
          p.slug?.toLowerCase().includes(q) ||
          p.categoryName?.toLowerCase().includes(q)
        return matchCat && matchSearch
      })
      .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
  }, [products, selectedCategory, searchTerm])

  const handleStartEdit = (product) => {
    const productSpecs = Array.isArray(product.specs)
      ? product.specs.map((s) => ({ label: s.label || '', value: s.value || '' }))
      : []

    const initData = {
      name: product.name || '',
      slug: product.slug || '',
      shortDesc: product.shortDesc || '',
      description: product.description || '',
      price: product.price ?? 0,
      priceMax: product.priceMax ?? 0,
      priceDisplay: product.priceDisplay || '',
      category: product.category || 'tui-xach',
      categoryName: product.categoryName || 'Túi xách cói',
      image: product.image || '',
      imageHover: product.imageHover || '',
      stock: product.stock ?? 0,
      featured: Boolean(product.featured),
      active: product.active !== false,
      type: product.type || 'product',
      specs: productSpecs
    }

    setFormData(initData)
    setOriginalFormData(JSON.stringify(initData))
    setSpecs(productSpecs)
    setEditingProduct(product)
    setIsCreating(false)
  }

  const handleCancel = () => {
    const currentSerialized = JSON.stringify({ ...formData, specs })
    if (originalFormData && currentSerialized !== originalFormData) {
      const confirmLeave = window.confirm('Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn hủy bỏ?')
      if (!confirmLeave) return
    }
    setIsCreating(false)
    setEditingProduct(null)
  }

  const handleFieldChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'name' && isCreating) {
        next.slug = generateSlug(value)
      }
      if (field === 'category') {
        const found = CATEGORY_OPTIONS.find((c) => c.id === value)
        if (found && found.id !== 'all') {
          next.categoryName = found.name
        }
      }
      return next
    })
  }

  const handleAddSpec = () => setSpecs((prev) => [...prev, { label: '', value: '' }])
  const handleUpdateSpec = (index, key, value) => {
    setSpecs((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [key]: value }
      return updated
    })
  }
  const handleRemoveSpec = (index) => setSpecs((prev) => prev.filter((_, i) => i !== index))

  const handleFileChange = async (event, field) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setUploadingField(field)
      const res = await api.uploadImage(file)
      handleFieldChange(field, res.url)
      showToast('Tải ảnh lên thành công')
    } catch (err) {
      showToast(err.message || 'Lỗi khi tải ảnh lên', 'error')
    } finally {
      setUploadingField(null)
      event.target.value = ''
    }
  }

  const handleSaveProduct = async (e) => {
    if (e) e.preventDefault()
    if (!formData.name.trim()) {
      showToast('Vui lòng nhập tên sản phẩm', 'error')
      return
    }

    const payload = {
      ...formData,
      price: Math.max(0, Number(formData.price) || 0),
      priceMax: Math.max(0, Number(formData.priceMax) || 0),
      stock: Math.max(0, Number(formData.stock) || 0),
      specs: specs.filter((s) => s.label.trim() || s.value.trim())
    }

    try {
      setSaving(true)
      if (isCreating) {
        await api.createProduct(payload)
        showToast('Tạo sản phẩm mới thành công')
      } else if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload)
        showToast('Cập nhật sản phẩm thành công')
      }
      await fetchProducts(true)
      setIsCreating(false)
      setEditingProduct(null)
    } catch (err) {
      showToast(err.message || 'Không thể lưu sản phẩm', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Xóa sản phẩm "${product.name}"? Hành động không thể hoàn tác.`)) return
    try {
      await api.deleteProduct(product.id)
      showToast(`Đã xóa sản phẩm "${product.name}"`)
      if (editingProduct?.id === product.id) {
        setIsCreating(false)
        setEditingProduct(null)
      }
      await fetchProducts(true)
    } catch (err) {
      showToast(err.message || 'Lỗi khi xóa sản phẩm', 'error')
    }
  }

  const isFormView = isCreating || editingProduct !== null

  return (
    <div className="admin-page">
      {toastMessage && (
        <div className={`adm-toast adm-toast--${toastMessage.type}`}>
          <span>{toastMessage.text}</span>
          <button type="button" onClick={() => setToastMessage(null)} aria-label="Đóng thông báo">
            <X size={15} weight="bold" />
          </button>
        </div>
      )}

      <input
        type="file"
        ref={mainImageInputRef}
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => handleFileChange(e, 'image')}
      />
      <input
        type="file"
        ref={hoverImageInputRef}
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => handleFileChange(e, 'imageHover')}
      />

      {/* VIEW 1: PRODUCT LIST */}
      {!isFormView && (
        <>
          <div className="adm-page-head">
            <div>
              <span className="adm-page-kicker">Danh mục thủ công</span>
              <h1 className="adm-page-title">Sản Phẩm & Tồn Kho</h1>
              <p className="adm-page-sub">
                Quản lý {products.length} sản phẩm thủ công và bộ quà tặng Chiếu Nẫu
              </p>
            </div>
            <div className="adm-page-actions">
              <button
                type="button"
                className="adm-btn adm-btn--secondary"
                onClick={() => fetchProducts(true)}
                disabled={refreshing}
              >
                <ArrowsClockwise size={16} weight="bold" className={refreshing ? 'adm-spin' : ''} />
                <span>Làm mới</span>
              </button>
              <button type="button" className="adm-btn adm-btn--primary" onClick={handleStartCreate}>
                <Plus size={16} weight="bold" />
                <span>Thêm sản phẩm</span>
              </button>
            </div>
          </div>

          <div className="adm-toolbar">
            <div className="adm-filter-pills">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`adm-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.name}</span>
                  <span className="adm-pill-count">{categoryCounts[cat.id] || 0}</span>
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
                  placeholder="Tìm theo tên, slug, danh mục..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="adm-search-clear"
                    onClick={() => setSearchTerm('')}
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
                <span>Đang tải danh sách sản phẩm...</span>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="adm-card">
              <div className="adm-empty-state">
                <span className="adm-empty-icon">
                  <ShoppingBag size={24} weight="duotone" />
                </span>
                <h3>Không tìm thấy sản phẩm phù hợp</h3>
                <p>Hãy thử chọn danh mục khác hoặc thêm sản phẩm mới vào gian hàng.</p>
                {(searchTerm || selectedCategory !== 'all') && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--secondary adm-btn--sm"
                    onClick={() => {
                      setSelectedCategory('all')
                      setSearchTerm('')
                    }}
                  >
                    Đặt lại bộ lọc
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="adm-table-card adm-desktop-table">
                <div className="adm-table-scroll">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Sản phẩm</th>
                        <th>Danh mục</th>
                        <th>Giá bán</th>
                        <th>Tồn kho</th>
                        <th>Trạng thái</th>
                        <th>Nổi bật</th>
                        <th style={{ textAlign: 'right' }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => {
                        const stock = Number(product.stock ?? 0)
                        const isLow = stock <= 5
                        return (
                          <tr key={product.id}>
                            <td>
                              <div className="adm-prod-cell">
                                <img
                                  src={product.image || '/assets/images/product_tui_xach.jpg'}
                                  alt={product.name}
                                  className="adm-prod-thumb"
                                  onError={(e) => {
                                    e.target.onerror = null
                                    e.target.src = '/assets/images/product_tui_xach.jpg'
                                  }}
                                />
                                <div>
                                  <strong className="adm-prod-name">{product.name}</strong>
                                  <span className="adm-prod-slug">{product.slug}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="adm-cat-chip">
                                {product.categoryName || product.category}
                              </span>
                            </td>
                            <td className="adm-price">
                              {product.priceDisplay || formatPrice(product.price || 0)}
                            </td>
                            <td>
                              <span className={`adm-status ${isLow ? 'adm-status--cancelled' : 'adm-status--brass'}`}>
                                <span className="adm-status-dot" />
                                <span className="adm-tabular">{stock} sp</span>
                              </span>
                            </td>
                            <td>
                              <span
                                className={`adm-status ${
                                  product.active === false ? 'adm-status--cancelled' : 'adm-status--delivered'
                                }`}
                              >
                                <span className="adm-status-dot" />
                                {product.active === false ? 'Đang ẩn' : 'Đang bán'}
                              </span>
                            </td>
                            <td>
                              {product.featured ? (
                                <span className="adm-status adm-status--brass">
                                  <Star size={12} weight="fill" />
                                  Nổi bật
                                </span>
                              ) : (
                                <span className="adm-muted">—</span>
                              )}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div className="adm-row-actions">
                                <button
                                  type="button"
                                  className="adm-btn-icon"
                                  title="Chỉnh sửa sản phẩm"
                                  onClick={() => handleStartEdit(product)}
                                >
                                  <PencilSimple size={16} weight="duotone" />
                                </button>
                                <button
                                  type="button"
                                  className="adm-btn-icon adm-btn-icon--danger"
                                  title="Xóa sản phẩm"
                                  onClick={() => handleDeleteProduct(product)}
                                >
                                  <Trash size={16} weight="duotone" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card Stack */}
              <div className="adm-mobile-cards">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="adm-mobile-card">
                    <div className="adm-prod-cell">
                      <img
                        src={product.image || '/assets/images/product_tui_xach.jpg'}
                        alt={product.name}
                        className="adm-prod-thumb"
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <strong className="adm-prod-name">{product.name}</strong>
                        <span className="adm-cat-chip" style={{ marginTop: 4 }}>
                          {product.categoryName || product.category}
                        </span>
                      </div>
                    </div>

                    <div className="adm-mobile-card-meta">
                      <div>
                        <span className="adm-muted">Giá bán</span>
                        <div className="adm-price">
                          {product.priceDisplay || formatPrice(product.price || 0)}
                        </div>
                      </div>
                      <div>
                        <span className="adm-muted">Tồn kho</span>
                        <div className="adm-tabular" style={{ fontWeight: 700 }}>
                          {product.stock ?? 0} sản phẩm
                        </div>
                      </div>
                    </div>

                    <div className="adm-mobile-card-foot">
                      <span
                        className={`adm-status ${
                          product.active === false ? 'adm-status--cancelled' : 'adm-status--delivered'
                        }`}
                      >
                        <span className="adm-status-dot" />
                        {product.active === false ? 'Đang ẩn' : 'Đang bán'}
                      </span>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn--secondary adm-btn--sm"
                          onClick={() => handleStartEdit(product)}
                        >
                          <PencilSimple size={14} weight="bold" />
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="adm-btn-icon adm-btn-icon--danger"
                          onClick={() => handleDeleteProduct(product)}
                          aria-label="Xóa sản phẩm"
                        >
                          <Trash size={15} weight="duotone" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* VIEW 2: CREATE / EDIT FORM */}
      {isFormView && (
        <form className="adm-form-layout" onSubmit={handleSaveProduct}>
          <div className="adm-page-head">
            <div>
              <span className="adm-page-kicker">
                {isCreating ? 'Tạo sản phẩm mới' : `Chỉnh sửa #${editingProduct?.id}`}
              </span>
              <h1 className="adm-page-title">
                {isCreating ? 'Thêm Sản Phẩm Thủ Công' : editingProduct?.name}
              </h1>
              <p className="adm-page-sub">
                Cập nhật thông tin hiển thị, giá bán, hình ảnh và thông số kỹ thuật
              </p>
            </div>
            <div className="adm-page-actions">
              <button type="button" className="adm-btn adm-btn--secondary" onClick={handleCancel}>
                <ArrowLeft size={15} weight="bold" />
                <span>Quay lại</span>
              </button>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
                <FloppyDisk size={16} weight="bold" />
                <span>{saving ? 'Đang lưu...' : isCreating ? 'Tạo sản phẩm' : 'Lưu thay đổi'}</span>
              </button>
            </div>
          </div>

          <div className="adm-form-grid-2">
            {/* Left Column: Details, Pricing & Descriptions */}
            <div className="adm-form-stack">
              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Thông tin cơ bản</h2>
                </div>
                <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  <div className="adm-field">
                    <label>Tên sản phẩm *</label>
                    <input
                      type="text"
                      required
                      placeholder="VD: Cối Nắng Ban Mê"
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                    />
                  </div>

                  <div className="adm-field">
                    <label>Đường dẫn định danh (Slug)</label>
                    <input
                      type="text"
                      placeholder="coi-nang-ban-me"
                      value={formData.slug}
                      disabled={!isCreating}
                      onChange={(e) => handleFieldChange('slug', e.target.value)}
                    />
                    <span className="adm-field-hint">
                      {isCreating
                        ? 'Tự động tạo từ tên sản phẩm, có thể tùy chỉnh'
                        : 'Cố định sau khi tạo để không làm hỏng liên kết QR và SEO'}
                    </span>
                  </div>

                  <div className="adm-field-grid">
                    <div className="adm-field">
                      <label>Danh mục</label>
                      <select
                        value={formData.category}
                        onChange={(e) => handleFieldChange('category', e.target.value)}
                      >
                        {CATEGORY_OPTIONS.filter((c) => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="adm-field">
                      <label>Tên hiển thị danh mục</label>
                      <input
                        type="text"
                        placeholder="Túi xách cói"
                        value={formData.categoryName}
                        onChange={(e) => handleFieldChange('categoryName', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-field-grid">
                    <div className="adm-field">
                      <label>Loại sản phẩm</label>
                      <select
                        value={formData.type}
                        onChange={(e) => handleFieldChange('type', e.target.value)}
                      >
                        <option value="product">Sản phẩm đơn lẻ</option>
                        <option value="gift-set">Bộ quà tặng (Gift Set)</option>
                      </select>
                    </div>
                    <div className="adm-field">
                      <label>Số lượng tồn kho</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.stock}
                        onChange={(e) => handleFieldChange('stock', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Giá bán & hiển thị</h2>
                </div>
                <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  <div className="adm-field-grid">
                    <div className="adm-field">
                      <label>Giá từ (VNĐ) *</label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={formData.price}
                        onChange={(e) => handleFieldChange('price', e.target.value)}
                      />
                    </div>
                    <div className="adm-field">
                      <label>Giá đến (VNĐ - tùy chọn)</label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        placeholder="750000"
                        value={formData.priceMax}
                        onChange={(e) => handleFieldChange('priceMax', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="adm-field">
                    <label>Chuỗi hiển thị giá</label>
                    <input
                      type="text"
                      placeholder="180.000 – 250.000₫"
                      value={formData.priceDisplay}
                      onChange={(e) => handleFieldChange('priceDisplay', e.target.value)}
                    />
                    <span className="adm-field-hint">
                      Để trống nếu muốn hệ thống tự động định dạng theo giá từ – giá đến.
                    </span>
                  </div>
                </div>
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Mô tả câu chuyện sản phẩm</h2>
                </div>
                <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  <div className="adm-field">
                    <label>Mô tả ngắn (1–2 dòng)</label>
                    <textarea
                      rows={2}
                      placeholder="Tóm tắt điểm nhấn chất liệu, họa tiết..."
                      value={formData.shortDesc}
                      onChange={(e) => handleFieldChange('shortDesc', e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label>Mô tả chi tiết</label>
                    <textarea
                      rows={5}
                      placeholder="Câu chuyện thủ công làng nghề Phú Tân, chất liệu và ứng dụng..."
                      value={formData.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Media Previews + Visibility Toggles */}
            <div className="adm-form-stack">
              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Ảnh đại diện chính</h2>
                </div>
                <div className="adm-card-body adm-upload-box">
                  {formData.image ? (
                    <div className="adm-upload-preview">
                      <img src={formData.image} alt="Ảnh chính" />
                      <button
                        type="button"
                        className="adm-upload-remove"
                        onClick={() => handleFieldChange('image', '')}
                        aria-label="Xóa ảnh chính"
                      >
                        <X size={14} weight="bold" />
                      </button>
                    </div>
                  ) : (
                    <div className="adm-upload-empty">
                      <Image size={28} weight="duotone" />
                      <span>Chưa có ảnh đại diện</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="adm-btn adm-btn--secondary"
                    style={{ width: '100%' }}
                    disabled={uploadingField === 'image'}
                    onClick={() => mainImageInputRef.current?.click()}
                  >
                    <UploadSimple size={16} weight="bold" />
                    <span>{uploadingField === 'image' ? 'Đang tải ảnh...' : 'Tải ảnh từ thiết bị'}</span>
                  </button>

                  <div className="adm-field" style={{ width: '100%' }}>
                    <input
                      type="text"
                      placeholder="Hoặc dán đường dẫn ảnh (/assets/images/...)"
                      value={formData.image}
                      onChange={(e) => handleFieldChange('image', e.target.value)}
                    />
                  </div>
                </div>
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Ảnh hover (Lật mép chiếu)</h2>
                </div>
                <div className="adm-card-body adm-upload-box">
                  {formData.imageHover ? (
                    <div className="adm-upload-preview">
                      <img src={formData.imageHover} alt="Ảnh hover" />
                      <button
                        type="button"
                        className="adm-upload-remove"
                        onClick={() => handleFieldChange('imageHover', '')}
                        aria-label="Xóa ảnh hover"
                      >
                        <X size={14} weight="bold" />
                      </button>
                    </div>
                  ) : (
                    <div className="adm-upload-empty">
                      <Image size={28} weight="duotone" />
                      <span>Chưa có ảnh hover</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="adm-btn adm-btn--secondary"
                    style={{ width: '100%' }}
                    disabled={uploadingField === 'imageHover'}
                    onClick={() => hoverImageInputRef.current?.click()}
                  >
                    <UploadSimple size={16} weight="bold" />
                    <span>{uploadingField === 'imageHover' ? 'Đang tải ảnh...' : 'Chọn ảnh hover'}</span>
                  </button>

                  <div className="adm-field" style={{ width: '100%' }}>
                    <input
                      type="text"
                      placeholder="Hoặc dán đường dẫn ảnh hover..."
                      value={formData.imageHover}
                      onChange={(e) => handleFieldChange('imageHover', e.target.value)}
                    />
                  </div>
                </div>
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2 className="adm-card-title">Cài đặt hiển thị</h2>
                </div>
                <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <label className="adm-switch-row">
                    <div>
                      <strong>Hiển thị trên cửa hàng</strong>
                      <small>Tắt để tạm ẩn sản phẩm khỏi khách hàng</small>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => handleFieldChange('active', e.target.checked)}
                    />
                  </label>

                  <label className="adm-switch-row">
                    <div>
                      <strong>Sản phẩm nổi bật</strong>
                      <small>Ưu tiên hiển thị ở trang chủ Chiếu Nẫu</small>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => handleFieldChange('featured', e.target.checked)}
                    />
                  </label>
                </div>
              </section>
            </div>
          </div>

          {/* Specs Full-Width Card */}
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2 className="adm-card-title">Thông số kỹ thuật</h2>
                <p className="adm-card-sub">Khai báo kích thước, kỹ thuật đan, chất liệu, nguồn gốc</p>
              </div>
              <button
                type="button"
                className="adm-btn adm-btn--secondary adm-btn--sm"
                onClick={handleAddSpec}
              >
                <Plus size={14} weight="bold" />
                <span>Thêm thông số</span>
              </button>
            </div>
            <div className="adm-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {specs.length === 0 ? (
                <div className="adm-muted" style={{ textAlign: 'center', padding: '1rem 0' }}>
                  Chưa có thông số kỹ thuật nào. Bấm &ldquo;Thêm thông số&rdquo; để khai báo.
                </div>
              ) : (
                specs.map((spec, index) => (
                  <div key={index} className="adm-spec-row">
                    <div className="adm-field">
                      <input
                        type="text"
                        placeholder="Tên thông số (VD: Kỹ thuật đan)"
                        value={spec.label}
                        onChange={(e) => handleUpdateSpec(index, 'label', e.target.value)}
                      />
                    </div>
                    <div className="adm-field">
                      <input
                        type="text"
                        placeholder="Giá trị (VD: Đan lưới ô vuông thủ công 100%)"
                        value={spec.value}
                        onChange={(e) => handleUpdateSpec(index, 'value', e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="adm-btn-icon adm-btn-icon--danger"
                      onClick={() => handleRemoveSpec(index)}
                      aria-label="Xóa thông số"
                    >
                      <Trash size={15} weight="duotone" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Sticky Bottom Save Bar */}
          <div className="adm-sticky-bar">
            <div className="adm-sticky-bar-inner">
              {editingProduct ? (
                <button
                  type="button"
                  className="adm-btn adm-btn--danger-soft adm-btn--sm"
                  onClick={() => handleDeleteProduct(editingProduct)}
                >
                  <Trash size={15} weight="bold" />
                  <span>Xóa sản phẩm</span>
                </button>
              ) : (
                <span className="adm-muted">Điền đầy đủ thông tin trước khi xuất bản</span>
              )}

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--secondary" onClick={handleCancel}>
                  Hủy
                </button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
                  <FloppyDisk size={16} weight="bold" />
                  <span>{saving ? 'Đang lưu...' : isCreating ? 'Tạo sản phẩm' : 'Lưu thay đổi'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
