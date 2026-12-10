export type ParticipantAnswer = {
  label: string
  type: string
  value: string | string[]
}

export type Participant = {
  id: string
  code: string
  name: string
  email: string
  phone: string
  ticketCategoryId: string
  ticketName: string
  createdAt: string
}

export type ParticipantDetails = Participant & {
  answers: ParticipantAnswer[]
}

export type TicketStat = {
  id: string
  name: string
  sold: number
  quantity: number
  remaining: number
}

export type ParticipantStats = {
  totalRegistrations: number
  registrationLimit: number
  seatsRemaining: number
  tickets: TicketStat[]
}

export type ParticipantList = {
  stats: ParticipantStats
  participants: Participant[]
}

export type ParticipantFilters = {
  search: string
  ticketCategoryId: string
  from: string
  to: string
}
