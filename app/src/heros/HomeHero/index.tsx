import React from 'react'

import type { Page } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { MonitoringTrace } from './MonitoringTrace'

/** Home banner: full-width photo, headline and actions, then key figures plotted as a sensor trace */
export const HomeHero: React.FC<Page['hero'] & { locale: Locale }> = async ({
  links,
  media,
  richText,
  showStats,
  locale,
}) => {
  const settings = showStats !== false ? await getCachedGlobal('site-settings', 1, locale)() : null
  const stats = settings?.stats || []

  return (
    <section className="relative isolate bg-ink text-white">
      <div className="relative min-h-[34rem] md:min-h-[38rem]">
        {media && typeof media === 'object' && (
          <Media fill imgClassName="-z-10 object-cover" priority resource={media} />
        )}
        {/* Darken the left side so the headline stays legible on any photo */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />

        <div className="container flex min-h-[34rem] flex-col justify-center py-20 md:min-h-[38rem]">
          <div className="max-w-2xl">
            {richText && (
              <RichText
                className="hero-copy mb-8 max-w-none"
                data={richText}
                enableGutter={false}
                enableProse={false}
              />
            )}
            {Array.isArray(links) && links.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {links.map(({ link }, i) => (
                  <li key={i}>
                    <CMSLink
                      {...link}
                      appearance={i === 0 ? 'default' : 'outline'}
                      className={
                        i === 0
                          ? 'h-12 rounded-sm bg-signal px-6 text-base font-semibold text-ink hover:bg-signal/90'
                          : 'h-12 rounded-sm border-white/40 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white'
                      }
                      size="lg"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {stats.length > 0 && (
        <div className="relative border-t border-white/10 text-white">
          <MonitoringTrace />
          <dl className="container relative grid grid-cols-2 pt-14 md:grid-cols-4 md:pt-16">
            {stats.map((stat, i) => (
              <div
                className="flex flex-col-reverse border-white/10 pb-8 pt-2 pr-4 max-md:[&:nth-child(n+3)]:border-t md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0"
                key={stat.id ?? i}
              >
                <dt className="mt-1 text-sm text-white/70">{stat.label}</dt>
                <dd className="figures font-display text-5xl font-semibold text-white md:text-6xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
