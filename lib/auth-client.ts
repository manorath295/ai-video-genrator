import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
    // Use the current origin (works both locally and on Vercel)
    baseURL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
})