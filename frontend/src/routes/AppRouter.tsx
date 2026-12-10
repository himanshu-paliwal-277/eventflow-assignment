import { memo } from 'react'
import { Route, Routes } from 'react-router-dom'
import AdminDashboardPage from '../pages/AdminDashboardPage'
import AdminLoginPage from '../pages/AdminLoginPage'
import DashboardPage from '../pages/DashboardPage'
import EventFormPage from '../pages/EventFormPage'
import EventManagePage from '../pages/EventManagePage'
import ParticipantDetailPage from '../pages/ParticipantDetailPage'
import HomePage from '../pages/HomePage'
import LandingBuilderPage from '../pages/LandingBuilderPage'
import LandingPreviewPage from '../pages/LandingPreviewPage'
import LoginPage from '../pages/LoginPage'
import PublicEventPage from '../pages/PublicEventPage'
import RegisterPage from '../pages/RegisterPage'
import RegistrationConfirmationPage from '../pages/RegistrationConfirmationPage'
import RegistrationSetupPage from '../pages/RegistrationSetupPage'
import AdminRoute from './AdminRoute'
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
        <Route path="/dashboard/events/:eventId/registration" element={<RegistrationSetupPage />} />
        <Route path="/dashboard/events/:eventId/manage" element={<EventManagePage />} />
        <Route
          path="/dashboard/events/:eventId/participants/:registrationId"
          element={<ParticipantDetailPage />}
        />
      </Route>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Route>
      <Route path="/event/:slug/confirmation/:code" element={<RegistrationConfirmationPage />} />
      <Route path="/event/:slug" element={<PublicEventPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  )
}

export default memo(AppRouter)
