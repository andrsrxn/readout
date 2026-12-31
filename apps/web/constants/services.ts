import { envClient } from '../config/env-client'

export const SERVICES = {
  media: 'https://res.cloudinary.com',
  screenshots: 'https://aecuokki2sfoyxdf.public.blob.vercel-storage.com',
  analytics: 'https://va.vercel-scripts.com',
  api: envClient.NEXT_PUBLIC_API_URL,
}
