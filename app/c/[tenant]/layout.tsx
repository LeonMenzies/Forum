import { notFound, redirect } from 'next/navigation'
import { getTenant, getTenantById } from '@/lib/db/tenants'
import { getSessionUser } from '@/lib/auth/session'
import { CommunityHeader } from '@/components/community/CommunityHeader'
import type { FontFamily, BorderRadius } from '@/types'

interface TenantLayoutProps {
  children: React.ReactNode
  params: { tenant: string }
}

const FONT_MAP: Record<FontFamily, string> = {
  system:    'var(--font-geist-sans), system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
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

  const sessionUser = await getSessionUser()
  const isOwner = sessionUser?.id === tenant.owner_user_id

  // Viewer scoping: viewers only access their parent tenant
  if (sessionUser?.account_type === 'viewer' && sessionUser.parent_tenant_id) {
    if (sessionUser.parent_tenant_id !== tenant.id) {
      const parentTenant = await getTenantById(sessionUser.parent_tenant_id)
      redirect(parentTenant ? `/c/${parentTenant.slug}` : '/')
    }
  }

  const user = sessionUser
    ? {
        id: sessionUser.id,
        email: sessionUser.email,
        user_metadata: {
          display_name: sessionUser.display_name ?? undefined,
          avatar_url: sessionUser.avatar_url ?? undefined,
        },
      }
    : null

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
