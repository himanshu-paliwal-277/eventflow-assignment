import { memo } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import StatusScreen from '../components/ui/StatusScreen'
import { useAuth } from '../features/auth/useAuth'

const ProtectedRoute = () => {
  const { organization, isLoading, isError } = useAuth()

  if (isLoading) {
    return <StatusScreen title="Loading your account..." />
  }

  if (isError) {
    return (
      <StatusScreen title="The server is not reachable.">
        Start the backend and refresh this page.
      </StatusScreen>
    )
  }

  if (!organization) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default memo(ProtectedRoute)
