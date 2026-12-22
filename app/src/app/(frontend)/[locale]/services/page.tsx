import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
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

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <>
      <PageHeader
        crumbs={[{ label: t.home, href: '/' }, { label: t.services }]}
        intro={
          locale === 'vi'
            ? 'Tư vấn, cung cấp, lắp đặt, cho thuê và vận hành hệ thống quan trắc địa kỹ thuật, môi trường và kết cấu công trình.'
            : 'Consulting, supply, installation, rental and operation of geotechnical, environmental and structural monitoring systems.'
        }
        title={t.services}
      />
      <div className="container py-12 lg:py-16">
        <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {services.map((service, i) => (
            <li data-reveal key={service.id}>
              <Link
                className="group grid h-full grid-cols-1 overflow-hidden rounded-sm border border-border bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgb(16_42_67/0.35)] sm:grid-cols-[12rem_1fr]"
                href={`/services/${service.slug}`}
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-navy-700 sm:aspect-auto">
                  {service.image && typeof service.image === 'object' && (
                    <Media
                      fill
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      resource={service.image}
                      size="(min-width: 640px) 192px, 100vw"
                    />
                  )}
                </div>
                <div className="flex flex-col p-5 md:p-6">
                  <span className="label-mono text-cyan-text">{pad(i + 1)}</span>
                  <h2 className="mt-2 text-lg font-bold leading-snug text-heading group-hover:text-primary">{service.title}</h2>
                  {service.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{service.excerpt}</p>}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary">
                    {t.viewDetails}
                    <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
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
