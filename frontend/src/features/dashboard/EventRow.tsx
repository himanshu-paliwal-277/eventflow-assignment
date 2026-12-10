import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../types/event'
import { formatEventWhen } from '../events/eventFormat'
import { eventStatusLabel } from '../events/eventStatus'

type EventRowProps = {
  event: EventItem
}

const EventRow = ({ event }: EventRowProps) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <span>
        <span className="block font-medium text-slate-900">{event.name}</span>
        <span className="mt-1 block text-sm text-slate-500">
          {formatEventWhen(event.date, event.startTime, event.endTime)} · {event.mode} ·{' '}
          {event.venue}
        </span>
        <span className="mt-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
          {eventStatusLabel(event)}
        </span>
      </span>
      <span className="flex shrink-0 gap-2">
        <Link
          to={`/dashboard/events/${event.id}/edit`}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Details
        </Link>
        <Link
          to={`/dashboard/events/${event.id}/builder`}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Page
        </Link>
        <Link
          to={`/dashboard/events/${event.id}/registration`}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Setup
        </Link>
        <Link
          to={`/dashboard/events/${event.id}/manage`}
          className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Manage
        </Link>
      </span>
    </div>
  )
}

export default memo(EventRow)
