import Link from 'next/link'

function CameraIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  )
}

function BrushIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L3 14.67V21h6.33l10.06-10.06a5.5 5.5 0 0 0 0-7.78z" />
      <line x1="3" y1="21" x2="8" y2="16" />
    </svg>
  )
}

function BoltIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Nav */}
      <nav className="border-b border-zinc-800/60 px-6 h-14 flex items-center justify-between bg-zinc-950/90 backdrop-blur-sm sticky top-0 z-40">
        <span className="font-bold text-zinc-100 tracking-tight">BuildLog</span>
        <Link
          href="/c/bikes"
          className="text-sm px-4 py-1.5 rounded-lg bg-sandy-500 hover:bg-sandy-600 text-zinc-950 font-medium transition-colors"
        >
          Try the demo
        </Link>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 text-sm text-zinc-400 mb-8">
          <span className="w-2 h-2 rounded-full bg-sandy-500 animate-pulse" />
          POC — Bikes community live
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold text-zinc-100 leading-tight max-w-3xl text-balance">
          Document your builds.{' '}
          <span className="text-sandy-500">Share every step.</span>
        </h1>

        <p className="mt-6 text-xl text-zinc-400 max-w-xl text-balance">
          A white-label platform for creator communities to document bikes, cars, 3D prints,
          and anything else they build — photo-forward, timeline-first.
        </p>

        <div className="flex items-center gap-3 mt-10">
          <Link
            href="/c/bikes"
            className="px-6 py-3 rounded-lg bg-sandy-500 hover:bg-sandy-600 text-zinc-950 font-semibold transition-colors shadow-lg shadow-sandy-700/20"
          >
            See the Bikelog demo
          </Link>
          <Link
            href="#"
            className="px-6 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium transition-colors"
          >
            Learn more
          </Link>
        </div>
      </div>

      {/* Feature strip */}
      <div className="border-t border-zinc-800/60 px-6 py-12 bg-zinc-900/30">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div className="space-y-3">
            <div className="flex justify-center">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sandy-500 shadow-sm">
                <CameraIcon />
              </div>
            </div>
            <h3 className="font-semibold text-zinc-100">Photo-forward</h3>
            <p className="text-sm text-zinc-500">Builds are timelines, not walls of text. Every update lives alongside its photos.</p>
          </div>
          <div className="space-y-3">
            <div className="flex justify-center">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sandy-500 shadow-sm">
                <BrushIcon />
              </div>
            </div>
            <h3 className="font-semibold text-zinc-100">Fully white-label</h3>
            <p className="text-sm text-zinc-500">Your community, your branding. Each creator gets their own branded space.</p>
          </div>
          <div className="space-y-3">
            <div className="flex justify-center">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sandy-500 shadow-sm">
                <BoltIcon />
              </div>
            </div>
            <h3 className="font-semibold text-zinc-100">Performance-first</h3>
            <p className="text-sm text-zinc-500">WebP images, blurhash placeholders, edge CDN. Fast everywhere.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
