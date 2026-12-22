import React from 'react'

import type { Locale } from '@/i18n/config'

import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PostMeta } from '@/blocks/LatestPosts/Component'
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
      'inline-flex min-h-10 items-center rounded-sm border px-3.5 text-sm font-semibold transition-colors',
      isActive ? 'border-primary bg-primary text-white' : 'border-border bg-card text-heading hover:border-primary hover:text-primary',
    )

  return (
    <>
      <PageHeader crumbs={crumbs} title={active?.title || t.posts} />
      <div className="container py-12 lg:py-16">
        {categories.length > 0 && (
          <nav aria-label={t.categories} className="mb-6 flex flex-wrap gap-2">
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

        <p className="figures mb-6 text-sm text-muted-foreground">{fill(t.postCount, { n: result.totalDocs })}</p>

        {result.docs.length === 0 ? (
          <p className="rounded-sm border border-dashed border-input bg-paper p-8 text-heading">{t.noItemsYet}</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {result.docs.map((post) => {
              const image = post.heroImage || post.meta?.image
              return (
                <li data-reveal key={post.id}>
                  <Link className="group block" href={`/posts/${post.slug}`}>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-muted">
                      {image && typeof image === 'object' && (
                        <Media
                          fill
                          imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          resource={image}
                          size="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        />
                      )}
                    </div>
                    <div className="mt-4">
                      <PostMeta locale={locale} post={post} />
                    </div>
                    <h2 className="mt-2 text-lg font-bold leading-snug text-heading group-hover:text-primary">{post.title}</h2>
                    {post.meta?.description && (
                      <p className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">{post.meta.description}</p>
                    )}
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
