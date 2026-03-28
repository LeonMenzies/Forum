import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-center px-4">
      <p className="text-8xl font-bold text-zinc-800 select-none">404</p>
      <h1 className="text-2xl font-semibold text-zinc-100 mt-4">Page not found</h1>
      <p className="text-zinc-500 mt-2 max-w-sm">
        This page doesn&apos;t exist, or the build / community you&apos;re looking for has been removed.
      </p>
      <Link
        href="/"
        className="mt-8 px-5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium transition-colors"
      >
        Go home
      </Link>
    </div>
  )
}
