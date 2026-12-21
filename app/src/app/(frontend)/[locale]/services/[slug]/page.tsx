import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Product, Project } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { generateMeta } from '@/utilities/generateMeta'

type Args = { params: Promise<{ locale: string; slug: string }> }

const queryService = cache(async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    locale,
    draft,
    depth: 2,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] || null
})

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'services', limit: 1000, pagination: false, overrideAccess: false, select: { slug: true } })
  return docs.map(({ slug }) => ({ slug }))
}

export default async function ServicePage({ params }: Args) {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const { isEnabled: draft } = await draftMode()
  const service = await queryService(decodeURIComponent(slug), locale)
  if (!service) notFound()

  const products = (service.relatedProducts || []).filter((p): p is Product => typeof p === 'object')
  const projects = (service.relatedProjects || []).filter((p): p is Project => typeof p === 'object')

  return (
    <article>
      {draft && <LivePreviewListener />}
      <PageHeader
        crumbs={[{ label: t.home, href: '/' }, { label: t.services, href: '/services' }, { label: service.title }]}
        intro={service.excerpt}
        title={service.title}
      />
      <div className="container grid gap-12 py-12 lg:grid-cols-[3fr_2fr] lg:py-16">
        <div>
          {service.content && <RichText className="max-w-none" data={service.content} enableGutter={false} />}
        </div>
        <aside className="space-y-6">
          {service.image && typeof service.image === 'object' && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted">
              <Media fill imgClassName="object-cover" resource={service.image} size="(min-width: 1024px) 40vw, 100vw" />
            </div>
          )}
          <div className="bg-primary p-6 text-primary-foreground">
            <p className="font-display text-2xl font-semibold">{t.needAdvice}</p>
            <p className="mt-2 text-sm text-white/85">{t.needAdviceText}</p>
            <Link
              className="mt-4 inline-flex h-11 items-center rounded-sm bg-signal px-5 font-semibold text-ink hover:bg-signal/90"
              href={`/contact?service=${encodeURIComponent(service.title)}`}
            >
              {t.requestQuote}
            </Link>
          </div>
        </aside>
      </div>

      {projects.length > 0 && (
        <section className="border-t border-border bg-card">
          <div className="container py-12 lg:py-16">
            <h2 className="mb-6 font-display text-3xl font-semibold">{t.referenceProjects}</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link className="group block" href={`/projects/${project.slug}`}>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-muted">
                      {project.coverImage && typeof project.coverImage === 'object' && (
                        <Media fill imgClassName="object-cover" resource={project.coverImage} size="33vw" />
                      )}
                    </div>
                    <h3 className="mt-3 font-semibold group-hover:text-primary">{project.title}</h3>
                    <p className="figures mt-1 text-sm text-muted-foreground">
                      {[project.location, project.year].filter(Boolean).join(', ')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="container py-12 lg:py-16">
          <h2 className="mb-6 font-display text-3xl font-semibold">{t.equipmentUsed}</h2>
          <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard locale={locale} priceOnRequest={t.priceContact} product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  return generateMeta({ doc: (await queryService(decodeURIComponent(slug), locale)) as never, locale })
}
