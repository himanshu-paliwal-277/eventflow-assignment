import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEvent } from '../api/events'
import AppHeader from '../components/layout/AppHeader'
import StatusScreen from '../components/ui/StatusScreen'
import EventForm from '../features/events/EventForm'

const EventFormPage = () => {
  const { eventId } = useParams()
  const isEdit = Boolean(eventId)
  const eventQuery = useQuery({
    queryKey: ['events', eventId],
    queryFn: () => fetchEvent(eventId ?? ''),
    enabled: isEdit,
  })

  if (isEdit && eventQuery.isPending) {
    return <StatusScreen title="Loading the event..." />
  }

  if (isEdit && (eventQuery.isError || !eventQuery.data)) {
    return (
      <StatusScreen title="This event could not be found.">
        <Link to="/dashboard" className="font-medium text-teal-700">
          Back to the dashboard
        </Link>
      </StatusScreen>
    )
  }

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link to="/dashboard" className="text-sm font-medium text-teal-700">
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          {isEdit ? 'Edit event' : 'Create event'}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add the basic details, banner, and logo.
        </p>
        {isEdit && (
          <Link
            to={`/dashboard/events/${eventId}/builder`}
            className="mt-3 inline-block text-sm font-medium text-teal-700"
          >
            Build the landing page
          </Link>
        )}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <EventForm key={eventQuery.data?.id ?? 'new'} event={eventQuery.data} />
        </div>
      </main>
    </div>
  )
}

export default memo(EventFormPage)
