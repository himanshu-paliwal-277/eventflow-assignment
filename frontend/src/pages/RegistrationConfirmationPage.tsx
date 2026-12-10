import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchConfirmation } from '../api/registration'
import StatusScreen from '../components/ui/StatusScreen'
import RegistrationTicket from '../features/registration/RegistrationTicket'

const RegistrationConfirmationPage = () => {
  const { slug, code } = useParams()
  const confirmationQuery = useQuery({
    queryKey: ['registration', code],
    queryFn: () => fetchConfirmation(code ?? ''),
    enabled: Boolean(code),
  })

  if (confirmationQuery.isPending) {
    return <StatusScreen title="Loading your registration..." />
  }

  if (confirmationQuery.isError || !confirmationQuery.data) {
    return (
      <StatusScreen title="This registration could not be found.">
        <Link to={slug ? `/event/${slug}` : '/'} className="font-medium text-teal-700">
          Back to the event
        </Link>
      </StatusScreen>
    )
  }

  const confirmation = confirmationQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <main className="mx-auto flex min-h-svh max-w-lg items-center px-6 py-16">
        <section className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-medium text-teal-700">Registration complete</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            {confirmation.attendeeName}
          </h1>
          <p className="mt-3 text-slate-600">
            You are registered for {confirmation.eventName} with a {confirmation.ticketName} ticket.
          </p>
          <p className="mt-6 text-sm text-slate-500">Registration ID</p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-wide text-slate-900">
            {confirmation.code}
          </p>
          <p className="mt-6 text-sm text-slate-600">
            {confirmation.emailSent
              ? 'A confirmation email has been sent. Download the ticket below and keep the registration ID.'
              : 'Email is not configured on this server, so download the ticket and keep this registration ID.'}
          </p>
          <RegistrationTicket confirmation={confirmation} />
          <Link
            to={`/event/${confirmation.eventSlug}`}
            className="mt-8 inline-block text-sm font-medium text-teal-700"
          >
            Back to the event page
          </Link>
        </section>
      </main>
    </div>
  )
}

export default memo(RegistrationConfirmationPage)
