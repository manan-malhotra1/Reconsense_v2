import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  if (!user || user.role !== 'Admin') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
