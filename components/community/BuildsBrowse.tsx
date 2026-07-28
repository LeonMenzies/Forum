'use client'

import { useState } from 'react'
import { Build, BuildCategory } from '@/types'
import { BuildCard } from '@/components/build/BuildCard'

const CATEGORIES: { value: BuildCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'bike', label: 'Bikes' },
  { value: 'car', label: 'Cars' },
  { value: 'moto', label: 'Motos' },
  { value: '3d_print', label: '3D Prints' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'other', label: 'Other' },
]

interface BuildsBrowseProps {
  builds: Build[]
  tenantSlug: string
  enabledCategories: BuildCategory[]
}

export function BuildsBrowse({ builds, tenantSlug, enabledCategories }: BuildsBrowseProps) {
  const [activeCategory, setActiveCategory] = useState<BuildCategory | 'all'>('all')
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const visibleCategories = CATEGORIES.filter(
    (c) => c.value === 'all' || enabledCategories.includes(c.value as BuildCategory)
  )

  const filtered = builds.filter((b) => {
    if (activeCategory !== 'all' && b.category !== activeCategory) return false
    if (activeTag && !b.tags?.some((t) => t.tag === activeTag)) return false
    return true
  })

  // Collect all tags from builds
  const allTags = Array.from(
    new Set(builds.flatMap((b) => b.tags?.map((t) => t.tag) ?? []))
  ).sort()

  return (
    <div>
      {/* Category filter */}
      <div className="flex items-center gap-1 flex-wrap mb-6">
        {visibleCategories.map((c) => (
          <button
            key={c.value}
            onClick={() => setActiveCategory(c.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === c.value
                ? 'bg-[--color-primary] text-zinc-950 font-semibold shadow-sm'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mb-8">
          <span className="text-xs text-zinc-500 mr-1">Filter by tag:</span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`px-2.5 py-0.5 rounded-full text-xs transition-colors border ${
                activeTag === tag
                  ? 'border-[--color-primary] text-[--color-primary]'
                  : 'border-zinc-700 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <p>No builds found for this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((build) => (
            <BuildCard key={build.id} build={build} tenantSlug={tenantSlug} />
          ))}
        </div>
      )}
    </div>
  )
}
