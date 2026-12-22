import React from 'react'

import type { KeyFiguresBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { SectionHeader } from '@/components/SectionHeader'
import { getCachedGlobal } from '@/utilities/getGlobals'

/** The key figures from Site settings, as a quiet row on inner pages */
export const KeyFiguresBlock: React.FC<Props & { locale?: Locale }> = async ({ title, intro, locale }) => {
  const settings = await getCachedGlobal('site-settings', 1, locale)()
  const stats = settings.stats || []
  if (stats.length === 0) return null

  return (
    <section className="py-16 md:py-20">
      <div className="container">
        <SectionHeader intro={intro} title={title} />
        <dl className="grid grid-cols-2 overflow-hidden rounded-sm border border-border bg-card md:grid-cols-4" data-reveal>
          {stats.map((stat, i) => (
            <div className="flex flex-col-reverse gap-2 border-border p-6 max-md:[&:nth-child(n+3)]:border-t max-md:[&:nth-child(even)]:border-l md:p-8 md:border-l md:first:border-l-0" key={stat.id ?? i}>
              <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="figures font-display text-4xl font-extrabold text-heading md:text-5xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
