export const landingFonts = ['Inter', 'Georgia', 'Trebuchet MS', 'Palatino'] as const

export type LandingFont = (typeof landingFonts)[number]

export type LandingTheme = {
  primaryColor: string
  backgroundColor: string
  textColor: string
  fontFamily: LandingFont
}

export type HeroSection = {
  id: string
  type: 'hero'
  heading: string
  subtitle: string
  imageUrl: string
}

export type AboutSection = {
  id: string
  type: 'about'
  heading: string
  description: string
  highlights: string[]
}

export type ScheduleItem = {
  id: string
  time: string
  title: string
  description: string
}

export type ScheduleSection = {
  id: string
  type: 'schedule'
  heading: string
  items: ScheduleItem[]
}

export type Speaker = {
  id: string
  name: string
  role: string
  bio: string
  imageUrl: string
}

export type SpeakersSection = {
  id: string
  type: 'speakers'
  heading: string
  people: Speaker[]
}

export type Sponsor = {
  id: string
  name: string
  website: string
  imageUrl: string
}

export type SponsorsSection = {
  id: string
  type: 'sponsors'
  heading: string
  sponsors: Sponsor[]
}

export type VenueSection = {
  id: string
  type: 'venue'
  heading: string
  location: string
  address: string
  directions: string
}

export type FaqItem = {
  id: string
  question: string
  answer: string
}

export type FaqsSection = {
  id: string
  type: 'faqs'
  heading: string
  items: FaqItem[]
}

export type ContactSection = {
  id: string
  type: 'contact'
  heading: string
  name: string
  email: string
  phone: string
}

export type LandingSection =
  | HeroSection
  | AboutSection
  | ScheduleSection
  | SpeakersSection
  | SponsorsSection
  | VenueSection
  | FaqsSection
  | ContactSection

export type SectionType = LandingSection['type']

export const landingTemplates = ['classic', 'poster'] as const

export type LandingTemplate = (typeof landingTemplates)[number]

export type LandingPageConfig = {
  template: LandingTemplate
  theme: LandingTheme
  sections: LandingSection[]
}
