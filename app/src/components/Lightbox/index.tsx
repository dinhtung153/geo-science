'use client'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

type Labels = { open: string; close: string; previous: string; next: string }

/**
 * Photo grid that opens a full-screen viewer (native <dialog>: Escape closes, focus returns).
 * Arrow keys move between photos.
 */
export const GalleryGrid: React.FC<{ images: MediaType[]; title: string; labels: Labels; className?: string }> = ({
  images,
  title,
  labels,
  className,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)

  const open = (i: number) => {
    setIndex(i)
    dialogRef.current?.showModal()
  }
  const close = () => dialogRef.current?.close()
  const step = useCallback((d: number) => setIndex((i) => (i + d + images.length) % images.length), [images.length])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    dialog.addEventListener('keydown', onKey)
    return () => dialog.removeEventListener('keydown', onKey)
  }, [step])

  if (!images.length) return null
  const current = images[index]

  return (
    <>
      <ul className={cn('grid grid-cols-2 gap-3 md:grid-cols-3', className)}>
        {images.map((image, i) => (
          <li key={image.id}>
            <button
              aria-label={`${labels.open} ${i + 1}: ${image.alt || title}`}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-sm bg-muted"
              onClick={() => open(i)}
              type="button"
            >
              <Media fill imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.04]" resource={image} size="(min-width: 768px) 33vw, 50vw" />
              <span aria-hidden className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-sm bg-navy-950/70 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand className="size-4" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        aria-label={title}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-navy-950/90"
        onClick={(e) => e.target === e.currentTarget && close()}
        ref={dialogRef}
      >
        <div className="flex h-full flex-col p-4 md:p-8" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="flex items-center justify-between text-white">
            <p className="label-mono figures text-white/80">
              {index + 1} / {images.length}
            </p>
            <button aria-label={labels.close} className="flex size-11 items-center justify-center rounded-sm hover:bg-white/10" onClick={close} type="button">
              <X className="size-6" />
            </button>
          </div>
          <div className="relative mt-4 flex-1">
            {current && <Media alt={current.alt || title} fill imgClassName="object-contain" resource={current} size="100vw" />}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex justify-center gap-3">
              <button aria-label={labels.previous} className="flex size-12 items-center justify-center rounded-sm bg-white/10 text-white hover:bg-white/20" onClick={() => step(-1)} type="button">
                <ChevronLeft className="size-6" />
              </button>
              <button aria-label={labels.next} className="flex size-12 items-center justify-center rounded-sm bg-white/10 text-white hover:bg-white/20" onClick={() => step(1)} type="button">
                <ChevronRight className="size-6" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
