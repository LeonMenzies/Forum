import { Tenant, FontFamily, BorderRadius, TenantVisibility } from '@/types'
import { createClient } from '@/lib/supabase/server'

// Seed tenant for local dev — replace with real DB query once Supabase is connected
export const SEED_TENANT: Tenant = {
  id: 'seed-bikes-001',
  slug: 'bikes',
  name: 'Bikelog',
  description: 'A community for documenting your bike builds — road, gravel, MTB, fixie.',
  logo_url: null,
  cover_image_url: null,
  primary_color: '#16a34a',   // green-600
  secondary_color: '#15803d', // green-700
  font_family: 'system',
  border_radius: 'md',
  custom_domain: null,
  owner_user_id: 'seed-user-001',
  billing_model: 'paid',
  visibility: 'public',
  enabled_sso: ['google', 'discord'],
  enabled_categories: ['bike', 'other'],
  created_at: new Date().toISOString(),
}

export async function getTenant(slug: string): Promise<Tenant | null> {
  // TODO: replace with Supabase query
  if (slug === 'bikes') return SEED_TENANT
  return null
}

export async function getTenantById(tenantId: string): Promise<Tenant | null> {
  // TODO: replace with Supabase query
  if (tenantId === SEED_TENANT.id) return SEED_TENANT
  return null
}

export async function getAllTenants(): Promise<Tenant[]> {
  return [SEED_TENANT]
}

export interface UpdateTenantData {
  name?: string
  description?: string | null
  primary_color?: string
  secondary_color?: string
  font_family?: FontFamily
  border_radius?: BorderRadius
  visibility?: TenantVisibility
  logo_url?: string | null
  cover_image_url?: string | null
}

export async function updateTenant(tenantId: string, data: UpdateTenantData): Promise<Tenant> {
  const supabase = createClient()

  const { data: tenant, error } = await supabase
    .from('tenants')
    .update(data)
    .eq('id', tenantId)
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return tenant as Tenant
}
