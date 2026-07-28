'use server'

import { getSessionUser } from '@/lib/auth/session'
import { createBuild } from '@/lib/db/builds'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { BuildCategory, BuildVisibility } from '@/types'

export async function createBuildAction(formData: FormData) {
  const user = await getSessionUser()
  if (!user) {
    redirect('/auth/sign-in')
  }

  const tenantId = formData.get('tenant_id') as string
  const tenantSlug = formData.get('tenant_slug') as string
  const title = (formData.get('title') as string).trim()
  const description = (formData.get('description') as string)?.trim() || null
  const category = formData.get('category') as BuildCategory
  const visibility = (formData.get('visibility') as BuildVisibility) ?? 'public'

  const build = await createBuild({
    tenant_id: tenantId,
    user_id: user.id,
    title,
    description,
    category,
    visibility,
  })

  revalidatePath(`/c/${tenantSlug}`)
  redirect(`/c/${tenantSlug}/build/${build.id}`)
}
