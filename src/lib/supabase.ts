import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  url && anonKey && url.startsWith('https://') && !url.includes('your-project'),
)

// New Supabase publishable keys (`sb_publishable_...`) are not JWTs, and
// @supabase/supabase-js 2.45 sends the API key in `Authorization: Bearer ...`.
// The platform rejects that header as an invalid JWT, so for publishable keys
// we remove only this fallback header. Real user access tokens are untouched.
const fetchWithoutPublishableBearer: typeof fetch | undefined =
  anonKey?.startsWith('sb_publishable_')
    ? (input, init) => {
        const headers = new Headers(init?.headers)
        if (headers.get('Authorization') === `Bearer ${anonKey}`) {
          headers.delete('Authorization')
        }
        return fetch(input, { ...init, headers })
      }
    : undefined

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: fetchWithoutPublishableBearer
        ? { fetch: fetchWithoutPublishableBearer }
        : undefined,
    })
  : null
