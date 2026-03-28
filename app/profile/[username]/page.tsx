import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getUserByDisplayName } from '@/lib/db/users'
import { getBuildsForUser } from '@/lib/db/builds'
import { getAllTenants } from '@/lib/db/tenants'
import { BuildCard } from '@/components/build/BuildCard'

interface PageProps {
  params: { username: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const user = await getUserByDisplayName(decodeURIComponent(params.username))
  if (!user) return {}
  return {
    title: `${user.display_name} — BuildLog`,
    description: user.bio ?? `${user.display_name}'s builds on BuildLog`,
  }
}

export default async function ProfilePage({ params }: PageProps) {
  const username = decodeURIComponent(params.username)
  const user = await getUserByDisplayName(username)
  if (!user) notFound()

  const [builds, tenants] = await Promise.all([
    getBuildsForUser(user.id),
    getAllTenants(),
  ])

  const tenantSlugById = new Map(tenants.map((t) => [t.id, t.slug]))

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Profile header */}
        <div className="flex items-start gap-5 mb-10">
          {user.avatar_url ? (
            <Image
              src={user.avatar_url}
              alt={user.display_name ?? 'User'}
              width={72}
              height={72}
              className="rounded-full shrink-0"
            />
          ) : (
            <div className="w-18 h-18 rounded-full bg-zinc-800 flex items-center justify-center text-2xl font-bold text-zinc-400 shrink-0">
              {(user.display_name ?? 'U')[0].toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold text-zinc-100">{user.display_name}</h1>
            {user.bio && (
              <p className="text-zinc-400 mt-1.5 max-w-lg leading-relaxed">{user.bio}</p>
            )}
            <p className="text-sm text-zinc-500 mt-2">
              {builds.length} {builds.length === 1 ? 'build' : 'builds'}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-zinc-800 mb-8" />

        {/* Builds grid */}
        {builds.length === 0 ? (
          <div className="text-center py-20 text-zinc-500">
            <p className="text-lg">No public builds yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {builds.map((build) => {
              const tenantSlug = tenantSlugById.get(build.tenant_id) ?? 'bikes'
              return <BuildCard key={build.id} build={build} tenantSlug={tenantSlug} />
            })}
          </div>
        )}
      </div>

      {/* Back to home */}
      <div className="text-center pb-12">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-400 transition-colors">
          ← BuildLog home
        </Link>
      </div>
    </div>
  )
}
