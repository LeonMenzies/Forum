import { notFound, redirect } from 'next/navigation'
import { getTenant, getTenantById } from '@/lib/db/tenants'
import { createClient } from '@/lib/supabase/server'
import { CommunityHeader } from '@/components/community/CommunityHeader'
import type { FontFamily, BorderRadius } from '@/types'

interface TenantLayoutProps {
  children: React.ReactNode
  params: { tenant: string }
}

const FONT_MAP: Record<FontFamily, string> = {
  system:    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  humanist:  '"Trebuchet MS", "Gill Sans", Calibri, sans-serif',
  geometric: 'Futura, "Century Gothic", Avenir, sans-serif',
  serif:     'Georgia, "Times New Roman", Times, serif',
  mono:      '"Courier New", Courier, monospace',
}

const RADIUS_MAP: Record<BorderRadius, string> = {
  none: '0px',
  sm:   '4px',
  md:   '8px',
  lg:   '12px',
  xl:   '16px',
  full: '9999px',
}

export default async function TenantLayout({ children, params }: TenantLayoutProps) {
  const tenant = await getTenant(params.tenant)
  if (!tenant) notFound()

  let user = null
  let isOwner = false

  try {
    const supabase = createClient()
    const { data: authData } = await supabase.auth.getUser()
    user = authData.user

    if (user) {
      isOwner = user.id === tenant.owner_user_id

      // Viewer scoping: if this user is a viewer, ensure they only access their parent tenant
      if (!isOwner) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('account_type, parent_tenant_id')
          .eq('id', user.id)
          .single()

        if (profile?.account_type === 'viewer' && profile.parent_tenant_id) {
          if (profile.parent_tenant_id !== tenant.id) {
            // Redirect viewer to their assigned tenant
            const parentTenant = await getTenantById(profile.parent_tenant_id)
            redirect(parentTenant ? `/c/${parentTenant.slug}` : '/')
          }
        }
      }
    }
  } catch {
    // Supabase not configured — user stays null
  }

  return (
    <div
      style={{
        '--color-primary': tenant.primary_color,
        '--color-secondary': tenant.secondary_color,
        '--radius': RADIUS_MAP[tenant.border_radius],
        '--font-body': FONT_MAP[tenant.font_family],
        fontFamily: FONT_MAP[tenant.font_family],
      } as React.CSSProperties}
    >
      <CommunityHeader tenant={tenant} user={user} isOwner={isOwner} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
