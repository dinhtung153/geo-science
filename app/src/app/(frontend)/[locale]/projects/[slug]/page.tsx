import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import React, { cache } from 'react'

import type { Media as MediaType, Product, ProjectCategory, Service } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { Breadcrumbs, type Crumb } from '@/components/PageHeader'
import { GalleryGrid } from '@/components/Lightbox'
import { ProjectCard } from '@/blocks/FeaturedProjects/Component'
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
  const gallery = [project.coverImage, ...(project.gallery || [])].filter(
    (g): g is MediaType => typeof g === 'object' && g !== null,
  )
  const cover = gallery[0]

  const facts = [
    [t.client, project.client],
    [t.location, project.location],
    [t.year, project.year],
    [t.category, category?.title],
    [t.scope, project.scope],
  ].filter(([, value]) => Boolean(value))

  const payload = await getPayloadClient()
  const related = await payload.find({
    collection: 'projects',
    locale,
    depth: 1,
    limit: 3,
    overrideAccess: false,
    sort: ['-year', '-publishedAt'],
    where: {
      and: [{ id: { not_equals: project.id } }, ...(category ? [{ category: { equals: category.id } }] : [])],
    },
  })

  return (
    <article>
      {draft && <LivePreviewListener />}

      {/* Hero photograph with the title over a gradient */}
      <header className="on-dark relative isolate flex min-h-[26rem] items-end overflow-hidden bg-navy-900 text-white md:min-h-[32rem]">
        {cover && <Media fill imgClassName="-z-10 object-cover" priority resource={cover} size="100vw" />}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/20" />
        <div className="container pb-10 pt-24 md:pb-14">
          <Breadcrumbs items={crumbs} />
          {category && <p className="label-mono mt-8 inline-block rounded-sm bg-cyan px-2 py-1 text-ink">{category.title}</p>}
          <h1 className="mt-4 max-w-4xl text-[1.875rem] font-extrabold leading-tight text-white md:text-5xl" style={{ textWrap: 'balance' }}>
            {project.title}
          </h1>
          {project.excerpt && <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/80">{project.excerpt}</p>}
        </div>
      </header>

      {/* Key facts */}
      {facts.length > 0 && (
        <div className="border-b border-border bg-paper">
          <dl className="container grid gap-px py-0 sm:grid-cols-2 lg:grid-cols-4">
            {facts.slice(0, 4).map(([label, value]) => (
              <div className="border-border py-6 sm:pr-6 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0" key={String(label)}>
                <dt className="label-mono text-muted-foreground">{label}</dt>
                <dd className="figures mt-2 font-semibold leading-snug text-heading">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="container grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-8">
          {project.content && (
            <RichText className="max-w-none prose-lg prose-li:my-1" data={project.content} enableGutter={false} />
          )}
          {gallery.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-5 text-2xl font-extrabold">{t.gallery}</h2>
              <GalleryGrid
                images={gallery}
                labels={{ open: t.openImage, close: t.closeViewer, previous: t.previousImage, next: t.nextImage }}
                title={project.title}
              />
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-4 lg:self-start">
          {services.length > 0 && (
            <section className="rounded-sm border border-border bg-card p-6">
              <h2 className="label-mono text-muted-foreground">{t.servicesProvided}</h2>
              <ul className="mt-4 divide-y divide-border">
                {services.map((s) => (
                  <li key={s.id}>
                    <Link className="group flex min-h-12 items-center justify-between gap-3 py-3 font-semibold text-heading hover:text-primary" href={`/services/${s.slug}`}>
                      <span>{s.title}</span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="on-dark rounded-sm bg-navy-900 p-6 text-white">
            <h2 className="text-xl font-bold">{t.discussProject}</h2>
            <p className="mt-3 leading-relaxed text-white/75">{t.discussProjectText}</p>
            <Link className="mt-5 inline-flex h-11 items-center rounded-sm bg-cyan px-5 font-semibold text-ink hover:bg-white" href="/contact">
              {t.requestConsult}
            </Link>
          </section>
        </aside>
      </div>

      {products.length > 0 && (
        <section className="border-t border-border bg-paper">
          <div className="container py-12 lg:py-16">
            <h2 className="mb-6 text-2xl font-extrabold md:text-3xl">{t.equipmentUsed}</h2>
            <ul className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
              {products.map((p) => (
                <li key={p.id}>
                  <ProductCard locale={locale} product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {related.docs.length > 0 && (
        <section className="border-t border-border">
          <div className="container py-12 lg:py-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold md:text-3xl">{t.relatedProjects}</h2>
              <Link className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary" href="/projects">
                {t.allProjects} <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.docs.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} viewLabel={t.viewProject} />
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
