'use client'
import React, { useState } from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

/** Main image with a thumbnail strip; clicking a thumbnail swaps the main image */
export const ProductGallery: React.FC<{ images: MediaType[]; title: string; viewImageLabel: string }> = ({
  images,
  title,
  viewImageLabel,
}) => {
  const [active, setActive] = useState(0)
  const current = images[active]

  if (!current) return <div className="aspect-square border border-border bg-white" />

  return (
    <div>
      <div className="relative aspect-square border border-border bg-white">
        <Media
          alt={current.alt || title}
          fill
          imgClassName="object-contain p-8"
          priority
          resource={current}
          size="(min-width: 1024px) 45vw, 100vw"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                aria-label={viewImageLabel.replace('{n}', String(i + 1))}
                aria-pressed={i === active}
                className={cn(
                  'relative block aspect-square w-full border bg-white',
                  i === active ? 'border-primary' : 'border-border hover:border-steel',
                )}
                onClick={() => setActive(i)}
                type="button"
              >
                <Media fill imgClassName="object-contain p-1" resource={image} size="96px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
