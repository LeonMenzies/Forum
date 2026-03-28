'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-center px-4">
      <p className="text-5xl font-bold text-zinc-800 select-none">500</p>
      <h1 className="text-xl font-semibold text-zinc-100 mt-4">Something went wrong</h1>
      <p className="text-zinc-500 mt-2 text-sm max-w-sm">
        {error.message ?? 'An unexpected error occurred.'}
      </p>
      <button
        onClick={reset}
        className="mt-6 px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium transition-colors"
      >
        Try again
      </button>
    </div>
  )
}
