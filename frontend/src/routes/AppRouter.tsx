import { memo } from 'react'
import { Route, Routes } from 'react-router-dom'
import DashboardPage from '../pages/DashboardPage'
import EventFormPage from '../pages/EventFormPage'
import HomePage from '../pages/HomePage'
import LandingBuilderPage from '../pages/LandingBuilderPage'
import LandingPreviewPage from '../pages/LandingPreviewPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dashboard/events/new" element={<EventFormPage />} />
        <Route path="/dashboard/events/:eventId/edit" element={<EventFormPage />} />
        <Route path="/dashboard/events/:eventId/builder" element={<LandingBuilderPage />} />
        <Route path="/dashboard/events/:eventId/preview" element={<LandingPreviewPage />} />
      </Route>
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}

export default memo(AppRouter)
