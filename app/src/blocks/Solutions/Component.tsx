import { ArrowUpRight } from 'lucide-react'
import React from 'react'

import type { SolutionsBlock as Props } from '@/payload-types'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { cn } from '@/utilities/ui'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Solution cards. "image": photo, index number, title, text and a link arrow.
 * "numbered": text-only cards on a ruled grid (used for core values).
 */
export const SolutionsBlock: React.FC<Props> = ({ eyebrow, title, intro, items, style }) => {
  if (!items?.length) return null

  if (style === 'numbered') {
    return (
      <section className="py-20 md:py-28">
        <div className="container">
          <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
          <ol className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, i) => (
              <li className="border-b border-r border-border bg-card p-7 md:p-8" data-reveal key={item.id ?? i}>
                <span className="label-mono text-cyan-text">{pad(i + 1)}</span>
                <h3 className="mt-6 text-xl font-bold">{item.title}</h3>
                {item.text && <p className="mt-3 leading-relaxed text-muted-foreground">{item.text}</p>}
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-tech-grid-light bg-paper py-20 md:py-28">
      <div className="container">
        <SectionHeader eyebrow={eyebrow} title={title} intro={intro} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {items.map((item, i) => {
            const image = item.image && typeof item.image === 'object' ? item.image : null
            const body = (
              <>
                <div className="relative aspect-[16/10] overflow-hidden bg-navy-700">
                  {image && (
                    <Media
                      fill
                      imgClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      resource={image}
                      size="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  )}
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />
                  <span className="label-mono absolute left-4 top-4 rounded-sm bg-white/95 px-2 py-1 text-ink">{pad(i + 1)}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="flex items-start justify-between gap-4 text-lg font-bold leading-snug text-heading transition-colors group-hover:text-primary">
                    <span>{item.title}</span>
                    {item.url && (
                      <ArrowUpRight
                        aria-hidden
                        className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-[transform,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                      />
                    )}
                  </h3>
                  {item.text && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{item.text}</p>}
                </div>
              </>
            )
            const cardClass = cn(
              'group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-card transition-[border-color,box-shadow] duration-200',
              item.url && 'hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgb(16_42_67/0.35)]',
            )
            return (
              <li data-reveal key={item.id ?? i}>
                {item.url ? (
                  <Link className={cardClass} href={item.url}>
                    {body}
                  </Link>
                ) : (
                  <div className={cardClass}>{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
