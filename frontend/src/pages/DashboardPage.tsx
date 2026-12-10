import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/ui/EmptyState'
import AppHeader from '../components/layout/AppHeader'
import StatusScreen from '../components/ui/StatusScreen'
import { fetchDashboard } from '../api/dashboard'
import EventRow from '../features/dashboard/EventRow'
import StatCard from '../features/dashboard/StatCard'
import { useAuth } from '../features/auth/useAuth'

const DashboardPage = () => {
  const { organization } = useAuth()
  const dashboardQuery = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
  })

  if (!organization) {
    return null
  }

  if (dashboardQuery.isPending) {
    return <StatusScreen title="Loading your dashboard..." />
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <StatusScreen title="The dashboard could not be loaded.">
        Refresh the page and try again.
      </StatusScreen>
    )
  }

  const dashboard = dashboardQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700">Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              Welcome back, {organization.name}
            </h1>
          </div>
          <Link
            to="/dashboard/events/new"
            className="inline-flex h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
          >
            Create event
          </Link>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard label="Total events" value={dashboard.totalEvents} />
          <StatCard label="Active events" value={dashboard.activeEvents} />
          <StatCard label="Registrations" value={dashboard.totalRegistrations} />
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Upcoming events</h2>
          <div className="mt-4 space-y-3">
            {dashboard.upcomingEvents.length === 0 ? (
              <EmptyState title="No upcoming events">
                Create an event to see it here.
              </EmptyState>
            ) : (
              dashboard.upcomingEvents.map((event) => (
                <EventRow key={event.id} event={event} />
              ))
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Past events</h2>
          <div className="mt-4 space-y-3">
            {dashboard.pastEvents.length === 0 ? (
              <EmptyState title="No past events" />
            ) : (
              dashboard.pastEvents.map((event) => <EventRow key={event.id} event={event} />)
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Recent registrations</h2>
          <div className="mt-4">
            {dashboard.recentRegistrations.length === 0 ? (
              <EmptyState title="No registrations yet">
                Participant sign-ups will show up here.
              </EmptyState>
            ) : (
              <ul className="space-y-3">
                {dashboard.recentRegistrations.map((registration) => (
                  <li
                    key={registration.id}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <p className="font-medium text-slate-900">{registration.name}</p>
                    <p className="text-sm text-slate-500">
                      {registration.email} · {registration.eventName}
                    </p>
                    <p className="text-sm text-slate-400">
                      {new Date(registration.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default memo(DashboardPage)
