import React from 'react'

import type { Locale } from '@/i18n/config'

import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { fill, getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { cn } from '@/utilities/ui'

const PAGE_SIZE = 12

/** Project references, filterable by project type */
export const ProjectListing: React.FC<{
  locale: Locale
  categorySlug?: string
  page: number
  notFound: () => never
}> = async ({ locale, categorySlug, page, notFound }) => {
  const t = getDictionary(locale)
  const payload = await getPayloadClient()

  const { docs: types } = await payload.find({
    collection: 'project-categories',
    locale,
    depth: 0,
    limit: 100,
    pagination: false,
    sort: '_order',
    select: { title: true, slug: true },
  })
  const active = categorySlug ? types.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !active) notFound()

  const result = await payload.find({
    collection: 'projects',
    locale,
    depth: 1,
    limit: PAGE_SIZE,
    page,
    overrideAccess: false,
    sort: ['-year', '-publishedAt'],
    ...(active ? { where: { category: { equals: active.id } } } : {}),
  })

  const crumbs: Crumb[] = [{ label: t.home, href: '/' }, { label: t.projects, href: '/projects' }]
  if (active) crumbs.push({ label: active.title })
  else crumbs[1] = { label: t.projects }

  const pill = (isActive: boolean) =>
    cn(
      'inline-flex h-9 items-center rounded-sm border px-4 text-sm font-medium',
      isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary',
    )

  return (
    <>
      <PageHeader crumbs={crumbs} title={active?.title || t.allProjects} />
      <div className="container py-12 lg:py-16">
        {types.length > 0 && (
          <nav aria-label={t.categories} className="mb-8 flex flex-wrap gap-2">
            <Link aria-current={!active ? 'page' : undefined} className={pill(!active)} href="/projects">
              {t.allProjects}
            </Link>
            {types.map((type) => (
              <Link
                aria-current={active?.id === type.id ? 'page' : undefined}
                className={pill(active?.id === type.id)}
                href={`/projects/category/${type.slug}`}
                key={type.id}
              >
                {type.title}
              </Link>
            ))}
          </nav>
        )}

        <p className="figures mb-6 text-sm text-muted-foreground">{fill(t.projectCount, { n: result.totalDocs })}</p>

        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {result.docs.map((project) => (
            <li key={project.id}>
              <Link className="group block" href={`/projects/${project.slug}`}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-muted">
                  {project.coverImage && typeof project.coverImage === 'object' && (
                    <Media
                      fill
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      resource={project.coverImage}
                      size="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  )}
                </div>
                <h2 className="mt-4 text-lg font-semibold leading-snug group-hover:text-primary">{project.title}</h2>
                <p className="figures mt-1 text-sm text-muted-foreground">
                  {[project.location, project.year].filter(Boolean).join(', ')}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <ListPagination
          basePath={active ? `/projects/category/${active.slug}` : '/projects'}
          labels={t}
          page={result.page || 1}
          totalPages={result.totalPages}
        />
      </div>
    </>
  )
}
