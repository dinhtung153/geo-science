import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Media as MediaType, Product, ProjectCategory, Service } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { generateMeta } from '@/utilities/generateMeta'

type Args = { params: Promise<{ locale: string; slug: string }> }

const queryProject = cache(async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'projects',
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
  const { docs } = await payload.find({ collection: 'projects', limit: 1000, pagination: false, overrideAccess: false, select: { slug: true } })
  return docs.map(({ slug }) => ({ slug }))
}

export default async function ProjectPage({ params }: Args) {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const { isEnabled: draft } = await draftMode()
  const project = await queryProject(decodeURIComponent(slug), locale)
  if (!project) notFound()

  const category = typeof project.category === 'object' ? (project.category as ProjectCategory | null) : null
  const crumbs: Crumb[] = [
    { label: t.home, href: '/' },
    { label: t.projects, href: '/projects' },
    ...(category ? [{ label: category.title, href: `/projects/category/${category.slug}` }] : []),
    { label: project.title },
  ]
  const services = (project.services || []).filter((s): s is Service => typeof s === 'object')
  const products = (project.products || []).filter((p): p is Product => typeof p === 'object')
  const gallery = (project.gallery || []).filter((g): g is MediaType => typeof g === 'object')

  const facts = [
    [t.client, project.client],
    [t.location, project.location],
    [t.year, project.year],
    [t.scope, project.scope],
  ].filter(([, value]) => Boolean(value))

  return (
    <article>
      {draft && <LivePreviewListener />}
      <PageHeader crumbs={crumbs} intro={project.excerpt} title={project.title} />

      {project.coverImage && typeof project.coverImage === 'object' && (
        <div className="container pt-12">
          <div className="relative aspect-[21/9] overflow-hidden rounded-sm bg-muted">
            <Media fill imgClassName="object-cover" priority resource={project.coverImage} size="100vw" />
          </div>
        </div>
      )}

      <div className="container grid gap-12 py-12 lg:grid-cols-[2fr_1fr] lg:py-16">
        <div>
          {project.content && <RichText className="max-w-none" data={project.content} enableGutter={false} />}
          {gallery.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 font-display text-3xl font-semibold">{t.gallery}</h2>
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {gallery.map((image) => (
                  <li className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted" key={image.id}>
                    <Media fill imgClassName="object-cover" resource={image} size="33vw" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-6 lg:self-start">
          {facts.length > 0 && (
            <section className="border-t-[3px] border-signal bg-card p-6">
              <h2 className="font-display text-2xl font-semibold">{t.projectFacts}</h2>
              <dl className="mt-4 divide-y divide-border text-sm">
                {facts.map(([label, value]) => (
                  <div className="grid grid-cols-[7rem_1fr] gap-3 py-3" key={String(label)}>
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="figures font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {services.length > 0 && (
            <section>
              <h2 className="font-semibold">{t.servicesProvided}</h2>
              <ul className="mt-3 space-y-2">
                {services.map((s) => (
                  <li key={s.id}>
                    <Link className="text-primary underline underline-offset-4" href={`/services/${s.slug}`}>
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {products.length > 0 && (
        <section className="border-t border-border bg-card">
          <div className="container py-12 lg:py-16">
            <h2 className="mb-6 font-display text-3xl font-semibold">{t.equipmentUsed}</h2>
            <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard locale={locale} priceOnRequest={t.priceContact} product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  return generateMeta({ doc: (await queryProject(decodeURIComponent(slug), locale)) as never, locale })
}
