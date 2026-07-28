import { cookies } from 'next/headers'
import { UserProfile } from '@/types'
import { SEED_USERS } from '@/lib/db/users'
import { createClient } from '@/lib/supabase/server'

// Dev/demo auth for the POC: seed users sign in with a shared password and a
// plain session cookie. Real Supabase auth still works as a fallback when the
// project is reachable.

export const SESSION_COOKIE = 'bl_session'
export const DEMO_PASSWORD = 'buildlog'
export const DEMO_EMAIL = 'lenny@example.com'

export function findSeedUserByEmail(email: string): UserProfile | null {
  return SEED_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null
}

export async function getSessionUser(): Promise<UserProfile | null> {
  const sessionId = cookies().get(SESSION_COOKIE)?.value
  if (sessionId) {
    const seedUser = SEED_USERS.find((u) => u.id === sessionId)
    if (seedUser) return seedUser
  }

  try {
    const supabase = createClient()
    const { data } = await supabase.auth.getUser()
    if (data.user) {
      return {
        id: data.user.id,
        email: data.user.email ?? '',
        display_name: (data.user.user_metadata?.display_name as string) ?? null,
        avatar_url: (data.user.user_metadata?.avatar_url as string) ?? null,
        bio: null,
        strava_connected: false,
        strava_athlete_id: null,
        account_type: 'owner',
        parent_tenant_id: null,
        created_at: data.user.created_at,
      }
    }
  } catch {
    // Supabase unreachable (e.g. project paused) — dev session only
  }

  return null
}
