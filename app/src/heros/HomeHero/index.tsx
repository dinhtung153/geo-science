import React from 'react'

import type { Page } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { MonitoringTrace } from './MonitoringTrace'

/** Registration marks drawn at the corners of the photo frame, like a survey drawing */
const CornerMarks: React.FC = () => (
  <>
    {[
      'left-0 top-0',
      'right-0 top-0 rotate-90',
      'bottom-0 right-0 rotate-180',
      'bottom-0 left-0 -rotate-90',
    ].map((pos) => (
      <span aria-hidden className={`absolute ${pos} size-6`} key={pos}>
        <span className="absolute left-0 top-0 h-px w-6 bg-cyan" />
        <span className="absolute left-0 top-0 h-6 w-px bg-cyan" />
      </span>
    ))}
  </>
)

/**
 * Home banner: navy panel with an engineering grid, headline and actions on the left, a framed
 * project photo on the right, then the key figures from Site settings on a white band that
 * overlaps the bottom edge.
 */
export const HomeHero: React.FC<Page['hero'] & { locale: Locale }> = async ({
  links,
  media,
  richText,
  showStats,
  locale,
}) => {
  const settings = await getCachedGlobal('site-settings', 1, locale)()
  const stats = showStats !== false ? settings.stats || [] : []
  const photo = media && typeof media === 'object' ? media : null

  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-navy-900 text-white">
        {/* Background: grid, a soft blue glow behind the photo and the sensor trace */}
        <div
          aria-hidden
          className="bg-tech-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />
        <div
          aria-hidden
          className="absolute -right-40 top-10 -z-10 size-[42rem] rounded-full bg-blue/25 blur-[120px]"
        />

        <div
          className={`container grid items-center gap-12 pt-14 md:pt-20 lg:grid-cols-12 lg:gap-10 pb-6 md:pb-10`}
        >
          <div className="lg:col-span-6 xl:col-span-6">
            {settings.slogan && (
              <p className="label-mono mb-6 flex items-center gap-3 text-cyan">
                <span aria-hidden className="relative flex size-2">
                  <span className="signal-ping absolute inline-flex size-full rounded-full bg-cyan" />
                  <span className="relative inline-flex size-2 rounded-full bg-cyan" />
                </span>
                {settings.slogan}
              </p>
            )}
            {richText && (
              <RichText
                className="hero-copy max-w-none"
                data={richText}
                enableGutter={false}
                enableProse={false}
              />
            )}
            {Array.isArray(links) && links.length > 0 && (
              <ul className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {links.map(({ link }, i) => (
                  <li key={i}>
                    <CMSLink
                      {...link}
                      appearance={i === 0 ? 'highlight' : 'outlineLight'}
                      className="w-full sm:w-auto"
                      size="lg"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {photo && (
            <div className="relative lg:col-span-6 xl:col-span-6">
              <div className="relative p-3 md:p-4">
                <CornerMarks />
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-navy-700">
                  <Media
                    fill
                    imgClassName="object-cover"
                    priority
                    resource={photo}
                    size="(min-width: 1024px) 50vw, 100vw"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent"
                  />
                  {photo.alt && (
                    <p className="label-mono absolute bottom-4 left-4 flex items-center gap-2 rounded-sm bg-navy-950/75 px-3 py-2 text-white/90 backdrop-blur-sm">
                      <span aria-hidden className="size-1.5 rounded-full bg-cyan" />
                      {photo.alt}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sensor trace along the bottom edge */}
        <div
          aria-hidden
          className={`relative h-14 text-cyan md:h-16 ${stats.length ? 'mb-16 md:mb-20' : ''}`}
        >
          <MonitoringTrace />
        </div>
      </section>
      {stats.length > 0 && (
        <div className="relative z-10">
          <div className="container">
            <dl className="-mt-24 grid grid-cols-2 border border-border bg-white text-heading shadow-[0_24px_60px_-30px_rgb(7_26_43/0.45)] md:-mt-28 lg:grid-cols-4 dark:bg-navy-900">
              {stats.map((stat, i) => (
                <div
                  className="flex flex-col-reverse gap-2 border-border p-5 max-lg:[&:nth-child(n+3)]:border-t max-lg:[&:nth-child(even)]:border-l sm:p-6 md:p-8 lg:border-l lg:first:border-l-0"
                  key={stat.id ?? i}
                >
                  <dt className="text-sm leading-snug text-muted-foreground">{stat.label}</dt>
                  <dd className="figures font-display text-4xl font-extrabold tracking-tight text-heading md:text-5xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>
  )
}
