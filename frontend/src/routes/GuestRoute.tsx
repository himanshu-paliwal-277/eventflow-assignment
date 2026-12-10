import { memo } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import StatusScreen from '../components/ui/StatusScreen'
import { useAuth } from '../features/auth/useAuth'

const GuestRoute = () => {
  const { organization, isLoading } = useAuth()

  if (isLoading) {
    return <StatusScreen title="Loading your account..." />
  }

  if (organization) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default memo(GuestRoute)
