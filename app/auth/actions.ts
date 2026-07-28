'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE, DEMO_PASSWORD, findSeedUserByEmail } from '@/lib/auth/session'

export async function signIn(formData: FormData) {
  const next = (formData.get('next') as string) || '/c/bikes'
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // Dev/demo login: seed users share one password and get a plain session cookie
  const seedUser = findSeedUserByEmail(email)
  if (seedUser) {
    if (password !== DEMO_PASSWORD) {
      redirect(
        `/auth/sign-in?error=${encodeURIComponent('Incorrect email or password.')}&next=${encodeURIComponent(next)}`
      )
    }
    cookies().set(SESSION_COOKIE, seedUser.id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    redirect(next)
  }

  let errorMessage: string | null = null
  try {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    errorMessage = error?.message ?? null
  } catch {
    errorMessage = 'Sign-in is temporarily unavailable. Please try again shortly.'
  }

  if (errorMessage) {
    redirect(
      `/auth/sign-in?error=${encodeURIComponent(errorMessage)}&next=${encodeURIComponent(next)}`
    )
  }

  redirect(next)
}

export async function signUp(formData: FormData) {
  const next = (formData.get('next') as string) || '/c/bikes'

  let errorMessage: string | null = null
  try {
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      options: {
        data: { display_name: formData.get('display_name') as string },
      },
    })
    errorMessage = error?.message ?? null
  } catch {
    errorMessage = 'Auth service unreachable — sign-ups are unavailable right now.'
  }

  if (errorMessage) {
    redirect(
      `/auth/sign-up?error=${encodeURIComponent(errorMessage)}&next=${encodeURIComponent(next)}`
    )
  }

  redirect(
    `/auth/sign-in?next=${encodeURIComponent(next)}&message=${encodeURIComponent('Check your email to confirm your account.')}`
  )
}

export async function signOut() {
  cookies().delete(SESSION_COOKIE)
  try {
    const supabase = createClient()
    await supabase.auth.signOut()
  } catch {
    // Supabase unreachable — dev session already cleared
  }
  redirect('/')
}

export async function signInWithProvider(provider: 'google' | 'discord', next: string) {
  const supabase = createClient()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  })

  if (error) {
    redirect(`/auth/sign-in?error=${encodeURIComponent(error.message)}`)
  }

  if (data.url) {
    redirect(data.url)
  }
}
