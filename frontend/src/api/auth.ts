import type { Organization } from '../types/organization'
import { api, readApiError } from './client'

type AuthResponse = {
  success: boolean
  message: string
  data: Organization
}

export type RegisterInput = {
  name: string
  email: string
  phone: string
  password: string
  description: string
  logo: File | null
}

export const fetchCurrentOrganization = async () => {
  const response = await api('/auth/me')

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as AuthResponse
  return body.data
}

export const loginRequest = async (input: { email: string; password: string }) => {
  const response = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as AuthResponse
  return body.data
}

export const registerRequest = async (input: RegisterInput) => {
  const formData = new FormData()
  formData.set('name', input.name)
  formData.set('email', input.email)
  formData.set('phone', input.phone)
  formData.set('password', input.password)
  formData.set('description', input.description)

  if (input.logo) {
    formData.set('logo', input.logo)
  }

  const response = await api('/auth/register', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as AuthResponse
  return body.data
}

export const logoutRequest = async () => {
  const response = await api('/auth/logout', { method: 'POST' })

  if (!response.ok) {
    throw await readApiError(response)
  }
}
