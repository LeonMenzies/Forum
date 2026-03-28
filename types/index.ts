export type BillingModel = 'paid' | 'revenue_share'
export type TenantVisibility = 'public' | 'invite_only'
export type SSOProvider = 'google' | 'discord' | 'strava' | 'apple'
export type BuildCategory = 'bike' | 'car' | 'moto' | '3d_print' | 'electronics' | 'other'
export type BuildVisibility = 'public' | 'private' | 'unlisted'
export type BuildStatus = 'active' | 'complete' | 'abandoned'
export type MemberRole = 'owner' | 'admin' | 'member'
export type AccountType = 'owner' | 'viewer'
export type FontFamily = 'system' | 'humanist' | 'geometric' | 'serif' | 'mono'
export type BorderRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'

export interface Tenant {
  id: string
  slug: string
  name: string
  description: string | null
  logo_url: string | null
  cover_image_url: string | null
  primary_color: string
  secondary_color: string
  font_family: FontFamily
  border_radius: BorderRadius
  custom_domain: string | null
  owner_user_id: string
  billing_model: BillingModel
  visibility: TenantVisibility
  enabled_sso: SSOProvider[]
  enabled_categories: BuildCategory[]
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  strava_connected: boolean
  strava_athlete_id: string | null
  account_type: AccountType
  parent_tenant_id: string | null
  created_at: string
}

export interface TenantMember {
  id: string
  tenant_id: string
  user_id: string
  role: MemberRole
  joined_at: string
}

export interface Build {
  id: string
  tenant_id: string
  user_id: string
  title: string
  slug: string
  description: string | null
  category: BuildCategory
  visibility: BuildVisibility
  cover_image_url: string | null
  status: BuildStatus
  view_count: number
  entry_count: number
  created_at: string
  updated_at: string
  last_entry_at: string | null
  // joined
  author?: UserProfile
  tags?: BuildTag[]
}

export interface BuildEntry {
  id: string
  build_id: string
  title: string
  body: string | null
  entry_date: string
  created_at: string
  updated_at: string
  photos?: BuildEntryPhoto[]
}

export interface BuildEntryPhoto {
  id: string
  entry_id: string
  storage_url: string
  storage_path: string
  width: number
  height: number
  caption: string | null
  sort_order: number
  blurhash: string | null
}

export interface BuildTag {
  id: string
  build_id: string
  tag: string
}
