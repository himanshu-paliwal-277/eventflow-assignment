export type FieldError = {
  path: string
  message: string
}

type ApiFailure = {
  message?: string
  details?: FieldError[] | null
}

export class ApiRequestError extends Error {
  fieldErrors: Record<string, string>

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.fieldErrors = fieldErrors
  }
}

export const api = (path: string, options: RequestInit = {}) => {
  const headers = new Headers(options.headers)
  const isFormData = options.body instanceof FormData

  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  return fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })
}

export const readApiError = async (response: Response) => {
  const body = (await response.json().catch(() => null)) as ApiFailure | null
  const fieldErrors = Object.fromEntries(
    (body?.details ?? [])
      .filter((item) => item.path)
      .map((item) => [item.path, item.message]),
  )

  return new ApiRequestError(
    body?.message || 'Something went wrong. Please try again.',
    fieldErrors,
  )
}
