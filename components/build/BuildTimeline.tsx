import { BuildEntry } from '@/types'
import { EntryCard } from './EntryCard'

interface BuildTimelineProps {
  entries: BuildEntry[]
}

export function BuildTimeline({ entries }: BuildTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-16 text-zinc-500">
        <p className="text-lg">No updates yet.</p>
        <p className="text-sm mt-1">Check back soon.</p>
      </div>
    )
  }

  return (
    <div className="relative">
      {entries.map((entry, index) => (
        <EntryCard key={entry.id} entry={entry} index={index} />
      ))}
    </div>
  )
}
