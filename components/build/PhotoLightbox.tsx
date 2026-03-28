'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { BuildEntryPhoto } from '@/types'

interface PhotoLightboxProps {
  photos: BuildEntryPhoto[]
  initialIndex: number
  onClose: () => void
}

export function PhotoLightbox({ photos, initialIndex, onClose }: PhotoLightboxProps) {
  const [index, setIndex] = useState(initialIndex)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % photos.length)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [photos.length, onClose])

  const photo = photos[index]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
      onClick={onClose}
    >
      {/* Close */}
      <button
        className="absolute top-4 right-4 text-zinc-400 hover:text-white z-10 p-2"
        onClick={onClose}
        aria-label="Close"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Prev */}
      {photos.length > 1 && (
        <button
          className="absolute left-4 text-zinc-400 hover:text-white z-10 p-2"
          onClick={(e) => { e.stopPropagation(); setIndex((i) => (i - 1 + photos.length) % photos.length) }}
          aria-label="Previous photo"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* Image */}
      <div className="relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center px-16" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-full h-full">
          <Image
            src={photo.storage_url}
            alt={photo.caption ?? `Photo ${index + 1}`}
            fill
            className="object-contain"
            sizes="100vw"
          />
        </div>
      </div>

      {/* Next */}
      {photos.length > 1 && (
        <button
          className="absolute right-4 text-zinc-400 hover:text-white z-10 p-2"
          onClick={(e) => { e.stopPropagation(); setIndex((i) => (i + 1) % photos.length) }}
          aria-label="Next photo"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Caption + counter */}
      <div className="absolute bottom-6 inset-x-0 text-center text-sm text-zinc-400">
        {photo.caption && <p className="mb-1">{photo.caption}</p>}
        <p>{index + 1} / {photos.length}</p>
      </div>
    </div>
  )
}
