import React from 'react'

import type { TimelineBlock as Props } from '@/payload-types'

import { SectionHeader } from '@/components/SectionHeader'

/** Company history: years on a vertical rule, like readings logged over time */
export const TimelineBlock: React.FC<Props & { locale?: string }> = ({ title, intro, items, locale }) => {
  if (!items?.length) return null

  return (
    <section className="border-y border-border bg-paper py-20 md:py-28">
      <div className="container">
        <SectionHeader eyebrow={locale === 'en' ? 'Milestones' : 'Các cột mốc'} intro={intro} title={title} />
        <ol className="relative grid gap-px overflow-hidden rounded-sm border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <li className="relative bg-card p-7 md:p-8" data-reveal key={item.id ?? i}>
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-primary to-cyan" />
              <p className="figures font-mono text-3xl font-medium text-primary">{item.year}</p>
              <h3 className="mt-4 text-lg font-bold leading-snug">{item.title}</h3>
              {item.text && <p className="mt-2 leading-relaxed text-muted-foreground">{item.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
