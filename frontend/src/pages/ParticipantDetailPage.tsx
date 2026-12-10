import { useQuery } from '@tanstack/react-query'
import { memo, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchEvent } from '../api/events'
import { fetchParticipant } from '../api/participants'
import type { ParticipantAnswer } from '../types/participant'
import AppHeader from '../components/layout/AppHeader'
import StatusScreen from '../components/ui/StatusScreen'

const displayValue = (answer: ParticipantAnswer): ReactNode => {
  if (Array.isArray(answer.value)) {
    return answer.value.length > 0 ? answer.value.join(', ') : '—'
  }

  if (answer.type === 'file' && answer.value) {
    return (
      <a href={answer.value} target="_blank" rel="noreferrer" className="font-medium text-teal-700">
        View file
      </a>
    )
  }

  return answer.value || '—'
}

const ParticipantDetailPage = () => {
  const { eventId = '', registrationId = '' } = useParams()
  const participantQuery = useQuery({
    queryKey: ['participant', eventId, registrationId],
    queryFn: () => fetchParticipant(eventId, registrationId),
    enabled: Boolean(eventId && registrationId),
  })
  const eventQuery = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => fetchEvent(eventId),
    enabled: Boolean(eventId),
  })

  if (participantQuery.isPending) {
    return <StatusScreen title="Loading the participant..." />
  }

  if (participantQuery.isError || !participantQuery.data) {
    return (
      <StatusScreen title="This participant could not be found.">
        <Link to={`/dashboard/events/${eventId}/manage`} className="font-medium text-teal-700">
          Back to participants
        </Link>
      </StatusScreen>
    )
  }

  const participant = participantQuery.data

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link
          to={`/dashboard/events/${eventId}/manage`}
          className="text-sm font-medium text-teal-700"
        >
          Back to participants
        </Link>
        <p className="mt-3 text-sm font-medium text-teal-700">{participant.code}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{participant.name}</h1>
        <p className="mt-2 text-sm text-slate-500">
          {participant.ticketName} ·{' '}
          {new Date(participant.createdAt).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </p>
        {eventQuery.data ? (
          <Link
            to={`/event/${eventQuery.data.slug}/confirmation/${participant.code}`}
            className="mt-4 inline-block text-sm font-medium text-teal-700"
          >
            Open ticket
          </Link>
        ) : null}
        <section className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {participant.answers.map((answer, index) => (
            <div key={`${answer.label}-${index}`}>
              <p className="text-sm text-slate-500">{answer.label}</p>
              <p className="mt-1 text-slate-900">{displayValue(answer)}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default memo(ParticipantDetailPage)
