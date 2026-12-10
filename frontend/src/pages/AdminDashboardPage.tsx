import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { memo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../api/client'
import {
  fetchAdminOverview,
  setEventTakenDown,
  setOrganizationActive,
} from '../api/admin'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import StatusScreen from '../components/ui/StatusScreen'
import StatCard from '../features/dashboard/StatCard'
import { useAdmin } from '../features/admin/useAdmin'

const AdminDashboardPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { admin, logout } = useAdmin()
  const [error, setError] = useState('')
  const overviewQuery = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: fetchAdminOverview,
  })

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })

  const organizationAction = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => setOrganizationActive(id, active),
    onSuccess: async () => {
      setError('')
      await refresh()
    },
    onError: (actionError) => {
      setError(actionError instanceof ApiRequestError ? actionError.message : 'That change could not be saved.')
    },
  })

  const eventAction = useMutation({
    mutationFn: ({ id, takenDown }: { id: string; takenDown: boolean }) => setEventTakenDown(id, takenDown),
    onSuccess: async () => {
      setError('')
      await refresh()
    },
    onError: (actionError) => {
      setError(actionError instanceof ApiRequestError ? actionError.message : 'That change could not be saved.')
    },
  })

  if (overviewQuery.isPending) {
    return <StatusScreen title="Loading the platform..." />
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return <StatusScreen title="The platform overview could not be loaded." />
  }

  const overview = overviewQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-sm font-medium text-teal-700">Platform admin</p>
            <p className="text-sm text-slate-500">{admin?.email}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            isLoading={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSuccess: () => navigate('/admin/login') })}
          >
            Log out
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Platform overview</h1>
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Organizations" value={overview.organizationCount} />
          <StatCard label="Events" value={overview.eventCount} />
          <StatCard label="Registrations" value={overview.registrationCount} />
        </section>
        {error && (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        )}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Organizations</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {overview.organizations.map((organization) => (
              <li key={organization.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-slate-900">{organization.name}</p>
                  <p className="text-sm text-slate-500">
                    {organization.email} · {organization.eventCount} events ·{' '}
                    {organization.active ? 'Active' : 'Deactivated'}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  isLoading={organizationAction.isPending}
                  onClick={() =>
                    organizationAction.mutate({ id: organization.id, active: !organization.active })
                  }
                >
                  {organization.active ? 'Deactivate' : 'Activate'}
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Events</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {overview.events.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium text-slate-900">{event.name}</p>
                  <p className="text-sm text-slate-500">
                    {event.organizationName} · {event.status}
                    {event.takenDown ? ' · taken down' : ''} · {event.registrationCount} registrations
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  isLoading={eventAction.isPending}
                  onClick={() => eventAction.mutate({ id: event.id, takenDown: !event.takenDown })}
                >
                  {event.takenDown ? 'Restore' : 'Take down'}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}

export default memo(AdminDashboardPage)
