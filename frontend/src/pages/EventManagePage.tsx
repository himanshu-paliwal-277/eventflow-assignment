import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { memo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiRequestError } from '../api/client'
import {
  cancelEvent,
  closeRegistrations,
  deleteEvent,
  downloadParticipants,
  fetchParticipants,
  reopenRegistrations,
  unpublishEvent,
} from '../api/participants'
import { fetchEvent } from '../api/events'
import { publishEvent } from '../api/registration'
import AppHeader from '../components/layout/AppHeader'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import SelectField from '../components/ui/SelectField'
import StatusScreen from '../components/ui/StatusScreen'
import TextField from '../components/ui/TextField'
import StatCard from '../features/dashboard/StatCard'
import { eventStatusLabel } from '../features/events/eventStatus'
import RegistrationChart from '../features/events/RegistrationChart'
import type { ParticipantFilters } from '../types/participant'

const filtersFromParams = (params: URLSearchParams): ParticipantFilters => ({
  search: params.get('search') ?? '',
  ticketCategoryId: params.get('ticket') ?? '',
  from: params.get('from') ?? '',
  to: params.get('to') ?? '',
})

const formatWhen = (value: string) =>
  new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

const EventManagePage = () => {
  const { eventId = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const appliedFilters = filtersFromParams(searchParams)
  const [draftFilters, setDraftFilters] = useState(appliedFilters)
  const [error, setError] = useState('')

  const eventQuery = useQuery({
    queryKey: ['events', eventId],
    queryFn: () => fetchEvent(eventId),
    enabled: Boolean(eventId),
  })
  const participantsQuery = useQuery({
    queryKey: ['participants', eventId, appliedFilters],
    queryFn: () => fetchParticipants(eventId, appliedFilters),
    enabled: Boolean(eventId),
  })

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['events', eventId] }),
      queryClient.invalidateQueries({ queryKey: ['participants', eventId] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }

  const action = useMutation({
    mutationFn: async (kind: 'publish' | 'unpublish' | 'close' | 'reopen' | 'cancel' | 'delete') => {
      if (kind === 'publish') return publishEvent(eventId)
      if (kind === 'unpublish') return unpublishEvent(eventId)
      if (kind === 'close') return closeRegistrations(eventId)
      if (kind === 'reopen') return reopenRegistrations(eventId)
      if (kind === 'cancel') return cancelEvent(eventId)
      await deleteEvent(eventId)
      return null
    },
    onSuccess: async (result, kind) => {
      setError('')
      if (kind === 'delete') {
        await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        navigate('/dashboard')
        return
      }

      if (result) {
        queryClient.setQueryData(['events', eventId], result)
      }

      await refresh()
    },
    onError: (actionError) => {
      setError(actionError instanceof ApiRequestError ? actionError.message : 'That action failed.')
    },
  })

  const exportFile = useMutation({
    mutationFn: () => downloadParticipants(eventId, eventQuery.data?.slug ?? 'participants', appliedFilters),
    onError: (exportError) => {
      setError(exportError instanceof ApiRequestError ? exportError.message : 'The export failed.')
    },
  })

  if (eventQuery.isPending || participantsQuery.isPending) {
    return <StatusScreen title="Loading participants..." />
  }

  if (eventQuery.isError || !eventQuery.data || participantsQuery.isError || !participantsQuery.data) {
    return (
      <StatusScreen title="This event could not be found.">
        <Link to="/dashboard" className="font-medium text-teal-700">
          Back to the dashboard
        </Link>
      </StatusScreen>
    )
  }

  const event = eventQuery.data
  const { stats, participants } = participantsQuery.data
  const applyFilters = (submitEvent: FormEvent) => {
    submitEvent.preventDefault()
    const next = new URLSearchParams()

    if (draftFilters.search) next.set('search', draftFilters.search)
    if (draftFilters.ticketCategoryId) next.set('ticket', draftFilters.ticketCategoryId)
    if (draftFilters.from) next.set('from', draftFilters.from)
    if (draftFilters.to) next.set('to', draftFilters.to)

    setSearchParams(next)
  }

  return (
    <div className="min-h-svh bg-slate-50">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link to="/dashboard" className="text-sm font-medium text-teal-700">
          Back to dashboard
        </Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-teal-700">{eventStatusLabel(event)}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{event.name}</h1>
          </div>
          <div className="flex flex-wrap gap-3 text-sm font-medium text-teal-700">
            <Link to={`/dashboard/events/${event.id}/edit`}>Edit details</Link>
            <Link to={`/dashboard/events/${event.id}/builder`}>Landing page</Link>
            <Link to={`/dashboard/events/${event.id}/registration`}>Form and tickets</Link>
            {event.status === 'published' && !event.takenDown && (
              <a href={`/event/${event.slug}`}>Public page</a>
            )}
          </div>
        </div>

        {event.takenDown && (
          <div className="mt-4">
            <Alert>This event was taken down by the platform. Visitors cannot open the public page.</Alert>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {event.status === 'draft' && !event.takenDown && (
            <Button type="button" isLoading={action.isPending} onClick={() => action.mutate('publish')}>
              Publish
            </Button>
          )}
          {event.status === 'published' && (
            <Button
              type="button"
              variant="secondary"
              isLoading={action.isPending}
              onClick={() => action.mutate('unpublish')}
            >
              Unpublish
            </Button>
          )}
          {event.status !== 'cancelled' &&
            (event.registrationsClosed ? (
              <Button
                type="button"
                variant="secondary"
                isLoading={action.isPending}
                onClick={() => action.mutate('reopen')}
              >
                Reopen registrations
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                isLoading={action.isPending}
                onClick={() => action.mutate('close')}
              >
                Close registrations
              </Button>
            ))}
          {event.status !== 'cancelled' && (
            <Button
              type="button"
              variant="secondary"
              isLoading={action.isPending}
              onClick={() => {
                if (window.confirm('Cancel this event? The public page will say it has been cancelled.')) {
                  action.mutate('cancel')
                }
              }}
            >
              Cancel event
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            isLoading={action.isPending}
            onClick={() => {
              if (window.confirm('Delete this event and its registrations? This cannot be undone.')) {
                action.mutate('delete')
              }
            }}
          >
            Delete
          </Button>
        </div>

        {error && (
          <div className="mt-4">
            <Alert>{error}</Alert>
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <StatCard label="Registrations" value={stats.totalRegistrations} />
          <StatCard label="Seats remaining" value={stats.seatsRemaining} />
        </section>

        <RegistrationChart days={stats.registrationsByDay ?? []} />

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">By ticket</h2>
          {stats.tickets.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No ticket categories yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {stats.tickets.map((ticket) => (
                <li key={ticket.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium text-slate-900">{ticket.name}</span>
                  <span className="text-slate-500">
                    {ticket.sold} registered · {ticket.remaining} of {ticket.quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4" onSubmit={applyFilters}>
          <TextField
            label="Search"
            placeholder="Name, email, or phone"
            value={draftFilters.search}
            onChange={(change) => setDraftFilters((current) => ({ ...current, search: change.target.value }))}
          />
          <SelectField
            label="Ticket"
            value={draftFilters.ticketCategoryId}
            options={[
              { value: '', label: 'All tickets' },
              ...event.tickets.map((ticket) => ({ value: ticket.id, label: ticket.name })),
            ]}
            onChange={(change) =>
              setDraftFilters((current) => ({ ...current, ticketCategoryId: change.target.value }))
            }
          />
          <TextField
            label="From"
            type="date"
            value={draftFilters.from}
            onChange={(change) => setDraftFilters((current) => ({ ...current, from: change.target.value }))}
          />
          <TextField
            label="To"
            type="date"
            value={draftFilters.to}
            onChange={(change) => setDraftFilters((current) => ({ ...current, to: change.target.value }))}
          />
          <div className="flex flex-wrap gap-3 md:col-span-4">
            <Button type="submit">Apply</Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const empty = { search: '', ticketCategoryId: '', from: '', to: '' }
                setDraftFilters(empty)
                setSearchParams(new URLSearchParams())
              }}
            >
              Clear
            </Button>
            <Button
              type="button"
              variant="secondary"
              isLoading={exportFile.isPending}
              onClick={() => exportFile.mutate()}
            >
              Export CSV
            </Button>
          </div>
        </form>

        <section className="mt-6 space-y-3">
          {participants.length === 0 ? (
            <EmptyState title="No participants match">
              Try a different name, ticket, or date.
            </EmptyState>
          ) : (
            participants.map((participant) => (
              <Link
                key={participant.id}
                to={`/dashboard/events/${event.id}/participants/${participant.id}`}
                className="block rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-teal-700"
              >
                <span className="block font-medium text-slate-900">{participant.name}</span>
                <span className="mt-1 block text-sm text-slate-500">
                  {participant.email}
                  {participant.phone ? ` · ${participant.phone}` : ''} · {participant.ticketName}
                </span>
                <span className="mt-1 block text-sm text-slate-400">{formatWhen(participant.createdAt)}</span>
              </Link>
            ))
          )}
        </section>
      </main>
    </div>
  )
}

export default memo(EventManagePage)
