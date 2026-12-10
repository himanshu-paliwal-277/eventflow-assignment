export type HealthResponse = {
  success: boolean
  message: string
  data: {
    database: string
    cloudinary: string
    mail: string
  }
}

export const fetchHealth = async (): Promise<HealthResponse> => {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/health`)

  if (!response.ok) {
    throw new Error('API is not reachable')
  }

  return response.json() as Promise<HealthResponse>
}
