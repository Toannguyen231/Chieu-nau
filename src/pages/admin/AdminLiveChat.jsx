import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowsClockwise,
  ChatCircleText,
  Lightning,
  MagnifyingGlass,
  PaperPlaneTilt,
  Phone,
  X
} from '@phosphor-icons/react'
import { useAuth } from '../../contexts/AuthContext'
import { getApiUrl } from '../../utils/api'

const QUICK_REPLIES = [
  'Dạ Chiếu Nẫu xin chào Quý khách! Em có thể hỗ trợ tư vấn mẫu nào cho mình ạ?',
  'Dạ sản phẩm này đang sẵn hàng tại kho HTX An Cư, giao toàn quốc trong 2–3 ngày ạ.',
  'Dạ Chiếu Nẫu miễn phí giao hàng tiêu chuẩn toàn quốc cho tất cả đơn hàng ạ.',
  'Dạ bộ quà doanh nghiệp bên em có hỗ trợ khắc/in logo và đóng hộp mộc theo yêu cầu ạ.',
  'Dạ sản phẩm cói Phú Tân được bảo quản chống mốc bằng cảm biến IoT, hoàn toàn không hóa chất ạ.',
  'Dạ mỗi sản phẩm đều kèm thẻ QR xác thực nguồn gốc và hướng dẫn bảo quản nơi thoáng mát ạ.'
]

export default function AdminLiveChat() {
  const { token } = useAuth()
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [mobileView, setMobileView] = useState('list')
  const [toast, setToast] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const showToast = (text, type = 'error') => {
    setToast({ text, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchSessions = async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await fetch(getApiUrl('/api/admin/livechat'), {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        const list = data.sessions || []
        setSessions(list)
        if (!activeSessionId && list.length > 0) {
          setActiveSessionId(list[0].sessionId)
        }
      }
    } catch (err) {
      console.error('Error fetching chat sessions:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchSessions()
    const interval = setInterval(() => fetchSessions(true), 3000)
    return () => clearInterval(interval)
  }, [token])

  const activeSession = sessions.find((s) => s.sessionId === activeSessionId)

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeSession?.messages?.length, activeSessionId])

  // Mark session as read when opened
  useEffect(() => {
    if (activeSessionId && activeSession?.unread > 0) {
      fetch(getApiUrl(`/api/admin/livechat/${activeSessionId}/read`), {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(() => {
          setSessions((prev) =>
            prev.map((s) => (s.sessionId === activeSessionId ? { ...s, unread: 0 } : s))
          )
        })
        .catch(console.error)
    }
  }, [activeSessionId, activeSession?.unread, token])

  const handleSendReply = async (e) => {
    e?.preventDefault()
    if (!replyText.trim() || sending || !activeSessionId) return

    setSending(true)
    try {
      const res = await fetch(getApiUrl(`/api/admin/livechat/${activeSessionId}/reply`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ text: replyText.trim() })
      })

      if (res.ok) {
        const data = await res.json()
        setSessions((prev) =>
          prev.map((s) => (s.sessionId === activeSessionId ? data.session : s))
        )
        setReplyText('')
        inputRef.current?.focus()
      } else {
        showToast('Không thể gửi tin nhắn, vui lòng thử lại.')
      }
    } catch {
      showToast('Mất kết nối máy chủ, vui lòng kiểm tra mạng.')
    } finally {
      setSending(false)
    }
  }

  const handleSelectSession = (id) => {
    setActiveSessionId(id)
    setMobileView('chat')
  }

  const handleInsertQuickReply = (text) => {
    setReplyText(text)
    inputRef.current?.focus()
  }

  const totalUnread = useMemo(
    () => sessions.reduce((acc, s) => acc + Number(s.unread || 0), 0),
    [sessions]
  )

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sessions.filter((s) => {
      if (onlyUnread && !(s.unread > 0)) return false
      if (!q) return true
      return (
        (s.customerName || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
      )
    })
  }, [sessions, searchQuery, onlyUnread])

  const formatTime = (value) => {
    const d = new Date(value || Date.now())
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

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
          <span className="adm-page-kicker">Hỗ trợ khách hàng</span>
          <h1 className="adm-page-title">Live Chat Trực Tuyến</h1>
          <p className="adm-page-sub">
            Tư vấn tức thì cho khách hàng đang xem sản phẩm trên website & PWA Chiếu Nẫu
          </p>
        </div>
        <div className="adm-page-actions">
          <span className="adm-status adm-status--active">
            <span className="adm-status-dot" />
            Trực tuyến
          </span>
          {totalUnread > 0 && (
            <span className="adm-status adm-status--pending adm-tabular">
              <span className="adm-status-dot" />
              {totalUnread} tin chưa đọc
            </span>
          )}
        </div>
      </div>

      {/* 2-Column Messaging Workspace */}
      <div
        className={`adm-chat-shell ${
          mobileView === 'chat' ? 'show-mobile-chat' : 'show-mobile-list'
        }`}
      >
        {/* Left Column: Conversation List */}
        <aside className="adm-chat-sidebar" aria-label="Danh sách hội thoại">
          <div className="adm-chat-sidebar-head">
            <div className="adm-chat-sidebar-top">
              <h3>Hội thoại ({filteredSessions.length})</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className={`adm-pill ${onlyUnread ? 'active' : ''}`}
                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.73rem' }}
                  onClick={() => setOnlyUnread((u) => !u)}
                >
                  Chưa đọc
                </button>
                <button
                  type="button"
                  className="adm-btn-icon"
                  style={{ width: 30, height: 30 }}
                  onClick={() => fetchSessions(true)}
                  title="Làm mới hội thoại"
                  aria-label="Làm mới hội thoại"
                >
                  <ArrowsClockwise size={14} weight="bold" className={refreshing ? 'adm-spin' : ''} />
                </button>
              </div>
            </div>

            <div className="adm-search-box" style={{ maxWidth: 'none', minWidth: 0 }}>
              <span className="adm-search-icon">
                <MagnifyingGlass size={15} weight="bold" />
              </span>
              <input
                type="text"
                placeholder="Tìm tên khách hoặc SĐT..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="adm-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa tìm kiếm"
                >
                  <X size={13} weight="bold" />
                </button>
              )}
            </div>
          </div>

          <div className="adm-chat-list">
            {loading && sessions.length === 0 ? (
              <div className="adm-loading-state">
                <div className="adm-spinner" />
                <span>Đang tải hội thoại...</span>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="adm-empty-state" style={{ padding: '2.25rem 1rem' }}>
                <span className="adm-empty-icon">
                  <ChatCircleText size={22} weight="duotone" />
                </span>
                <h3>Chưa có cuộc trò chuyện</h3>
                <p>Tin nhắn khách gửi từ cửa hàng sẽ xuất hiện tự động tại đây.</p>
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isSelected = session.sessionId === activeSessionId
                const isUnread = Number(session.unread || 0) > 0
                const lastMsg = session.messages?.[session.messages.length - 1]
                const initial = (session.customerName || 'K').charAt(0).toUpperCase()

                return (
                  <div
                    key={session.sessionId}
                    role="button"
                    tabIndex={0}
                    className={`adm-chat-item ${isSelected ? 'is-active' : ''} ${isUnread ? 'is-unread' : ''}`}
                    onClick={() => handleSelectSession(session.sessionId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleSelectSession(session.sessionId)
                      }
                    }}
                  >
                    <div className="adm-chat-avatar-wrap">
                      <span className="adm-avatar adm-avatar--staff">{initial}</span>
                      {isUnread && <span className="adm-chat-unread-dot" />}
                    </div>

                    <div className="adm-chat-item-body">
                      <div className="adm-chat-item-top">
                        <span className="adm-chat-name">{session.customerName || 'Khách hàng'}</span>
                        <span className="adm-chat-time">
                          {formatTime(session.updatedAt || session.createdAt)}
                        </span>
                      </div>
                      {session.phone && (
                        <div className="adm-chat-phone adm-tabular">
                          <Phone size={12} weight="duotone" />
                          <span>{session.phone}</span>
                        </div>
                      )}
                      <div className="adm-chat-preview">
                        {lastMsg ? (
                          <>
                            {lastMsg.sender === 'staff' && <strong>Bạn: </strong>}
                            {lastMsg.text}
                          </>
                        ) : (
                          'Bắt đầu cuộc trò chuyện'
                        )}
                      </div>
                    </div>

                    {isUnread && <span className="adm-chat-badge adm-tabular">{session.unread}</span>}
                  </div>
                )
              })
            )}
          </div>
        </aside>

        {/* Right Column: Active Chat Thread */}
        <section className="adm-chat-main" aria-label="Nội dung hội thoại">
          {activeSession ? (
            <>
              <div className="adm-chat-head">
                <div className="adm-chat-head-left">
                  <button
                    type="button"
                    className="adm-btn-icon adm-chat-back"
                    onClick={() => setMobileView('list')}
                    aria-label="Quay lại danh sách hội thoại"
                  >
                    <ArrowLeft size={16} weight="bold" />
                  </button>

                  <span className="adm-avatar adm-avatar--staff">
                    {(activeSession.customerName || 'K').charAt(0).toUpperCase()}
                  </span>

                  <div style={{ minWidth: 0 }}>
                    <h4>{activeSession.customerName || 'Khách hàng'}</h4>
                    <div className="adm-chat-head-meta">
                      {activeSession.phone ? (
                        <a
                          href={`tel:${activeSession.phone}`}
                          className="adm-link adm-tabular"
                          style={{ fontSize: '0.77rem' }}
                        >
                          <Phone size={13} weight="duotone" />
                          <span>{activeSession.phone}</span>
                        </a>
                      ) : (
                        <span>Chưa để lại số điện thoại</span>
                      )}
                      <span style={{ color: '#166534', fontWeight: 600 }}>• Đang truy cập cửa hàng</span>
                    </div>
                  </div>
                </div>

                <span className="adm-cat-chip adm-tabular">
                  #{activeSession.sessionId.slice(0, 12)}
                </span>
              </div>

              {/* Message Stream */}
              <div className="adm-chat-stream">
                {(activeSession.messages || []).map((msg, idx) => {
                  const isStaff = msg.sender === 'staff'
                  return (
                    <div
                      key={msg.id || idx}
                      className={`adm-msg-row ${isStaff ? 'adm-msg-row--staff' : 'adm-msg-row--customer'}`}
                    >
                      <div className="adm-msg-bubble">
                        <div className="adm-msg-meta">
                          <span>{isStaff ? 'Tư vấn viên Chiếu Nẫu' : activeSession.customerName}</span>
                          <span className="adm-tabular">{formatTime(msg.createdAt)}</span>
                        </div>
                        <div className="adm-msg-text">{msg.text}</div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies Bar */}
              <div className="adm-chat-quickbar">
                <span className="adm-quick-label">
                  <Lightning size={14} weight="fill" />
                  Trả lời nhanh:
                </span>
                {QUICK_REPLIES.map((qr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="adm-quick-chip"
                    onClick={() => handleInsertQuickReply(qr)}
                    title={qr}
                  >
                    {qr}
                  </button>
                ))}
              </div>

              {/* Compose Bar */}
              <form className="adm-chat-compose" onSubmit={handleSendReply}>
                <input
                  ref={inputRef}
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Nhắn phản hồi đến ${activeSession.customerName || 'khách hàng'}...`}
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="adm-btn adm-btn--primary"
                  disabled={sending || !replyText.trim()}
                >
                  <PaperPlaneTilt size={16} weight="fill" />
                  <span>{sending ? 'Đang gửi...' : 'Gửi'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="adm-empty-state" style={{ flex: 1 }}>
              <span className="adm-empty-icon">
                <ChatCircleText size={26} weight="duotone" />
              </span>
              <h3>Chọn một cuộc trò chuyện</h3>
              <p>
                Chọn khách hàng ở cột bên trái để xem lịch sử tin nhắn và gửi phản hồi nhanh.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
