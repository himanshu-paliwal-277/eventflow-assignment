import type { EventDetails, PublicEvent } from '../types/event'
import type { RegistrationConfirmation, RegistrationSetupInput } from '../types/registration'
import { api, readApiError } from './client'

export const saveRegistrationSetup = async (eventId: string, input: RegistrationSetupInput) => {
  const response = await api(`/events/${eventId}/registration`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: EventDetails }
  return body.data
}

export const publishEvent = async (eventId: string) => {
  const response = await api(`/events/${eventId}/publish`, { method: 'POST' })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: EventDetails }
  return body.data
}

export const fetchPublicEvent = async (slug: string) => {
  const response = await api(`/public/events/${slug}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: PublicEvent }
  return body.data
}

export const submitRegistration = async (
  slug: string,
  input: { ticketCategoryId: string; answers: { fieldId: string; value: string | string[] }[] },
) => {
  const response = await api(`/public/events/${slug}/registrations`, {
    method: 'POST',
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: RegistrationConfirmation }
  return body.data
}

export const uploadRegistrationFile = async (slug: string, file: File) => {
  const formData = new FormData()
  formData.set('file', file)
  const response = await api(`/public/events/${slug}/files`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: { url: string } }
  return body.data.url
}

export const fetchConfirmation = async (code: string) => {
  const response = await api(`/public/registrations/${code}`)

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: RegistrationConfirmation }
  return body.data
}
