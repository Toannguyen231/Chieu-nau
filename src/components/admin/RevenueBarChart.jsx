import { useState } from 'react'
import {
  CalendarBlank,
  ChartBar,
  Clock,
  FlowerLotus,
  Gift,
  Package,
  ShoppingBag,
  Sparkle,
  TrendUp
} from '@phosphor-icons/react'
import { formatPrice } from '../../utils/api'

function getCategoryIcon(label = '', idx = 0) {
  const lower = label.toLowerCase()
  if (lower.includes('túi')) return <ShoppingBag size={14} weight="duotone" />
  if (lower.includes('quà') || lower.includes('b2b')) return <Gift size={14} weight="duotone" />
  if (lower.includes('lót') || lower.includes('thảm')) return <FlowerLotus size={14} weight="duotone" />
  if (lower.includes('quạt')) return <Sparkle size={14} weight="duotone" />
  return idx % 2 === 0 ? <ShoppingBag size={14} weight="duotone" /> : <Package size={14} weight="duotone" />
}

const CATEGORY_GRADIENTS = [
  'linear-gradient(180deg, #1d461d 0%, #3a753a 100%)',
  'linear-gradient(180deg, #a67e38 0%, #d4b072 100%)',
  'linear-gradient(180deg, #2d5a2d 0%, #5b8d5b 100%)',
  'linear-gradient(180deg, #6e5a3a 0%, #b59868 100%)'
]

export default function RevenueBarChart({ chartData }) {
  const [activeTab, setActiveTab] = useState('monthly')
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const monthly = chartData?.monthlyRevenue || []
  const daily = chartData?.dailyRevenue || []
  const category = chartData?.categoryRevenue || []

  const currentData =
    activeTab === 'monthly'
      ? monthly
      : activeTab === 'daily'
      ? daily
      : category

  const maxRevenue = Math.max(...currentData.map((d) => Number(d.revenue || 0)), 1)
  const totalPeriodRevenue = currentData.reduce((sum, d) => sum + Number(d.revenue || 0), 0)
  const avgRevenue = Math.round(totalPeriodRevenue / (currentData.length || 1))
  const peakItem = [...currentData].sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0))[0]

  const gridSteps = [1, 0.75, 0.5, 0.25]

  return (
    <section className="revenue-chart-card" aria-label="Biểu đồ tăng trưởng doanh thu">
      {/* Header & Period Toggle */}
      <div className="revenue-chart-header">
        <div>
          <div className="revenue-chart-badge">
            <ChartBar size={14} weight="duotone" />
            <span>Báo cáo doanh thu</span>
          </div>
          <h2 className="revenue-chart-title">Tăng Trưởng Doanh Thu Chiếu Nẫu</h2>
          <p className="revenue-chart-sub">
            Biến động doanh số và tỷ trọng đơn hàng theo từng chu kỳ kinh doanh
          </p>
        </div>

        <div className="revenue-tabs" role="tablist" aria-label="Chọn chu kỳ doanh thu">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'monthly'}
            className={`revenue-tab-btn ${activeTab === 'monthly' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('monthly')
              setHoveredIndex(null)
            }}
          >
            <CalendarBlank size={15} weight="duotone" />
            <span>6 Tháng</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'daily'}
            className={`revenue-tab-btn ${activeTab === 'daily' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('daily')
              setHoveredIndex(null)
            }}
          >
            <Clock size={15} weight="duotone" />
            <span>7 Ngày qua</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'category'}
            className={`revenue-tab-btn ${activeTab === 'category' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('category')
              setHoveredIndex(null)
            }}
          >
            <Package size={15} weight="duotone" />
            <span>Danh mục</span>
          </button>
        </div>
      </div>

      {/* Period Metric Highlights */}
      <div className="revenue-metrics-row">
        <div className="revenue-metric-item">
          <span className="metric-label">Tổng doanh thu chu kỳ</span>
          <div className="metric-value-wrap">
            <strong className="metric-value">{formatPrice(totalPeriodRevenue)}</strong>
            <span className="metric-growth-badge">
              <TrendUp size={12} weight="bold" />
              +28.4%
            </span>
          </div>
        </div>

        <div className="revenue-metric-item">
          <span className="metric-label">
            Cao điểm nhất ({peakItem?.label || '—'})
          </span>
          <div className="metric-value-wrap">
            <strong className="metric-value" style={{ color: 'var(--adm-forest)' }}>
              {formatPrice(peakItem?.revenue || 0)}
            </strong>
          </div>
        </div>

        <div className="revenue-metric-item">
          <span className="metric-label">Trung bình mỗi kỳ</span>
          <div className="metric-value-wrap">
            <strong className="metric-value" style={{ color: 'var(--adm-brass-deep)' }}>
              {formatPrice(avgRevenue)}
            </strong>
          </div>
        </div>
      </div>

      {/* Main Bar Canvas */}
      <div className="revenue-canvas-container">
        <div className="chart-y-axis" aria-hidden="true">
          {gridSteps.map((step, idx) => {
            const val = Math.round(maxRevenue * step)
            return (
              <div key={idx} className="chart-grid-line" style={{ bottom: `${step * 100}%` }}>
                <span className="chart-y-label">
                  {val >= 1000000 ? `${(val / 1000000).toFixed(1)}tr` : `${Math.round(val / 1000)}k`}
                </span>
              </div>
            )
          })}
          <div className="chart-grid-line" style={{ bottom: '0%' }}>
            <span className="chart-y-label">0₫</span>
          </div>
        </div>

        <div className="chart-bars-track" key={activeTab}>
          {currentData.map((item, idx) => {
            const rev = Number(item.revenue || 0)
            const heightPercent = Math.max(Math.round((rev / maxRevenue) * 100), 7)
            const isHovered = hoveredIndex === idx
            const isPeak = rev === Number(peakItem?.revenue || 0) && rev > 0

            const barBg =
              activeTab === 'category'
                ? CATEGORY_GRADIENTS[idx % CATEGORY_GRADIENTS.length]
                : isPeak
                ? 'linear-gradient(180deg, #b8914a 0%, #2d5a2d 62%, #1d3e1d 100%)'
                : 'linear-gradient(180deg, #3c753c 0%, #264d26 100%)'

            return (
              <div
                key={`${activeTab}-${idx}`}
                className="chart-col-wrapper"
                tabIndex={0}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(idx)}
                onBlur={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(isHovered ? null : idx)}
              >
                {isHovered && (
                  <div
                    className={`chart-bar-tooltip ${
                      idx >= currentData.length - 2
                        ? 'tooltip--right'
                        : idx === 0
                        ? 'tooltip--left'
                        : ''
                    }`}
                  >
                    <div className="tooltip-title">
                      {activeTab === 'category' && getCategoryIcon(item.label, idx)}
                      <span>{item.label}</span>
                    </div>
                    <div className="tooltip-revenue">{formatPrice(rev)}</div>
                    {item.orders !== undefined && (
                      <div className="tooltip-meta">
                        <Package size={13} weight="duotone" />
                        <span>{item.orders} đơn hàng</span>
                      </div>
                    )}
                    {item.percentage !== undefined && (
                      <div className="tooltip-meta">
                        <ChartBar size={13} weight="duotone" />
                        <span>Chiếm {item.percentage}% tổng doanh số</span>
                      </div>
                    )}
                    {item.growth && (
                      <div
                        className="tooltip-meta"
                        style={{
                          marginTop: '3px',
                          fontWeight: 700,
                          color: item.growth.startsWith('+') ? '#86efac' : '#fca5a5'
                        }}
                      >
                        <TrendUp size={13} weight="bold" />
                        <span>Tăng trưởng {item.growth}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className={`chart-col-tag ${isPeak ? 'peak' : ''}`}>
                  {rev >= 1000000 ? `${(rev / 1000000).toFixed(1)}M` : `${Math.round(rev / 1000)}k`}
                </div>

                <div
                  className={`chart-bar-pill ${isHovered ? 'hovered' : ''}`}
                  style={{
                    height: `${heightPercent}%`,
                    background: barBg,
                    animationDelay: `${idx * 45}ms`
                  }}
                >
                  <div className="chart-bar-shine" />
                </div>

                <div className="chart-x-label" title={item.label}>
                  {activeTab === 'category' && (
                    <span style={{ color: 'var(--adm-forest)', display: 'inline-flex', flexShrink: 0 }}>
                      {getCategoryIcon(item.label, idx)}
                    </span>
                  )}
                  <span className="x-text">{item.label}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer Legend */}
      <div className="revenue-chart-footer">
        <div className="chart-legend-item">
          <span className="legend-dot" style={{ background: '#b8914a' }} />
          <span>Kỳ đạt doanh thu đỉnh</span>
        </div>
        <div className="chart-legend-item">
          <span className="legend-dot" style={{ background: '#2d5a2d' }} />
          <span>Doanh thu chu kỳ chuẩn</span>
        </div>
        <div className="chart-legend-item">
          <span className="legend-dot" style={{ background: '#6e5a3a' }} />
          <span>Phân bổ theo danh mục thủ công</span>
        </div>
      </div>
    </section>
  )
}
