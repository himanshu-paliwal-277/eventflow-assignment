import type { DashboardData } from '../types/event'
import { api, readApiError } from './client'

export const fetchDashboard = async () => {
  const response = await api('/dashboard')

  if (!response.ok) {
    throw await readApiError(response)
  }

  const body = (await response.json()) as { data: DashboardData }
  return body.data
}
