import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="adm-auth-gate">
        <img src="/logo.png" alt="Chiếu Nẫu" className="adm-login-logo" />
        <div className="adm-spinner" />
        <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
          Đang xác thực phiên quản trị...
        </span>
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  return children
}
