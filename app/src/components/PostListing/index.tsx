import React from 'react'

import type { Locale } from '@/i18n/config'

import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { fill, getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { formatDate } from '@/utilities/formatDate'
import { cn } from '@/utilities/ui'

const PAGE_SIZE = 10

/** News list with category filter: image, date, title and summary per row */
export const PostListing: React.FC<{
  locale: Locale
  categorySlug?: string
  page: number
  notFound: () => never
}> = async ({ locale, categorySlug, page, notFound }) => {
  const t = getDictionary(locale)
  const payload = await getPayloadClient()

  const { docs: categories } = await payload.find({
    collection: 'categories',
    locale,
    depth: 0,
    limit: 100,
    pagination: false,
    sort: 'title',
    select: { title: true, slug: true },
  })
  const active = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !active) notFound()

  const result = await payload.find({
    collection: 'posts',
    locale,
    depth: 1,
    limit: PAGE_SIZE,
    page,
    overrideAccess: false,
    sort: '-publishedAt',
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true, categories: true },
    ...(active ? { where: { categories: { in: [active.id] } } } : {}),
  })

  const crumbs: Crumb[] = [{ label: t.home, href: '/' }, { label: t.posts, href: '/posts' }]
  if (active) crumbs.push({ label: active.title })
  else crumbs[1] = { label: t.posts }

  const pill = (isActive: boolean) =>
    cn(
      'inline-flex h-9 items-center rounded-sm border px-4 text-sm font-medium',
      isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary',
    )

  return (
    <>
      <PageHeader crumbs={crumbs} title={active?.title || t.posts} />
      <div className="container py-12 lg:py-16">
        {categories.length > 0 && (
          <nav aria-label={t.categories} className="mb-8 flex flex-wrap gap-2">
            <Link aria-current={!active ? 'page' : undefined} className={pill(!active)} href="/posts">
              {t.posts}
            </Link>
            {categories.map((c) => (
              <Link
                aria-current={active?.id === c.id ? 'page' : undefined}
                className={pill(active?.id === c.id)}
                href={`/posts/category/${c.slug}`}
                key={c.id}
              >
                {c.title}
              </Link>
            ))}
          </nav>
        )}

        <p className="figures mb-2 text-sm text-muted-foreground">{fill(t.postCount, { n: result.totalDocs })}</p>

        {result.docs.length === 0 ? (
          <p className="py-8 text-muted-foreground">{t.noItemsYet}</p>
        ) : (
          <ul className="max-w-4xl divide-y divide-border border-b border-border">
            {result.docs.map((post) => {
              const image = post.heroImage || post.meta?.image
              return (
                <li key={post.id}>
                  <Link className="group grid gap-5 py-6 sm:grid-cols-[14rem_1fr]" href={`/posts/${post.slug}`}>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-muted">
                      {image && typeof image === 'object' && (
                        <Media fill imgClassName="object-cover" resource={image} size="(min-width: 640px) 224px, 100vw" />
                      )}
                    </div>
                    <div>
                      <time className="figures text-sm text-muted-foreground" dateTime={post.publishedAt || undefined}>
                        {formatDate(post.publishedAt, locale)}
                      </time>
                      <h2 className="mt-1 text-xl font-semibold leading-snug group-hover:text-primary">{post.title}</h2>
                      {post.meta?.description && (
                        <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{post.meta.description}</p>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        <ListPagination
          basePath={active ? `/posts/category/${active.slug}` : '/posts'}
          labels={t}
          page={result.page || 1}
          totalPages={result.totalPages}
        />
      </div>
    </>
  )
}
