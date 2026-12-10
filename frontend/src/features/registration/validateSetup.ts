import type { RegistrationSetupInput, TicketCategory } from '../../types/registration'
import { isChoiceField } from './fieldCatalog'

export const validateSetup = (
  input: RegistrationSetupInput,
  tickets: TicketCategory[],
) => {
  if (!input.fields.some((field) => field.type === 'email')) {
    return 'Add an email field so a confirmation can be sent.'
  }

  for (const field of input.fields) {
    if (!field.label.trim()) {
      return 'Every field needs a label.'
    }

    if (isChoiceField(field.type) && field.options.map((option) => option.trim()).filter(Boolean).length < 2) {
      return `${field.label} needs at least two options.`
    }
  }

  if (!input.registrationOpens || !input.registrationCloses) {
    return 'Choose the registration dates.'
  }

  if (input.registrationCloses < input.registrationOpens) {
    return 'The closing date must be on or after the opening date.'
  }

  if (!Number.isInteger(input.registrationLimit) || input.registrationLimit < 1) {
    return 'Set how many people can register for the event.'
  }

  if (input.categories.length === 0) {
    return 'Add at least one ticket category.'
  }

  for (const category of input.categories) {
    if (!category.name.trim()) {
      return 'Every ticket needs a name.'
    }

    const sold = tickets.find((ticket) => ticket.id === category.id)?.sold ?? 0

    if (!Number.isInteger(category.quantity) || category.quantity < 1) {
      return `${category.name || 'Each ticket'} needs a quantity of at least 1.`
    }

    if (category.quantity < sold) {
      return `${category.name} already has ${sold} registrations.`
    }
  }

  const registered = tickets.reduce((total, ticket) => total + ticket.sold, 0)

  if (input.registrationLimit < registered) {
    return `The event limit cannot be lower than ${registered} existing registrations.`
  }

  return ''
}
