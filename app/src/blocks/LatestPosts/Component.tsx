import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { LatestPostsBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'

const formatDate = (iso: string | null | undefined, locale: Locale) =>
  iso
    ? new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(iso))
    : null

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
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })

  if (posts.length === 0) return null

  const [lead, ...rest] = posts

  return (
    <section className="py-20 md:py-24">
      <div className="container">
        <SectionHeader
          intro={intro}
          link={seeAllLabel ? { href: '/posts', label: seeAllLabel } : null}
          title={title}
        />

        <div className="grid gap-10 lg:grid-cols-2">
          <Link className="group block" href={`/posts/${lead.slug}`}>
            <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-muted">
              {(lead.heroImage || lead.meta?.image) && (
                <Media
                  fill
                  imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  resource={lead.heroImage || lead.meta?.image}
                  size="(min-width: 1024px) 50vw, 100vw"
                />
              )}
            </div>
            <time className="figures mt-4 block text-sm text-muted-foreground" dateTime={lead.publishedAt || undefined}>
              {formatDate(lead.publishedAt, locale)}
            </time>
            <h3 className="mt-1 text-xl font-semibold leading-snug group-hover:text-primary md:text-2xl">
              {lead.title}
            </h3>
            {lead.meta?.description && (
              <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{lead.meta.description}</p>
            )}
          </Link>

          <ul className="divide-y divide-border border-y border-border self-start">
            {rest.map((post) => (
              <li key={post.id}>
                <Link className="group grid grid-cols-[6.5rem_1fr] gap-4 py-4" href={`/posts/${post.slug}`}>
                  <time className="figures pt-0.5 text-sm text-muted-foreground" dateTime={post.publishedAt || undefined}>
                    {formatDate(post.publishedAt, locale)}
                  </time>
                  <h3 className="font-semibold leading-snug group-hover:text-primary">{post.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
