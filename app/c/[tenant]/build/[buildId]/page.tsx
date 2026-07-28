import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getBuild, getEntriesForBuild } from '@/lib/db/builds'
import { getSessionUser } from '@/lib/auth/session'
import { BuildTimeline } from '@/components/build/BuildTimeline'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import { BuildStatus } from '@/types'

const statusVariant: Record<BuildStatus, 'green' | 'amber' | 'red'> = {
  active: 'amber',
  complete: 'green',
  abandoned: 'red',
}
const statusLabel: Record<BuildStatus, string> = {
  active: 'In Progress',
  complete: 'Complete',
  abandoned: 'Abandoned',
}

interface PageProps {
  params: { tenant: string; buildId: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const build = await getBuild(params.buildId)
  if (!build) return {}
  return {
    title: `${build.title} — BuildLog`,
    description: build.description ?? undefined,
    openGraph: {
      title: build.title,
      description: build.description ?? undefined,
      type: 'article',
      images: build.cover_image_url ? [{ url: build.cover_image_url }] : [],
    },
  }
}

export default async function BuildDetailPage({ params }: PageProps) {
  const [build, entries, user] = await Promise.all([
    getBuild(params.buildId),
    getEntriesForBuild(params.buildId),
    getSessionUser(),
  ])

  if (!build) notFound()
  const canEdit = user?.id === build.user_id

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back nav */}
      <Link
        href={`/c/${params.tenant}`}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All builds
      </Link>

      {/* Cover hero */}
      {build.cover_image_url && (
        <div className="relative aspect-[21/9] rounded-2xl overflow-hidden bg-zinc-800 mb-8 border border-zinc-800/80 shadow-xl shadow-black/30">
          <Image
            src={build.cover_image_url}
            alt={build.title}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Meta */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold text-zinc-100 leading-tight">{build.title}</h1>
          <div className="flex items-center gap-2 mt-1 shrink-0">
            {canEdit && (
              <Link
                href={`/c/${params.tenant}/build/${build.id}/edit`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-zinc-700 text-xs font-medium text-zinc-300 hover:border-[--color-primary] hover:text-[--color-primary] transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </Link>
            )}
            <Badge variant={statusVariant[build.status]}>
              {statusLabel[build.status]}
            </Badge>
          </div>
        </div>

        {build.description && (
          <p className="text-zinc-400 mt-3 leading-relaxed">{build.description}</p>
        )}

        {/* Author + stats row */}
        <div className="flex items-center gap-4 mt-4 text-sm text-zinc-500">
          {build.author && (
            <div className="flex items-center gap-2">
              {build.author.avatar_url && (
                <Image
                  src={build.author.avatar_url}
                  alt={build.author.display_name ?? 'User'}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
              )}
              <Link
                href={`/profile/${build.author.display_name}`}
                className="hover:text-zinc-200 transition-colors"
              >
                {build.author.display_name}
              </Link>
            </div>
          )}
          <span>·</span>
          <span>Started {formatDate(build.created_at)}</span>
          <span>·</span>
          <span>{build.entry_count} updates</span>
          <span>·</span>
          <span>{build.view_count.toLocaleString()} views</span>
        </div>

        {/* Tags */}
        {build.tags && build.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {build.tags.map((t) => (
              <Badge key={t.id} variant="outline">#{t.tag}</Badge>
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-zinc-800 mb-10" />

      {/* Timeline */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-zinc-100">Build Log</h2>
          <span className="text-sm text-zinc-500">{entries.length} entries</span>
        </div>
        <BuildTimeline entries={entries} />
      </section>
    </div>
  )
}
