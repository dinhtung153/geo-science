import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import React, { cache } from 'react'

import type { Product, Project } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { ProjectCard } from '@/blocks/FeaturedProjects/Component'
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
  let projects = (service.relatedProjects || []).filter((p): p is Project => typeof p === 'object')

  const payload = await getPayloadClient()
  // Projects that list this service, when none are chosen by hand
  if (projects.length === 0) {
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      depth: 1,
      limit: 3,
      overrideAccess: false,
      sort: ['-year', '-publishedAt'],
      where: { services: { contains: service.id } },
    })
    projects = docs
  }
  const { docs: others } = await payload.find({
    collection: 'services',
    locale,
    depth: 0,
    limit: 8,
    overrideAccess: false,
    sort: '_order',
    where: { id: { not_equals: service.id } },
    select: { title: true, slug: true },
  })

  return (
    <article>
      {draft && <LivePreviewListener />}
      <PageHeader
        crumbs={[{ label: t.home, href: '/' }, { label: t.services, href: '/services' }, { label: service.title }]}
        eyebrow={t.services}
        intro={service.excerpt}
        title={service.title}
      />
      <div className="container grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
        <div className="min-w-0 lg:col-span-8">
          {service.image && typeof service.image === 'object' && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-sm bg-muted">
              <Media fill imgClassName="object-cover" priority resource={service.image} size="(min-width: 1024px) 60vw, 100vw" />
            </div>
          )}
          {service.content && <RichText className="max-w-none prose-li:my-1" data={service.content} enableGutter={false} />}
        </div>
        <aside className="space-y-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-4 lg:self-start">
          <div className="on-dark rounded-sm bg-navy-900 p-6 text-white">
            <p className="text-xl font-bold text-white">{t.needAdvice}</p>
            <p className="mt-2 leading-relaxed text-white/75">{t.needAdviceText}</p>
            <Link
              className="mt-5 inline-flex h-11 items-center rounded-sm bg-cyan px-5 font-semibold text-ink transition-colors hover:bg-white"
              href={`/contact?service=${encodeURIComponent(service.title)}`}
            >
              {t.requestConsult}
            </Link>
          </div>
          {others.length > 0 && (
            <nav aria-label={t.otherServices} className="rounded-sm border border-border bg-card p-6">
              <h2 className="label-mono text-muted-foreground">{t.otherServices}</h2>
              <ul className="mt-3 divide-y divide-border">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link className="group flex min-h-11 items-center justify-between gap-3 py-2.5 text-[0.9375rem] font-medium text-heading hover:text-primary" href={`/services/${other.slug}`}>
                      <span>{other.title}</span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>

      {projects.length > 0 && (
        <section className="border-t border-border bg-paper">
          <div className="container py-12 lg:py-16">
            <h2 className="mb-6 text-2xl font-extrabold md:text-3xl">{t.relatedServiceProjects}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} viewLabel={t.viewProject} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="container py-12 lg:py-16">
          <h2 className="mb-6 text-2xl font-extrabold md:text-3xl">{t.equipmentUsed}</h2>
          <ul className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard locale={locale} product={p} />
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
