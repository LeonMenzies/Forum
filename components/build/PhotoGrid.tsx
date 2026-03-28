'use client'

import Image from 'next/image'
import { useState } from 'react'
import { BuildEntryPhoto } from '@/types'
import { PhotoLightbox } from './PhotoLightbox'

interface PhotoGridProps {
  photos: BuildEntryPhoto[]
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (photos.length === 0) return null

  const gridClass =
    photos.length === 1
      ? 'grid-cols-1'
      : photos.length === 2
      ? 'grid-cols-2'
      : 'grid-cols-3'

  return (
    <>
      <div className={`grid ${gridClass} gap-1.5 mt-4`}>
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            onClick={() => setLightboxIndex(index)}
            className="relative aspect-square overflow-hidden rounded-lg bg-zinc-800 hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary]"
          >
            <Image
              src={photo.storage_url}
              alt={photo.caption ?? `Photo ${index + 1}`}
              fill
              sizes="(max-width: 640px) 33vw, 20vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={photos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  )
}
