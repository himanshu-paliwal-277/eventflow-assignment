import type { LandingPageConfig } from './landing'

export const eventCategories = [
  'Conference',
  'Workshop',
  'Meetup',
  'Fest',
  'Webinar',
  'Hackathon',
  'Other',
] as const

export type EventCategory = (typeof eventCategories)[number]
export type EventMode = 'online' | 'offline'

export type EventItem = {
  id: string
  name: string
  slug: string
  description: string
  category: EventCategory
  date: string
  startTime: string
  endTime: string
  mode: EventMode
  venue: string
  organizerName: string
  contactEmail: string
  contactPhone: string
  bannerUrl: string | null
  logoUrl: string | null
  status: 'draft' | 'published' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export type EventDetails = EventItem & {
  landingPage: LandingPageConfig
}

export type RecentRegistration = {
  id: string
  name: string
  email: string
  eventName: string
  createdAt: string
}

export type DashboardData = {
  totalEvents: number
  activeEvents: number
  totalRegistrations: number
  upcomingEvents: EventItem[]
  pastEvents: EventItem[]
  recentRegistrations: RecentRegistration[]
}

export type EventFormValues = {
  name: string
  description: string
  category: EventCategory | ''
  date: string
  startTime: string
  endTime: string
  mode: EventMode
  venue: string
  organizerName: string
  contactEmail: string
  contactPhone: string
}
