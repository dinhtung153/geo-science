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
    <section className="py-16">
      <div className="container">
        <SectionHeader intro={intro} title={title} />
        <dl className="grid grid-cols-2 border-t border-border md:grid-cols-4">
          {stats.map((stat, i) => (
            <div className="flex flex-col-reverse border-b border-border py-6 pr-4 md:border-b-0" key={stat.id ?? i}>
              <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="figures font-display text-5xl font-semibold text-primary">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
