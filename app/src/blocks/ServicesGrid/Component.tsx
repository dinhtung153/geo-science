import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { ArrowRight } from 'lucide-react'
import React from 'react'

import type { Service, ServicesGridBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'

export const ServicesGridBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  seeAllLabel,
  services: selected,
  limit,
  locale,
}) => {
  let services = (selected || []).filter((s): s is Service => typeof s === 'object')

  if (services.length === 0) {
    const payload = await getPayload({ config: configPromise })
    const result = await payload.find({
      collection: 'services',
      locale,
      depth: 1,
      limit: limit || 6,
      overrideAccess: false,
      sort: '_order',
      where: { showOnHome: { equals: true } },
    })
    services = result.docs
  }

  if (services.length === 0) return null

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-900 py-20 text-white md:py-28">
      <div aria-hidden className="bg-tech-grid absolute inset-0 -z-10 opacity-70" />
      <div className="container">
        <SectionHeader
          eyebrow={locale === 'en' ? 'Services' : 'Dịch vụ'}
          intro={intro}
          link={seeAllLabel ? { href: '/services', label: seeAllLabel } : null}
          title={title}
          tone="dark"
        />
        <ul className="grid gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 md:grid-cols-2">
          {services.slice(0, limit || 6).map((service, i) => (
            <li className="bg-navy-900" data-reveal key={service.id}>
              <Link
                className="group grid h-full grid-cols-[7.5rem_1fr] gap-5 p-5 transition-colors hover:bg-navy-700/60 sm:grid-cols-[10rem_1fr] md:p-6"
                href={`/services/${service.slug}`}
              >
                <div className="relative aspect-square overflow-hidden rounded-sm bg-navy-700">
                  {service.image && typeof service.image === 'object' && (
                    <Media
                      fill
                      imgClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      resource={service.image}
                      size="160px"
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-col">
                  <span className="label-mono text-cyan">{pad(i + 1)}</span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-white transition-colors group-hover:text-cyan md:text-lg">
                    {service.title}
                  </h3>
                  {service.excerpt && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">{service.excerpt}</p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-white/90 group-hover:text-cyan">
                    {locale === 'en' ? 'View details' : 'Xem chi tiết'}
                    <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
