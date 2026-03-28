import Link from 'next/link'
import { signUp } from '@/app/auth/actions'

interface PageProps {
  searchParams: { next?: string; error?: string }
}

export default function SignUpPage({ searchParams }: PageProps) {
  const next = searchParams.next ?? '/dashboard'

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="text-xl font-bold text-zinc-100 hover:text-zinc-300 transition-colors">
            BuildLog
          </Link>
          <p className="text-zinc-400 text-sm mt-2">Create your account</p>
        </div>

        {/* Error */}
        {searchParams.error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-red-950 border border-red-800 text-red-300 text-sm">
            {searchParams.error}
          </div>
        )}

        {/* OAuth */}
        <div className="space-y-2 mb-6">
          <button
            disabled
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-zinc-900 text-zinc-600 text-sm font-medium border border-zinc-800 cursor-not-allowed"
          >
            <GoogleIcon />
            Continue with Google
            <span className="ml-auto text-xs text-zinc-700 font-normal">Soon</span>
          </button>
          <button
            disabled
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-zinc-900 text-zinc-600 text-sm font-medium border border-zinc-800 cursor-not-allowed"
          >
            <DiscordIcon />
            Continue with Discord
            <span className="ml-auto text-xs text-zinc-700 font-normal">Soon</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-zinc-950 px-3 text-zinc-500">or sign up with email</span>
          </div>
        </div>

        {/* Email form */}
        <form action={signUp} className="space-y-4">
          <input type="hidden" name="next" value={next} />

          <div>
            <label htmlFor="display_name" className="block text-sm text-zinc-300 mb-1.5">
              Display name
            </label>
            <input
              id="display_name"
              name="display_name"
              type="text"
              required
              maxLength={50}
              autoComplete="name"
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-sandy-500 focus:ring-1 focus:ring-sandy-500/50 transition-colors"
              placeholder="Alex Vance"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-sandy-500 focus:ring-1 focus:ring-sandy-500/50 transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-zinc-300 mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-sandy-500 focus:ring-1 focus:ring-sandy-500/50 transition-colors"
              placeholder="At least 8 characters"
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 rounded-lg bg-sandy-500 hover:bg-sandy-600 text-zinc-950 text-sm font-semibold transition-colors shadow-md shadow-sandy-700/20"
          >
            Create account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Already have an account?{' '}
          <Link
            href={`/auth/sign-in?next=${encodeURIComponent(next)}`}
            className="text-sandy-400 hover:text-sandy-300 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972a6.033 6.033 0 110-12.064c1.498 0 2.866.549 3.921 1.453l2.814-2.814A9.969 9.969 0 0012.545 2C7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z" />
    </svg>
  )
}

function DiscordIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" />
    </svg>
  )
}
