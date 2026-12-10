import type { EventFormValues } from '../../types/event'
import { eventCategories } from '../../types/event'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[0-9+\-()\s]{8,20}$/
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const maxImageSize = 5 * 1024 * 1024

export const validateEvent = (
  input: EventFormValues & { banner: File | null; logo: File | null },
) => {
  const errors: Record<string, string> = {}

  if (input.name.trim().length < 2) {
    errors.name = 'Event name is required'
  }

  if (input.description.trim().length < 10) {
    errors.description = 'Description should be at least 10 characters'
  }

  if (!eventCategories.includes(input.category as (typeof eventCategories)[number])) {
    errors.category = 'Choose an event category'
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Choose a valid date'
  }

  if (!/^\d{2}:\d{2}$/.test(input.startTime)) {
    errors.startTime = 'Choose a start time'
  }

  if (!/^\d{2}:\d{2}$/.test(input.endTime)) {
    errors.endTime = 'Choose an end time'
  } else if (input.startTime && input.startTime >= input.endTime) {
    errors.endTime = 'End time must be after the start time'
  }

  if (input.venue.trim().length < 2) {
    errors.venue = 'Venue or meeting link is required'
  }

  if (input.organizerName.trim().length < 2) {
    errors.organizerName = 'Organizer name is required'
  }

  if (!emailPattern.test(input.contactEmail.trim())) {
    errors.contactEmail = 'Enter a valid contact email'
  }

  if (!phonePattern.test(input.contactPhone.trim())) {
    errors.contactPhone = 'Enter a valid contact phone'
  }

  const checkImage = (file: File | null, field: string) => {
    if (!file) {
      return
    }

    if (!imageTypes.includes(file.type)) {
      errors[field] = 'Use a JPG, PNG, WEBP, or GIF image'
    } else if (file.size > maxImageSize) {
      errors[field] = 'Image must be 5 MB or smaller'
    }
  }

  checkImage(input.banner, 'banner')
  checkImage(input.logo, 'logo')

  return errors
}
