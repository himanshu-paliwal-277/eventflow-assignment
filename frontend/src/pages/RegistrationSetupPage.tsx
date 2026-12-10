import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEvent } from '../api/events'
import AppHeader from '../components/layout/AppHeader'
import StatusScreen from '../components/ui/StatusScreen'
import RegistrationSetup from '../features/registration/RegistrationSetup'

const RegistrationSetupPage = () => {
  const { eventId } = useParams()
  const eventQuery = useQuery({
    queryKey: ['events', eventId],
    queryFn: () => fetchEvent(eventId ?? ''),
    enabled: Boolean(eventId),
  })

  if (eventQuery.isPending) {
    return <StatusScreen title="Loading registration setup..." />
  }

  if (eventQuery.isError || !eventQuery.data) {
    return (
      <StatusScreen title="This event could not be found.">
        <Link to="/dashboard" className="font-medium text-teal-700">
          Back to the dashboard
        </Link>
      </StatusScreen>
    )
  }

  const event = eventQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link to="/dashboard" className="text-sm font-medium text-teal-700">
          Back to dashboard
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Registration</h1>
            <p className="mt-2 text-sm text-slate-600">{event.name}</p>
          </div>
          <Link
            to={`/dashboard/events/${event.id}/builder`}
            className="text-sm font-medium text-teal-700"
          >
            Edit landing page
          </Link>
        </div>
        <div className="mt-8">
          <RegistrationSetup key={event.id} event={event} />
        </div>
      </main>
    </div>
  )
}

export default memo(RegistrationSetupPage)
