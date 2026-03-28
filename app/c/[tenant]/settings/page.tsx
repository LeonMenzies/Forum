import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getTenant } from '@/lib/db/tenants'
import { getViewersForTenant } from '@/lib/db/users'
import { createClient } from '@/lib/supabase/server'
import { TenantSettingsForm } from '@/components/settings/TenantSettingsForm'

interface Props {
  params: { tenant: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Settings — ${params.tenant}` }
}

export default async function TenantSettingsPage({ params }: Props) {
  const tenant = await getTenant(params.tenant)
  if (!tenant) notFound()

  // Must be logged in (middleware covers this, but double-check)
  let userId: string | null = null
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id ?? null
  } catch {
    redirect('/auth/sign-in')
  }

  if (!userId) redirect(`/auth/sign-in?next=/c/${params.tenant}/settings`)

  // Owner-only gate
  if (userId !== tenant.owner_user_id) {
    redirect(`/c/${params.tenant}`)
  }

  // Load current viewers
  let viewers: import('@/types').UserProfile[] = []
  try {
    viewers = await getViewersForTenant(tenant.id)
  } catch {
    // Supabase not yet configured — show empty list
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back nav */}
      <div className="mb-8">
        <Link
          href={`/c/${tenant.slug}`}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M9.78 4.22a.75.75 0 0 1 0 1.06L7.06 8l2.72 2.72a.75.75 0 1 1-1.06 1.06L5.47 8.53a.75.75 0 0 1 0-1.06l3.25-3.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
          </svg>
          Back to {tenant.name}
        </Link>
        <h1 className="text-2xl font-bold text-zinc-100 mt-3">Community Settings</h1>
        <p className="text-sm text-zinc-500 mt-1">Customise the look, feel, and access of your community.</p>
      </div>

      <TenantSettingsForm tenant={tenant} viewers={viewers} />
    </div>
  )
}
