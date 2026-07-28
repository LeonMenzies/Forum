import type { Metadata } from 'next'
import { getTenant } from '@/lib/db/tenants'
import { getBuildsForTenant } from '@/lib/db/builds'
import { BuildsBrowse } from '@/components/community/BuildsBrowse'
import { notFound } from 'next/navigation'

interface PageProps {
  params: { tenant: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const tenant = await getTenant(params.tenant)
  if (!tenant) return {}
  return {
    title: `${tenant.name} — BuildLog`,
    description: tenant.description ?? `${tenant.name} build documentation community`,
    openGraph: {
      title: tenant.name,
      description: tenant.description ?? undefined,
      type: 'website',
    },
  }
}

export default async function CommunityPage({ params }: PageProps) {
  const tenant = await getTenant(params.tenant)
  if (!tenant) notFound()

  const builds = await getBuildsForTenant(tenant.id)

  return (
    <div>
      {/* Community hero */}
      <div className="relative mb-10 rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900/80 to-zinc-950 px-6 py-8 sm:px-8 sm:py-10 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full blur-[100px] opacity-20"
          style={{ backgroundColor: 'var(--color-primary)' }}
          aria-hidden="true"
        />
        <h1 className="relative text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100">{tenant.name}</h1>
        {tenant.description && (
          <p className="relative text-zinc-400 mt-2 max-w-2xl leading-relaxed">{tenant.description}</p>
        )}
        <div className="relative flex items-center gap-2 mt-4 text-sm text-zinc-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--color-primary)' }} />
            {builds.length} {builds.length === 1 ? 'build' : 'builds'}
          </span>
        </div>
      </div>

      <BuildsBrowse
        builds={builds}
        tenantSlug={tenant.slug}
        enabledCategories={tenant.enabled_categories}
      />
    </div>
  )
}
