import type { LandingPageConfig } from './landing'
import type {
  FormField,
  PublicTicket,
  RegistrationState,
  TicketCategory,
} from './registration'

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
  registrationsClosed: boolean
  takenDown: boolean
  createdAt: string
  updatedAt: string
}

export type EventDetails = EventItem & {
  landingPage: LandingPageConfig
  registrationForm: FormField[]
  tickets: TicketCategory[]
  registrationOpens: string
  registrationCloses: string
  registrationLimit: number
  registrationCount: number
}

export type PublicEvent = EventItem & {
  landingPage: LandingPageConfig
  registrationForm: FormField[]
  registrationOpens: string
  registrationCloses: string
  registrationLimit: number
  registrationState: RegistrationState
  registrationMessage: string | null
  seatsRemaining: number
  tickets: PublicTicket[]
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
