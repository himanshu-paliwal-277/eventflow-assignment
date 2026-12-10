import type { LandingPageConfig } from '../types/landing'
import { api, readApiError } from './client'

export const saveLandingPage = async (eventId: string, page: LandingPageConfig) => {
  const response = await api(`/events/${eventId}/landing-page`, {
    method: 'PUT',
    body: JSON.stringify(page),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: LandingPageConfig }
  return body.data
}

export const uploadPageImage = async (file: File) => {
  const formData = new FormData()
  formData.set('image', file)

  const response = await api('/uploads/image', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: { url: string } }
  return body.data.url
}
