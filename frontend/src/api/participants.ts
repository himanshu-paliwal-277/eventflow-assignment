import type { EventDetails } from '../types/event'
import type { ParticipantDetails, ParticipantFilters, ParticipantList } from '../types/participant'
import { api, readApiError } from './client'

const queryString = (filters: ParticipantFilters) => {
  const params = new URLSearchParams()

  if (filters.search) {
    params.set('search', filters.search)
  }

  if (filters.ticketCategoryId) {
    params.set('ticketCategoryId', filters.ticketCategoryId)
  }

  if (filters.from) {
    params.set('from', filters.from)
  }

  if (filters.to) {
    params.set('to', filters.to)
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

export const fetchParticipants = async (eventId: string, filters: ParticipantFilters) => {
  const response = await api(`/events/${eventId}/participants${queryString(filters)}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: ParticipantList }
  return body.data
}

export const fetchParticipant = async (eventId: string, registrationId: string) => {
  const response = await api(`/events/${eventId}/participants/${registrationId}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: ParticipantDetails }
  return body.data
}

export const downloadParticipants = async (
  eventId: string,
  slug: string,
  filters: ParticipantFilters,
) => {
  const response = await api(`/events/${eventId}/participants/export${queryString(filters)}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${slug}-participants.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const postAction = async (path: string) => {
  const response = await api(path, { method: 'POST' })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: EventDetails }
  return body.data
}

export const unpublishEvent = (eventId: string) => postAction(`/events/${eventId}/unpublish`)
export const cancelEvent = (eventId: string) => postAction(`/events/${eventId}/cancel`)
export const closeRegistrations = (eventId: string) =>
  postAction(`/events/${eventId}/close-registrations`)
export const reopenRegistrations = (eventId: string) =>
  postAction(`/events/${eventId}/reopen-registrations`)

export const deleteEvent = async (eventId: string) => {
  const response = await api(`/events/${eventId}`, { method: 'DELETE' })

  if (!response.ok) {
    throw await readApiError(response)
  }
}
