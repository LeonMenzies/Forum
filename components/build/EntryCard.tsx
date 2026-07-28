import { BuildEntry } from '@/types'
import { PhotoGrid } from './PhotoGrid'
import { formatDate } from '@/lib/utils'

interface EntryCardProps {
  entry: BuildEntry
  index?: number
}

export function EntryCard({ entry }: EntryCardProps) {
  return (
    <div className="relative pl-8">
      {/* Timeline line + dot */}
      <div className="absolute left-0 top-1.5 flex flex-col items-center">
        <div className="w-3 h-3 rounded-full bg-[--color-primary] shadow-[0_0_12px_var(--color-primary)] ring-2 ring-zinc-900 ring-offset-1 ring-offset-zinc-900" />
        <div className="w-px flex-1 bg-zinc-800 mt-2 min-h-full absolute top-4 bottom-0 left-1/2 -translate-x-1/2" />
      </div>

      <div className="pb-10">
        {/* Date */}
        <p className="text-xs font-medium text-[--color-primary] mb-1 uppercase tracking-wide">
          {formatDate(entry.entry_date)}
        </p>

        {/* Title */}
        <h3 className="text-lg font-semibold text-zinc-100 leading-snug mb-3">
          {entry.title}
        </h3>

        {/* Body */}
        {entry.body && (
          <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
            {entry.body}
          </div>
        )}

        {/* Photos */}
        {entry.photos && entry.photos.length > 0 && (
          <PhotoGrid photos={entry.photos} />
        )}
      </div>
    </div>
  )
}
