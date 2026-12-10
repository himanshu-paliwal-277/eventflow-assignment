import type { EventDetails, EventFormValues, EventItem } from '../types/event'
import { api, readApiError } from './client'

type EventResponse = {
  data: EventItem
}

type EventDetailsResponse = {
  data: EventDetails
}

export type EventPayload = EventFormValues & {
  banner: File | null
  logo: File | null
}

const toFormData = (input: EventPayload) => {
  const formData = new FormData()
  formData.set('name', input.name)
  formData.set('description', input.description)
  formData.set('category', input.category)
  formData.set('date', input.date)
  formData.set('startTime', input.startTime)
  formData.set('endTime', input.endTime)
  formData.set('mode', input.mode)
  formData.set('venue', input.venue)
  formData.set('organizerName', input.organizerName)
  formData.set('contactEmail', input.contactEmail)
  formData.set('contactPhone', input.contactPhone)

  if (input.banner) {
    formData.set('banner', input.banner)
  }

  if (input.logo) {
    formData.set('logo', input.logo)
  }

  return formData
}

export const fetchEvent = async (eventId: string) => {
  const response = await api(`/events/${eventId}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as EventDetailsResponse
  return body.data
}

export const createEvent = async (input: EventPayload) => {
  const response = await api('/events', {
    method: 'POST',
    body: toFormData(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as EventResponse
  return body.data
}

export const updateEvent = async (eventId: string, input: EventPayload) => {
  const response = await api(`/events/${eventId}`, {
    method: 'PATCH',
    body: toFormData(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as EventResponse
  return body.data
}
