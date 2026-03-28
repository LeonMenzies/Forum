'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateTenant } from '@/lib/db/tenants'
import { addViewerByEmail, removeViewer } from '@/lib/db/users'
import type { FontFamily, BorderRadius, TenantVisibility } from '@/types'

export interface UpdateTenantSettingsInput {
  tenantId: string
  tenantSlug: string
  name: string
  description: string | null
  primary_color: string
  secondary_color: string
  font_family: FontFamily
  border_radius: BorderRadius
  visibility: TenantVisibility
  logo_url: string | null
  cover_image_url: string | null
}

export async function updateTenantSettingsAction(input: UpdateTenantSettingsInput): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  await updateTenant(input.tenantId, {
    name: input.name,
    description: input.description,
    primary_color: input.primary_color,
    secondary_color: input.secondary_color,
    font_family: input.font_family,
    border_radius: input.border_radius,
    visibility: input.visibility,
    logo_url: input.logo_url,
    cover_image_url: input.cover_image_url,
  })

  revalidatePath(`/c/${input.tenantSlug}`)
  revalidatePath(`/c/${input.tenantSlug}/settings`)
}

export async function addViewerAction(tenantId: string, tenantSlug: string, email: string): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  await addViewerByEmail(email, tenantId)

  revalidatePath(`/c/${tenantSlug}/settings`)
}

export async function removeViewerAction(tenantSlug: string, viewerUserId: string): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/sign-in')

  await removeViewer(viewerUserId)

  revalidatePath(`/c/${tenantSlug}/settings`)
}
