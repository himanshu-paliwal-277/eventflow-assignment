import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEvent } from '../api/events'
import StatusScreen from '../components/ui/StatusScreen'
import LandingView from '../features/landing/LandingView'

const LandingPreviewPage = () => {
  const { eventId } = useParams()
  const eventQuery = useQuery({
    queryKey: ['events', eventId],
    queryFn: () => fetchEvent(eventId ?? ''),
    enabled: Boolean(eventId),
  })

  if (eventQuery.isPending) {
    return <StatusScreen title="Loading the preview..." />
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
    <div className="min-h-svh bg-white">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-6 py-3 text-white">
        <p className="text-sm">Preview. This page is not public yet.</p>
        <Link
          to={`/dashboard/events/${event.id}/builder`}
          className="text-sm font-medium text-teal-200"
        >
          Back to builder
        </Link>
      </div>
      <LandingView event={event} page={event.landingPage} />
    </div>
  )
}

export default memo(LandingPreviewPage)
