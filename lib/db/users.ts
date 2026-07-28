import { UserProfile } from '@/types'
import { createClient } from '@/lib/supabase/server'

// Seed data — mirrors authors embedded in SEED_BUILDS
export const SEED_USERS: UserProfile[] = [
  {
    id: 'seed-user-lenny',
    email: 'lenny@example.com',
    display_name: 'Lenny',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lenny',
    bio: 'Grew up racing BMX and MTB in the South Island of NZ, now exploring Vancouver in lycra. Tinkerer first — if a part can be 3D printed, it will be.',
    strava_connected: false,
    strava_athlete_id: null,
    account_type: 'owner',
    parent_tenant_id: null,
    created_at: '2024-08-01T00:00:00Z',
  },
  {
    id: 'seed-user-001',
    email: 'alex@example.com',
    display_name: 'Alex Vance',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    bio: 'Road cyclist and weekend mechanic. 5000km/yr. Obsessed with value builds.',
    strava_connected: false,
    strava_athlete_id: null,
    account_type: 'owner',
    parent_tenant_id: null,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 'seed-user-002',
    email: 'morgan@example.com',
    display_name: 'Morgan Dale',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=morgan',
    bio: 'Vintage bike collector. Campagnolo everything.',
    strava_connected: false,
    strava_athlete_id: null,
    account_type: 'owner',
    parent_tenant_id: null,
    created_at: '2024-01-10T00:00:00Z',
  },
  {
    id: 'seed-user-003',
    email: 'sam@example.com',
    display_name: 'Sam Rivers',
    avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam',
    bio: 'Gravel and bikepacking. Usually lost somewhere.',
    strava_connected: false,
    strava_athlete_id: null,
    account_type: 'owner',
    parent_tenant_id: null,
    created_at: '2024-01-15T00:00:00Z',
  },
]

export async function getUserByDisplayName(displayName: string): Promise<UserProfile | null> {
  // TODO: replace with Supabase query
  return SEED_USERS.find((u) => u.display_name === displayName) ?? null
}

export async function getUserById(userId: string): Promise<UserProfile | null> {
  // TODO: replace with Supabase query
  return SEED_USERS.find((u) => u.id === userId) ?? null
}

export async function updateUserProfile(
  userId: string,
  data: { display_name?: string; bio?: string; avatar_url?: string }
): Promise<UserProfile> {
  const supabase = createClient()

  const { data: profile, error } = await supabase
    .from('user_profiles')
    .update(data)
    .eq('id', userId)
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return profile as UserProfile
}

export async function getViewersForTenant(tenantId: string): Promise<UserProfile[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('account_type', 'viewer')
    .eq('parent_tenant_id', tenantId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as UserProfile[]
}

export async function addViewerByEmail(email: string, tenantId: string): Promise<UserProfile> {
  const supabase = createClient()

  // Look up existing user by email
  const { data: existing, error: lookupError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (lookupError || !existing) {
    throw new Error('No account found with that email. The user must sign up first.')
  }

  // Set them as a viewer scoped to this tenant
  const { data: profile, error: updateError } = await supabase
    .from('user_profiles')
    .update({ account_type: 'viewer', parent_tenant_id: tenantId })
    .eq('id', existing.id)
    .select('*')
    .single()

  if (updateError) throw new Error(updateError.message)

  // Ensure they're in tenant_members so they can read content
  await supabase
    .from('tenant_members')
    .upsert({ tenant_id: tenantId, user_id: existing.id, role: 'member' }, { onConflict: 'tenant_id,user_id' })

  return profile as UserProfile
}

export async function removeViewer(userId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('user_profiles')
    .update({ account_type: 'owner', parent_tenant_id: null })
    .eq('id', userId)

  if (error) throw new Error(error.message)
}
