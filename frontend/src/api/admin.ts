import { api, readApiError } from './client'

export type AdminAccount = {
  id: string
  name: string
  email: string
}

export type AdminOrganization = {
  id: string
  name: string
  email: string
  phone: string
  active: boolean
  eventCount: number
  createdAt: string
}

export type AdminEvent = {
  id: string
  name: string
  slug: string
  organizationName: string
  status: 'draft' | 'published' | 'cancelled'
  takenDown: boolean
  registrationCount: number
  createdAt: string
}

export type AdminOverview = {
  organizationCount: number
  eventCount: number
  registrationCount: number
  organizations: AdminOrganization[]
  events: AdminEvent[]
}

export const fetchCurrentAdmin = async () => {
  const response = await api('/admin/me')

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: AdminAccount }
  return body.data
}

export const adminLoginRequest = async (input: { email: string; password: string }) => {
  const response = await api('/admin/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: AdminAccount }
  return body.data
}

export const adminLogoutRequest = async () => {
  const response = await api('/admin/logout', { method: 'POST' })

  if (!response.ok) {
    throw await readApiError(response)
  }
}

export const fetchAdminOverview = async () => {
  const response = await api('/admin/overview')

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: AdminOverview }
  return body.data
}

export const setOrganizationActive = async (organizationId: string, active: boolean) => {
  const response = await api(
    `/admin/organizations/${organizationId}/${active ? 'activate' : 'deactivate'}`,
    { method: 'POST' },
  )

  if (!response.ok) {
    throw await readApiError(response)
  }
}

export const setEventTakenDown = async (eventId: string, takenDown: boolean) => {
  const response = await api(`/admin/events/${eventId}/${takenDown ? 'takedown' : 'restore'}`, {
    method: 'POST',
  })

  if (!response.ok) {
    throw await readApiError(response)
  }
}
