import configPromise from '@payload-config'
import { getPayload } from 'payload'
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

  return (
    <section className="py-20 md:py-24">
      <div className="container">
        <SectionHeader
          intro={intro}
          link={seeAllLabel ? { href: '/services', label: seeAllLabel } : null}
          title={title}
        />
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, limit || 6).map((service) => (
            <li key={service.id}>
              <Link className="group block" href={`/services/${service.slug}`}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted">
                  {service.image && typeof service.image === 'object' && (
                    <Media
                      fill
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      resource={service.image}
                      size="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  )}
                </div>
                <h3 className="mt-4 text-lg font-semibold leading-snug group-hover:text-primary">
                  {service.title}
                </h3>
                {service.excerpt && (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {service.excerpt}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
