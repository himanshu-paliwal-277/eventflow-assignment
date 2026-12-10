import type { LandingFont, LandingSection, SectionType } from '../../types/landing'

export const sectionTypes: { value: SectionType; label: string }[] = [
  { value: 'hero', label: 'Hero banner' },
  { value: 'about', label: 'About the event' },
  { value: 'schedule', label: 'Event schedule' },
  { value: 'speakers', label: 'Speakers / guests' },
  { value: 'sponsors', label: 'Sponsors' },
  { value: 'venue', label: 'Venue details' },
  { value: 'faqs', label: 'FAQs' },
  { value: 'contact', label: 'Contact information' },
]

export const sectionLabel = (type: SectionType) =>
  sectionTypes.find((item) => item.value === type)?.label ?? type

export const fontStack = (family: LandingFont) => {
  if (family === 'Georgia') {
    return 'Georgia, "Times New Roman", serif'
  }

  if (family === 'Trebuchet MS') {
    return '"Trebuchet MS", "Segoe UI", sans-serif'
  }

  if (family === 'Palatino') {
    return 'Palatino, "Palatino Linotype", "Book Antiqua", serif'
  }

  return 'Inter, ui-sans-serif, system-ui, sans-serif'
}

const nextId = () => crypto.randomUUID()

export const blankSection = (type: SectionType): LandingSection => {
  const id = nextId()

  switch (type) {
    case 'hero':
      return { id, type, heading: 'New heading', subtitle: '', imageUrl: '' }
    case 'about':
      return {
        id,
        type,
        heading: 'About the event',
        description: '',
        highlights: [],
      }
    case 'schedule':
      return { id, type, heading: 'Event schedule', items: [] }
    case 'speakers':
      return { id, type, heading: 'Speakers / guests', people: [] }
    case 'sponsors':
      return { id, type, heading: 'Sponsors', sponsors: [] }
    case 'venue':
      return {
        id,
        type,
        heading: 'Venue details',
        location: '',
        address: '',
        directions: '',
      }
    case 'faqs':
      return { id, type, heading: 'FAQs', items: [] }
    case 'contact':
      return {
        id,
        type,
        heading: 'Contact information',
        name: '',
        email: '',
        phone: '',
      }
  }
}

export const newScheduleItem = () => ({
  id: nextId(),
  time: '',
  title: '',
  description: '',
})

export const newSpeaker = () => ({
  id: nextId(),
  name: '',
  role: '',
  bio: '',
  imageUrl: '',
})

export const newSponsor = () => ({
  id: nextId(),
  name: '',
  website: '',
  imageUrl: '',
})

export const newFaq = () => ({
  id: nextId(),
  question: '',
  answer: '',
})
