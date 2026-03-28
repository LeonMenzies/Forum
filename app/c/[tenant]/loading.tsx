import { BuildCardSkeleton, Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div>
      {/* Community hero skeleton */}
      <div className="mb-8 space-y-3">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-96 max-w-full" />
        <Skeleton className="h-4 w-24" />
      </div>

      {/* Filter bar skeleton */}
      <div className="flex gap-2 mb-6">
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
        <Skeleton className="h-8 w-18 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <BuildCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
