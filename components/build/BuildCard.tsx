import Image from 'next/image'
import Link from 'next/link'
import { Build, BuildStatus } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { formatRelativeDate } from '@/lib/utils'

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

interface BuildCardProps {
  build: Build
  tenantSlug: string
}

export function BuildCard({ build, tenantSlug }: BuildCardProps) {
  const href = `/c/${tenantSlug}/build/${build.id}`

  return (
    <Link
      href={href}
      className="group block rounded-2xl overflow-hidden bg-zinc-900/60 border border-zinc-800 hover:border-zinc-600 transition-all duration-300 hover:shadow-xl hover:shadow-black/40 hover:-translate-y-1"
    >
      {/* Cover photo */}
      <div className="relative aspect-[4/3] bg-zinc-800 overflow-hidden">
        {build.cover_image_url ? (
          <Image
            src={build.cover_image_url}
            alt={build.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-zinc-700">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {/* Bottom fade for legibility */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-zinc-950/60 to-transparent" />
        {/* Status badge */}
        <div className="absolute top-2.5 right-2.5">
          <Badge variant={statusVariant[build.status]} className="backdrop-blur-sm">{statusLabel[build.status]}</Badge>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <h3 className="font-semibold text-zinc-100 leading-snug line-clamp-2 group-hover:text-sandy-400 transition-colors">
          {build.title}
        </h3>

        {/* Author + date */}
        <div className="flex items-center gap-2 mt-2">
          {build.author?.avatar_url && (
            <Image
              src={build.author.avatar_url}
              alt={build.author.display_name ?? 'User'}
              width={20}
              height={20}
              className="rounded-full"
            />
          )}
          <span className="text-xs text-zinc-500">
            {build.author?.display_name ?? 'Unknown'} · {formatRelativeDate(build.last_entry_at ?? build.created_at)}
          </span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
          <span>{build.entry_count} {build.entry_count === 1 ? 'update' : 'updates'}</span>
          <span>·</span>
          <span>{build.view_count.toLocaleString()} views</span>
        </div>

        {/* Tags */}
        {build.tags && build.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {build.tags.slice(0, 3).map((t) => (
              <Badge key={t.id} variant="outline">#{t.tag}</Badge>
            ))}
            {build.tags.length > 3 && (
              <Badge variant="outline">+{build.tags.length - 3}</Badge>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
