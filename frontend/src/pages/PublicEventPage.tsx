import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPublicEvent } from '../api/registration'
import StatusScreen from '../components/ui/StatusScreen'
import LandingView from '../features/landing/LandingView'
import PublicRegistrationForm from '../features/registration/PublicRegistrationForm'

const PublicEventPage = () => {
  const { slug } = useParams()
  const eventQuery = useQuery({
    queryKey: ['public-event', slug],
    queryFn: () => fetchPublicEvent(slug ?? ''),
    enabled: Boolean(slug),
  })

  if (eventQuery.isPending) {
    return <StatusScreen title="Loading the event..." />
  }

  if (eventQuery.isError || !eventQuery.data) {
    return (
      <StatusScreen title="This event is not available.">
        <Link to="/" className="font-medium text-teal-700">
          Back home
        </Link>
      </StatusScreen>
    )
  }

  const event = eventQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-6">
          <Link to="/" className="text-lg font-semibold tracking-tight text-slate-900">
            EventFlow
          </Link>
        </div>
      </header>
      {event.status === 'cancelled' && (
        <p className="bg-amber-50 px-6 py-3 text-center text-sm font-medium text-amber-900">
          This event has been cancelled.
        </p>
      )}
      <LandingView event={event} page={event.landingPage} />
      <PublicRegistrationForm key={event.id} event={event} />
    </div>
  )
}

export default memo(PublicEventPage)
