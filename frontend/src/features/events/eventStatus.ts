import type { EventItem } from '../../types/event'

export const eventStatusLabel = (event: Pick<EventItem, 'status' | 'registrationsClosed'>) => {
  if (event.status === 'cancelled') {
    return 'Cancelled'
  }

  if (event.status === 'published' && event.registrationsClosed) {
    return 'Published · registrations closed'
  }

  if (event.status === 'published') {
    return 'Published'
  }

  return 'Draft'
}
