'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import { updateTenantSettingsAction, addViewerAction, removeViewerAction } from '@/app/c/[tenant]/settings/actions'
import type { Tenant, UserProfile, FontFamily, BorderRadius, TenantVisibility } from '@/types'

interface TenantSettingsFormProps {
  tenant: Tenant
  viewers: UserProfile[]
}

const FONT_OPTIONS: { value: FontFamily; label: string; sample: string }[] = [
  { value: 'system',    label: 'System',    sample: 'system-ui, -apple-system, sans-serif' },
  { value: 'humanist',  label: 'Humanist',  sample: '"Trebuchet MS", Gill Sans, sans-serif' },
  { value: 'geometric', label: 'Geometric', sample: 'Futura, "Century Gothic", sans-serif' },
  { value: 'serif',     label: 'Serif',     sample: 'Georgia, "Times New Roman", serif' },
  { value: 'mono',      label: 'Mono',      sample: '"Courier New", monospace' },
]

const RADIUS_OPTIONS: { value: BorderRadius; label: string; px: string }[] = [
  { value: 'none', label: 'Sharp',    px: '0px' },
  { value: 'sm',   label: 'Subtle',   px: '4px' },
  { value: 'md',   label: 'Rounded',  px: '8px' },
  { value: 'lg',   label: 'Soft',     px: '12px' },
  { value: 'xl',   label: 'Large',    px: '16px' },
  { value: 'full', label: 'Pill',     px: '9999px' },
]

export function TenantSettingsForm({ tenant, viewers: initialViewers }: TenantSettingsFormProps) {
  // Theme state (drives live preview)
  const [name, setName] = useState(tenant.name)
  const [description, setDescription] = useState(tenant.description ?? '')
  const [primaryColor, setPrimaryColor] = useState(tenant.primary_color)
  const [secondaryColor, setSecondaryColor] = useState(tenant.secondary_color)
  const [fontFamily, setFontFamily] = useState<FontFamily>(tenant.font_family)
  const [borderRadius, setBorderRadius] = useState<BorderRadius>(tenant.border_radius)
  const [visibility, setVisibility] = useState<TenantVisibility>(tenant.visibility)
  const [logoUrl, setLogoUrl] = useState(tenant.logo_url ?? '')
  const [coverUrl, setCoverUrl] = useState(tenant.cover_image_url ?? '')

  // Viewer management
  const [viewers, setViewers] = useState<UserProfile[]>(initialViewers)
  const [viewerEmail, setViewerEmail] = useState('')
  const [viewerError, setViewerError] = useState<string | null>(null)

  // Submission state
  const [isPending, startTransition] = useTransition()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const fontSample = FONT_OPTIONS.find((f) => f.value === fontFamily)?.sample ?? ''
  const radiusPx = RADIUS_OPTIONS.find((r) => r.value === borderRadius)?.px ?? '8px'

  const previewStyle = {
    '--color-primary': primaryColor,
    '--color-secondary': secondaryColor,
    '--radius': radiusPx,
    fontFamily: fontSample,
  } as React.CSSProperties

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaveError(null)
    setSaveSuccess(false)
    startTransition(async () => {
      try {
        await updateTenantSettingsAction({
          tenantId: tenant.id,
          tenantSlug: tenant.slug,
          name,
          description: description || null,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          font_family: fontFamily,
          border_radius: borderRadius,
          visibility,
          logo_url: logoUrl || null,
          cover_image_url: coverUrl || null,
        })
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Failed to save settings')
      }
    })
  }

  function handleAddViewer(e: React.FormEvent) {
    e.preventDefault()
    if (!viewerEmail.trim()) return
    setViewerError(null)
    startTransition(async () => {
      try {
        await addViewerAction(tenant.id, tenant.slug, viewerEmail.trim())
        setViewerEmail('')
        // Optimistically update (real list refreshes via revalidatePath)
      } catch (err) {
        setViewerError(err instanceof Error ? err.message : 'Failed to add viewer')
      }
    })
  }

  function handleRemoveViewer(userId: string) {
    startTransition(async () => {
      try {
        await removeViewerAction(tenant.slug, userId)
        setViewers((prev) => prev.filter((v) => v.id !== userId))
      } catch {
        // silently fail — page will stay in sync on next load
      }
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
      {/* ── Form ── */}
      <form onSubmit={handleSave} className="lg:col-span-3 space-y-10">

        {/* Branding */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Branding</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Community name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-[--color-primary] focus:border-transparent resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Visibility</label>
              <div className="flex gap-3">
                {(['public', 'invite_only'] as TenantVisibility[]).map((v) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="visibility"
                      value={v}
                      checked={visibility === v}
                      onChange={() => setVisibility(v)}
                      className="accent-[--color-primary]"
                    />
                    <span className="text-sm text-zinc-300 capitalize">{v === 'invite_only' ? 'Invite only' : 'Public'}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Appearance</h2>
          <div className="space-y-5">
            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Primary color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-10 rounded-theme cursor-pointer bg-transparent border border-zinc-700 p-0.5"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => {
                      if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setPrimaryColor(e.target.value)
                    }}
                    maxLength={7}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">Secondary color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-10 h-10 rounded-theme cursor-pointer bg-transparent border border-zinc-700 p-0.5"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => {
                      if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setSecondaryColor(e.target.value)
                    }}
                    maxLength={7}
                    className="flex-1 bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                  />
                </div>
              </div>
            </div>

            {/* Font */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Font family</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FONT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFontFamily(opt.value)}
                    className={`px-3 py-2.5 rounded-theme border text-left transition-colors ${
                      fontFamily === opt.value
                        ? 'border-[--color-primary] bg-[--color-primary]/10 text-zinc-100'
                        : 'border-zinc-700 hover:border-zinc-500 text-zinc-400'
                    }`}
                  >
                    <span className="block text-sm font-medium" style={{ fontFamily: opt.sample }}>
                      {opt.label}
                    </span>
                    <span className="block text-xs text-zinc-500 mt-0.5 font-sans" style={{ fontFamily: opt.sample }}>
                      Aa Bb Cc 123
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Border radius */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Corner style</label>
              <div className="flex flex-wrap gap-2">
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBorderRadius(opt.value)}
                    className={`px-3 py-2 border text-sm transition-colors flex items-center gap-2 ${
                      borderRadius === opt.value
                        ? 'border-[--color-primary] bg-[--color-primary]/10 text-zinc-100'
                        : 'border-zinc-700 hover:border-zinc-500 text-zinc-400'
                    }`}
                    style={{ borderRadius: opt.px }}
                  >
                    <span
                      className="w-5 h-5 border-2 border-current flex-shrink-0"
                      style={{ borderRadius: opt.px }}
                    />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Logo & Cover */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Logo &amp; Cover</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Logo URL</label>
              <div className="flex items-center gap-3">
                {logoUrl && (
                  <Image src={logoUrl} alt="Logo preview" width={36} height={36} className="rounded-theme object-cover" />
                )}
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">Direct upload coming soon — paste an image URL for now.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Cover image URL</label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
              />
            </div>
          </div>
        </section>

        {/* Save */}
        {saveError && (
          <p className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded-theme px-4 py-3">{saveError}</p>
        )}
        {saveSuccess && (
          <p className="text-sm text-green-400 bg-green-900/20 border border-green-800 rounded-theme px-4 py-3">Settings saved.</p>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="px-5 py-2.5 bg-[--color-primary] hover:bg-[--color-secondary] text-white text-sm font-medium rounded-theme transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {/* ── Right column: Live preview + Viewers ── */}
      <div className="lg:col-span-2 space-y-8">

        {/* Live Preview */}
        <div className="sticky top-20">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Preview</h2>
          <div
            className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950"
            style={previewStyle}
          >
            {/* Mini header */}
            <div className="h-10 bg-zinc-950/80 backdrop-blur-sm border-b border-zinc-800 flex items-center px-3 gap-2">
              {logoUrl ? (
                <Image src={logoUrl} alt="Logo" width={20} height={20} className="rounded-theme object-cover" />
              ) : (
                <div
                  className="w-5 h-5 rounded-theme flex items-center justify-center text-white text-[10px] font-bold"
                  style={{ backgroundColor: primaryColor }}
                >
                  {name[0] ?? 'B'}
                </div>
              )}
              <span className="text-xs font-semibold text-zinc-100 truncate">{name || 'Community Name'}</span>
              <div className="ml-auto flex items-center gap-1">
                <div
                  className="h-5 px-2 rounded-theme text-[10px] text-white flex items-center font-medium"
                  style={{ backgroundColor: primaryColor }}
                >
                  + New
                </div>
              </div>
            </div>

            {/* Mock build cards */}
            <div className="p-3 grid grid-cols-2 gap-2">
              {['Road Build', 'Gravel Rig'].map((title, i) => (
                <div key={i} className="rounded-theme overflow-hidden bg-zinc-900 border border-zinc-800">
                  <div className="aspect-[4/3] bg-zinc-800 relative">
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                    />
                    <div className="absolute bottom-1.5 left-1.5">
                      <span
                        className="text-[9px] font-medium px-1.5 py-0.5 rounded-theme text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        active
                      </span>
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-[11px] font-medium text-zinc-100 leading-tight truncate">{title}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">3 updates</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Viewers management */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Viewer accounts</h2>
          <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
            Viewers are scoped accounts — they can only access this community and cannot create tenants of their own.
          </p>

          <form onSubmit={handleAddViewer} className="flex gap-2 mb-4">
            <input
              type="email"
              value={viewerEmail}
              onChange={(e) => setViewerEmail(e.target.value)}
              placeholder="viewer@example.com"
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-theme px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-[--color-primary]"
            />
            <button
              type="submit"
              disabled={isPending || !viewerEmail.trim()}
              className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-sm font-medium rounded-theme transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              Add viewer
            </button>
          </form>

          {viewerError && (
            <p className="text-sm text-red-400 mb-3">{viewerError}</p>
          )}

          {viewers.length > 0 ? (
            <ul className="space-y-2">
              {viewers.map((viewer) => (
                <li key={viewer.id} className="flex items-center justify-between bg-zinc-900 rounded-theme px-3 py-2.5 border border-zinc-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-medium text-zinc-300 flex-shrink-0">
                      {(viewer.display_name ?? viewer.email)[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-zinc-100 truncate">{viewer.display_name ?? viewer.email}</p>
                      <p className="text-xs text-zinc-500 truncate">{viewer.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveViewer(viewer.id)}
                    disabled={isPending}
                    className="ml-3 text-xs text-zinc-500 hover:text-red-400 transition-colors disabled:opacity-50 flex-shrink-0"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">No viewers yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
