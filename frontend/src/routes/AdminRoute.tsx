import { memo } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import StatusScreen from '../components/ui/StatusScreen'
import { useAdmin } from '../features/admin/useAdmin'

const AdminRoute = () => {
  const { admin, isLoading, isError } = useAdmin()

  if (isLoading) {
    return <StatusScreen title="Loading the admin account..." />
  }

  if (isError) {
    return (
      <StatusScreen title="The server is not reachable.">
        Start the backend and refresh this page.
      </StatusScreen>
    )
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }

  return <Outlet />
}

export default memo(AdminRoute)
