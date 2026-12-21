import type { Metadata } from 'next'
import React from 'react'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'

type Args = { params: Promise<{ locale: string }> }

export default async function ServicesPage({ params }: Args) {
  const { locale: l } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const payload = await getPayloadClient()
  const { docs: services } = await payload.find({
    collection: 'services',
    locale,
    depth: 1,
    limit: 100,
    pagination: false,
    overrideAccess: false,
    sort: '_order',
  })

  return (
    <>
      <PageHeader crumbs={[{ label: t.home, href: '/' }, { label: t.services }]} title={t.services} />
      <div className="container py-12 lg:py-16">
        <ul className="divide-y divide-border border-y border-border">
          {services.map((service) => (
            <li key={service.id}>
              <Link className="group grid gap-6 py-8 md:grid-cols-[18rem_1fr] md:items-center" href={`/services/${service.slug}`}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted">
                  {service.image && typeof service.image === 'object' && (
                    <Media fill imgClassName="object-cover" resource={service.image} size="(min-width: 768px) 288px, 100vw" />
                  )}
                </div>
                <div className="max-w-2xl">
                  <h2 className="font-display text-3xl font-semibold group-hover:text-primary">{service.title}</h2>
                  {service.excerpt && <p className="mt-3 leading-relaxed text-muted-foreground">{service.excerpt}</p>}
                  <span className="mt-4 inline-block font-semibold text-primary underline decoration-2 underline-offset-4">
                    {t.viewDetails}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l } = await params
  return { title: getDictionary(isLocale(l) ? l : defaultLocale).services }
}
