import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../types/event'
import { formatEventWhen } from '../events/eventFormat'

type EventRowProps = {
  event: EventItem
}

const EventRow = ({ event }: EventRowProps) => {
  return (
    <Link
      to={`/dashboard/events/${event.id}/edit`}
      className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3 hover:border-teal-700"
    >
      <span>
        <span className="block font-medium text-slate-900">{event.name}</span>
        <span className="mt-1 block text-sm text-slate-500">
          {formatEventWhen(event.date, event.startTime, event.endTime)} · {event.mode} ·{' '}
          {event.venue}
        </span>
      </span>
      <span className="shrink-0 text-sm font-medium text-teal-700">Edit</span>
    </Link>
  )
}

export default memo(EventRow)
