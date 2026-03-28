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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">{tenant.name}</h1>
        {tenant.description && (
          <p className="text-zinc-400 mt-2 max-w-2xl">{tenant.description}</p>
        )}
        <div className="flex items-center gap-4 mt-3 text-sm text-zinc-500">
          <span>{builds.length} builds</span>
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
