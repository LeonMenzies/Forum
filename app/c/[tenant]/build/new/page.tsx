import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getTenant } from '@/lib/db/tenants'
import { BuildCategory, BuildVisibility } from '@/types'
import { createBuildAction } from './actions'

const CATEGORY_LABELS: Record<BuildCategory, string> = {
  bike: 'Bike',
  car: 'Car',
  moto: 'Motorcycle',
  '3d_print': '3D Print',
  electronics: 'Electronics',
  other: 'Other',
}

const VISIBILITY_OPTIONS: { value: BuildVisibility; label: string; description: string }[] = [
  { value: 'public', label: 'Public', description: 'Visible to everyone in this community' },
  { value: 'unlisted', label: 'Unlisted', description: 'Accessible via direct link only' },
  { value: 'private', label: 'Private', description: 'Only visible to you' },
]

interface PageProps {
  params: { tenant: string }
}

export default async function NewBuildPage({ params }: PageProps) {
  const tenant = await getTenant(params.tenant)
  if (!tenant) notFound()

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back nav */}
      <Link
        href={`/c/${params.tenant}`}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 mb-8 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All builds
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-100">Start a new build</h1>
        <p className="text-zinc-400 mt-1 text-sm">Document your project from day one.</p>
      </div>

      <form action={createBuildAction} className="space-y-6">
        <input type="hidden" name="tenant_id" value={tenant.id} />
        <input type="hidden" name="tenant_slug" value={tenant.slug} />

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-zinc-300 mb-1.5">
            Build title <span className="text-red-400">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            maxLength={120}
            autoFocus
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-[--color-secondary] focus:ring-1 focus:ring-[--color-secondary]/40 transition-colors"
            placeholder="e.g. 1987 Bianchi Trofeo Restoration"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-zinc-300 mb-1.5">
            Description{' '}
            <span className="text-zinc-500 font-normal">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            maxLength={500}
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-[--color-secondary] focus:ring-1 focus:ring-[--color-secondary]/40 transition-colors resize-none"
            placeholder="A short summary of what you're building..."
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-zinc-300 mb-1.5">
            Category <span className="text-red-400">*</span>
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue=""
            className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:border-[--color-secondary] focus:ring-1 focus:ring-[--color-secondary]/40 transition-colors"
          >
            <option value="" disabled>
              Select a category
            </option>
            {tenant.enabled_categories.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        {/* Visibility */}
        <div>
          <span className="block text-sm font-medium text-zinc-300 mb-2">Visibility</span>
          <div className="space-y-2">
            {VISIBILITY_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-start gap-3 p-3 rounded-lg border border-zinc-700 cursor-pointer hover:border-zinc-600 transition-colors has-[:checked]:border-[--color-secondary] has-[:checked]:bg-zinc-900/50"
              >
                <input
                  type="radio"
                  name="visibility"
                  value={opt.value}
                  defaultChecked={opt.value === 'public'}
                  style={{ accentColor: 'var(--color-secondary)' }}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-sm font-medium text-zinc-100">{opt.label}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{opt.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors hover:opacity-90 shadow-md"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Create build
          </button>
          <Link
            href={`/c/${params.tenant}`}
            className="px-4 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-200 text-sm transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
