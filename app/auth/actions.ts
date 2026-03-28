'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function signIn(formData: FormData) {
  const supabase = createClient()
  const next = (formData.get('next') as string) ?? '/dashboard'

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    redirect(
      `/auth/sign-in?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`
    )
  }

  redirect(next)
}

export async function signUp(formData: FormData) {
  const supabase = createClient()
  const next = (formData.get('next') as string) ?? '/dashboard'

  const { error } = await supabase.auth.signUp({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: { display_name: formData.get('display_name') as string },
    },
  })

  if (error) {
    redirect(
      `/auth/sign-up?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`
    )
  }

  redirect(
    `/auth/sign-in?next=${encodeURIComponent(next)}&message=${encodeURIComponent('Check your email to confirm your account.')}`
  )
}

export async function signOut() {
  const supabase = createClient()
  await supabase.auth.signOut()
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
