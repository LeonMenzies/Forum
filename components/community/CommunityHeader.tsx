import Image from 'next/image'
import Link from 'next/link'
import { Tenant } from '@/types'
import { signOut } from '@/app/auth/actions'

interface HeaderUser {
  id: string
  email?: string | null
  user_metadata?: {
    display_name?: string
    avatar_url?: string
  }
}

interface CommunityHeaderProps {
  tenant: Tenant
  user: HeaderUser | null
  isOwner?: boolean
}

export function CommunityHeader({ tenant, user, isOwner = false }: CommunityHeaderProps) {
  return (
    <header className="border-b border-zinc-800/60 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo + name */}
        <Link href={`/c/${tenant.slug}`} className="flex items-center gap-3">
          {tenant.logo_url ? (
            <Image
              src={tenant.logo_url}
              alt={tenant.name}
              width={28}
              height={28}
              className="rounded-theme"
            />
          ) : (
            <div
              className="w-7 h-7 rounded-theme flex items-center justify-center text-zinc-950 text-xs font-bold"
              style={{ backgroundColor: tenant.primary_color }}
            >
              {tenant.name[0]}
            </div>
          )}
          <span className="font-semibold text-zinc-100">{tenant.name}</span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          <Link
            href={`/c/${tenant.slug}`}
            className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            Builds
          </Link>

          {user ? (
            <>
              {isOwner && (
                <Link
                  href={`/c/${tenant.slug}/settings`}
                  className="px-2 py-1.5 text-sm text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-zinc-800 transition-colors"
                  title="Community settings"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M7.84 1.804A1 1 0 0 1 8.82 1h2.36a1 1 0 0 1 .98.804l.331 1.652a6.993 6.993 0 0 1 1.929 1.115l1.598-.54a1 1 0 0 1 1.186.447l1.18 2.044a1 1 0 0 1-.205 1.251l-1.267 1.113a7.047 7.047 0 0 1 0 2.228l1.267 1.113a1 1 0 0 1 .206 1.25l-1.18 2.045a1 1 0 0 1-1.187.447l-1.598-.54a6.993 6.993 0 0 1-1.929 1.115l-.33 1.652a1 1 0 0 1-.98.804H8.82a1 1 0 0 1-.98-.804l-.331-1.652a6.993 6.993 0 0 1-1.929-1.115l-1.598.54a1 1 0 0 1-1.186-.447l-1.18-2.044a1 1 0 0 1 .205-1.251l1.267-1.114a7.05 7.05 0 0 1 0-2.227L1.821 7.773a1 1 0 0 1-.206-1.25l1.18-2.045a1 1 0 0 1 1.187-.447l1.598.54A6.992 6.992 0 0 1 7.51 3.456l.33-1.652ZM10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" clipRule="evenodd" />
                  </svg>
                </Link>
              )}
              <Link
                href={`/c/${tenant.slug}/build/new`}
                className="px-3 py-1.5 text-sm font-semibold text-zinc-950 rounded-theme transition-all hover:opacity-90 hover:shadow-md"
                style={{ backgroundColor: tenant.primary_color }}
              >
                + New Build
              </Link>
              <form action={signOut} className="ml-1">
                <button
                  type="submit"
                  className="w-8 h-8 rounded-full overflow-hidden border border-zinc-700 hover:border-zinc-500 transition-colors flex items-center justify-center"
                  title="Sign out"
                >
                  {user.user_metadata?.avatar_url ? (
                    <Image
                      src={user.user_metadata.avatar_url as string}
                      alt="Avatar"
                      width={32}
                      height={32}
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-xs font-medium text-zinc-300">
                      {((user.user_metadata?.display_name as string) ?? user.email ?? 'U')[0].toUpperCase()}
                    </span>
                  )}
                </button>
              </form>
            </>
          ) : (
            <Link
              href={`/auth/sign-in?next=/c/${tenant.slug}`}
              className="px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
