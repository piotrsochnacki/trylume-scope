import { createMiddleware } from '@tanstack/react-start'
import { isSupabaseConfigured, supabase } from './client'

// Safely attaches a Supabase Bearer token when Supabase is configured;
// gracefully passes through when running standalone (e.g., on Cloud Run with Vertex AI).
export const attachSupabaseAuth = createMiddleware({ type: 'function' }).client(
  async ({ next }) => {
    if (!isSupabaseConfigured()) {
      return next()
    }
    try {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      return next({
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
    } catch {
      return next()
    }
  },
)
