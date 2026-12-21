import React from 'react'

import type { TimelineBlock as Props } from '@/payload-types'

import { SectionHeader } from '@/components/SectionHeader'

/** Company history: years on a vertical rule, like readings logged over time */
export const TimelineBlock: React.FC<Props> = ({ title, intro, items }) => {
  if (!items?.length) return null

  return (
    <section className="border-y border-border bg-card py-16 md:py-20">
      <div className="container">
        <SectionHeader intro={intro} title={title} />
        <ol className="relative max-w-3xl border-l-2 border-grid">
          {items.map((item, i) => (
            <li className="relative pb-10 pl-8 last:pb-0 md:pl-12" key={item.id ?? i}>
              <span aria-hidden className="absolute -left-[7px] top-2 size-3 rounded-full border-2 border-card bg-signal" />
              <p className="figures font-display text-3xl font-semibold text-primary">{item.year}</p>
              <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
              {item.text && <p className="mt-2 leading-relaxed text-muted-foreground">{item.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
