import { Skeleton, BuildTimelineSkeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="max-w-3xl mx-auto">
      {/* Back nav skeleton */}
      <Skeleton className="h-4 w-20 mb-6" />

      {/* Cover image skeleton */}
      <Skeleton className="aspect-[21/9] rounded-xl mb-8" />

      {/* Title + badge */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-6 w-24 rounded-full shrink-0" />
      </div>

      {/* Description */}
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-4/5 mb-4" />

      {/* Author row */}
      <div className="flex items-center gap-3 mb-8">
        <Skeleton className="w-6 h-6 rounded-full" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>

      {/* Tags */}
      <div className="flex gap-2 mb-8">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>

      <div className="border-t border-zinc-800 mb-10" />

      <BuildTimelineSkeleton />
    </div>
  )
}
