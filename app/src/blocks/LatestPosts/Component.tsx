import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { Category, LatestPostsBlock as Props, Post } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { formatDate } from '@/utilities/formatDate'

type PostCardData = Pick<Post, 'id' | 'title' | 'slug' | 'publishedAt' | 'heroImage' | 'meta' | 'categories'>

const firstCategory = (post: PostCardData) => {
  const cat = post.categories?.[0]
  return cat && typeof cat === 'object' ? (cat as Category).title : null
}

/** Date and category on one mono line */
export const PostMeta: React.FC<{ post: PostCardData; locale: Locale; tone?: 'light' | 'dark' }> = ({ post, locale }) => (
  <p className="label-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] text-muted-foreground">
    {firstCategory(post) && <span className="text-cyan-text">{firstCategory(post)}</span>}
    {firstCategory(post) && <span aria-hidden className="h-3 w-px bg-border" />}
    <time className="figures" dateTime={post.publishedAt || undefined}>
      {formatDate(post.publishedAt, locale)}
    </time>
  </p>
)

export const LatestPostsBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  seeAllLabel,
  categories,
  limit,
  locale = 'vi',
}) => {
  const payload = await getPayload({ config: configPromise })
  const categoryIds = (categories || []).map((c) => (typeof c === 'object' ? c.id : c))

  const { docs: posts } = await payload.find({
    collection: 'posts',
    locale,
    depth: 1,
    limit: limit || 4,
    overrideAccess: false,
    sort: '-publishedAt',
    ...(categoryIds.length ? { where: { categories: { in: categoryIds } } } : {}),
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true, categories: true },
  })

  if (posts.length === 0) return null

  const [lead, ...rest] = posts

  return (
    <section className="py-20 md:py-28">
      <div className="container">
        <SectionHeader
          eyebrow={locale === 'vi' ? 'Tin tức' : 'News'}
          intro={intro}
          link={seeAllLabel ? { href: '/posts', label: seeAllLabel } : null}
          title={title}
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Link className="group block lg:col-span-7" data-reveal href={`/posts/${lead.slug}`}>
            <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-muted">
              {(lead.heroImage || lead.meta?.image) && (
                <Media
                  fill
                  imgClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  resource={lead.heroImage || lead.meta?.image}
                  size="(min-width: 1024px) 58vw, 100vw"
                />
              )}
            </div>
            <div className="mt-5">
              <PostMeta locale={locale} post={lead} />
            </div>
            <h3 className="mt-3 text-xl font-extrabold leading-snug text-heading group-hover:text-primary md:text-2xl" style={{ textWrap: 'balance' }}>
              {lead.title}
            </h3>
            {lead.meta?.description && (
              <p className="mt-3 line-clamp-3 leading-relaxed text-muted-foreground">{lead.meta.description}</p>
            )}
          </Link>

          <ul className="divide-y divide-border border-y border-border self-start lg:col-span-5">
            {rest.map((post) => (
              <li data-reveal key={post.id}>
                <Link className="group grid grid-cols-[6.5rem_1fr] gap-4 py-5 sm:grid-cols-[8rem_1fr]" href={`/posts/${post.slug}`}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted">
                    {(post.heroImage || post.meta?.image) && (
                      <Media fill imgClassName="object-cover" resource={post.heroImage || post.meta?.image} size="128px" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <PostMeta locale={locale} post={post} />
                    <h3 className="mt-2 line-clamp-3 font-bold leading-snug text-heading group-hover:text-primary">{post.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
