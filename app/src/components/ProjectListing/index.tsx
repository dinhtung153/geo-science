import { FolderSearch } from 'lucide-react'
import type { Where } from 'payload'
import React from 'react'

import type { Locale } from '@/i18n/config'

import { ProjectCard } from '@/blocks/FeaturedProjects/Component'
import { ListingFilters } from '@/components/ListingFilters'
import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { fill, getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { cn } from '@/utilities/ui'

const PAGE_SIZE = 12

/** Project portfolio: filter by project type (with counts), search, large photo cards */
export const ProjectListing: React.FC<{
  locale: Locale
  categorySlug?: string
  page: number
  q?: string
  notFound: () => never
}> = async ({ locale, categorySlug, page, q, notFound }) => {
  const t = getDictionary(locale)
  const payload = await getPayloadClient()

  const [{ docs: types }, { docs: all }] = await Promise.all([
    payload.find({
      collection: 'project-categories',
      locale,
      depth: 0,
      limit: 100,
      pagination: false,
      sort: '_order',
      select: { title: true, slug: true },
    }),
    payload.find({
      collection: 'projects',
      locale,
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
      select: { category: true },
    }),
  ])
  const active = categorySlug ? types.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !active) notFound()

  const counts = new Map<number, number>()
  for (const p of all) {
    const id = typeof p.category === 'object' ? p.category?.id : p.category
    if (id) counts.set(id, (counts.get(id) || 0) + 1)
  }
  const visibleTypes = types.filter((type) => counts.get(type.id) || type.id === active?.id)

  const query = q?.trim().slice(0, 100) || ''
  const filters: Where[] = [
    ...(active ? [{ category: { equals: active.id } }] : []),
    ...(query ? [{ or: [{ title: { like: query } }, { location: { like: query } }] }] : []),
  ]
  const result = await payload.find({
    collection: 'projects',
    locale,
    depth: 1,
    limit: PAGE_SIZE,
    page,
    overrideAccess: false,
    sort: ['-year', '-publishedAt'],
    ...(filters.length ? { where: { and: filters } } : {}),
  })

  const crumbs: Crumb[] = [{ label: t.home, href: '/' }, { label: t.projects, href: '/projects' }]
  if (active) crumbs.push({ label: active.title })
  else crumbs[1] = { label: t.projects }

  const pill = (isActive: boolean) =>
    cn(
      'inline-flex min-h-10 items-center gap-2 rounded-sm border px-3.5 text-sm font-semibold transition-colors',
      isActive ? 'border-primary bg-primary text-white' : 'border-border bg-card text-heading hover:border-primary hover:text-primary',
    )
  const countBadge = (n: number, isActive: boolean) => (
    <span className={cn('figures font-mono text-xs', isActive ? 'text-white/80' : 'text-muted-foreground')}>{n}</span>
  )
  const basePath = active ? `/projects/category/${active.slug}` : '/projects'

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow={active ? t.projects : null}
        intro={
          active
            ? null
            : locale === 'vi'
              ? 'Hệ thống quan trắc Geo Science đã cung cấp, lắp đặt và cấu hình tại các công trình hầm, thủy điện và hạ tầng.'
              : 'Monitoring systems Geo Science has supplied, installed and configured on tunnels, hydropower plants and infrastructure.'
        }
        title={active?.title || t.allProjects}
      />
      <div className="container py-10 lg:py-14">
        <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-end">
          {visibleTypes.length > 0 && (
            <nav aria-label={t.categories}>
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link aria-current={!active ? 'page' : undefined} className={pill(!active)} href="/projects">
                    {t.allProjects} {countBadge(all.length, !active)}
                  </Link>
                </li>
                {visibleTypes.map((type) => {
                  const isActive = active?.id === type.id
                  return (
                    <li key={type.id}>
                      <Link aria-current={isActive ? 'page' : undefined} className={pill(isActive)} href={`/projects/category/${type.slug}`}>
                        {type.title} {countBadge(counts.get(type.id) || 0, isActive)}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
          <ListingFilters
            clearLabel={t.clearFilters}
            placeholder={t.searchProjectsPlaceholder}
            query={query}
            searchLabel={t.searchProjects}
            submitLabel={t.search}
          />
        </div>

        <p aria-live="polite" className="figures mb-5 text-sm text-muted-foreground">
          {fill(t.projectCount, { n: result.totalDocs })}
        </p>

        {result.docs.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {result.docs.map((project) => (
              <li key={project.id}>
                <ProjectCard headingLevel="h2" project={project} viewLabel={locale === 'vi' ? 'Xem dự án' : 'View project'} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-sm border border-dashed border-input bg-paper p-8">
            <FolderSearch aria-hidden className="size-8 text-muted-foreground" />
            <p className="text-heading">{query ? t.noMatch : t.noItemsYet}</p>
            {query && (
              <Link className="inline-flex min-h-11 items-center rounded-sm border border-input px-4 font-semibold hover:border-primary" href={basePath}>
                {t.clearFilters}
              </Link>
            )}
          </div>
        )}

        <ListPagination
          basePath={basePath}
          labels={t}
          page={result.page || 1}
          query={{ q: query || undefined }}
          totalPages={result.totalPages}
        />
      </div>
    </>
  )
}
