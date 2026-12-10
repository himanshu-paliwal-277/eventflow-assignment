export const fieldTypes = [
  'short_text',
  'long_text',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date',
  'file',
] as const

export type FieldType = (typeof fieldTypes)[number]

export type FormField = {
  id: string
  label: string
  type: FieldType
  required: boolean
  options: string[]
}

export type TicketCategory = {
  id: string
  name: string
  quantity: number
  sold: number
}

export type RegistrationSetupInput = {
  fields: FormField[]
  registrationOpens: string
  registrationCloses: string
  registrationLimit: number
  categories: { id: string; name: string; quantity: number }[]
}

export type PublicTicket = {
  id: string
  name: string
  remaining: number
}

export type RegistrationState = 'open' | 'scheduled' | 'closed' | 'full'

export type RegistrationConfirmation = {
  code: string
  eventName: string
  eventSlug: string
  ticketName: string
  attendeeName: string
  createdAt: string
  emailSent: boolean
  date: string
  startTime: string
  endTime: string
  mode: string
  venue: string
}
