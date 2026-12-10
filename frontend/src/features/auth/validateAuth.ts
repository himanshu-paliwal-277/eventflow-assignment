const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[0-9+\-()\s]{8,20}$/
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const maxLogoSize = 5 * 1024 * 1024

export type AuthFieldErrors = Record<string, string>

export const validateLogin = (input: { email: string; password: string }) => {
  const errors: AuthFieldErrors = {}

  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid email'
  }

  if (!input.password) {
    errors.password = 'Password is required'
  }

  return errors
}

export const validateRegister = (input: {
  name: string
  email: string
  phone: string
  password: string
  description: string
  logo: File | null
}) => {
  const errors: AuthFieldErrors = {}

  if (input.name.trim().length < 2) {
    errors.name = 'Organization name is required'
  }

  if (!emailPattern.test(input.email.trim())) {
    errors.email = 'Enter a valid email'
  }

  if (!phonePattern.test(input.phone.trim())) {
    errors.phone = 'Enter a valid phone number'
  }

  if (input.password.length < 8) {
    errors.password = 'Password must be at least 8 characters'
  }

  if (input.description.trim().length > 500) {
    errors.description = 'Description is too long'
  }

  if (input.logo && !imageTypes.includes(input.logo.type)) {
    errors.logo = 'Logo must be a JPG, PNG, WEBP, or GIF image'
  }

  if (input.logo && input.logo.size > maxLogoSize) {
    errors.logo = 'Logo must be 5 MB or smaller'
  }

  return errors
}
