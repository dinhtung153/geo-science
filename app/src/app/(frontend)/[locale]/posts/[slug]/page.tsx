import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'

import type { Category, Post } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { getPayloadClient } from '@/utilities/catalog'
import { formatDate } from '@/utilities/formatDate'
import { generateMeta } from '@/utilities/generateMeta'

type Args = { params: Promise<{ locale: string; slug?: string }> }

const queryPostBySlug = cache(async ({ slug, locale }: { slug: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    draft,
    locale,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return result.docs?.[0] || null
})

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })
  return posts.docs.map(({ slug }) => ({ slug }))
}

export default async function PostPage({ params }: Args) {
  const { slug = '', locale: l } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const { isEnabled: draft } = await draftMode()
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug, locale })

  if (!post) return <PayloadRedirects locale={locale} url={url} />

  const category = (post.categories || []).find((c): c is Category => typeof c === 'object')
  const crumbs: Crumb[] = [
    { label: t.home, href: '/' },
    { label: t.posts, href: '/posts' },
    ...(category ? [{ label: category.title, href: `/posts/category/${category.slug}` }] : []),
    { label: post.title },
  ]
  const related = (post.relatedPosts || []).filter((p): p is Post => typeof p === 'object')
  const authors = (post.populatedAuthors || []).map((a) => a.name).filter(Boolean)

  return (
    <article>
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound locale={locale} url={url} />
      {draft && <LivePreviewListener />}

      <PageHeader crumbs={crumbs} title={post.title}>
        <p className="figures mt-4 text-sm text-white/65">
          <time dateTime={post.publishedAt || undefined}>{formatDate(post.publishedAt, locale)}</time>
          {authors.length > 0 && <span>, {authors.join(', ')}</span>}
        </p>
      </PageHeader>

      <div className="container max-w-[52rem] py-12 lg:py-16">
        {post.heroImage && typeof post.heroImage === 'object' && (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-sm bg-muted">
            <Media fill imgClassName="object-cover" priority resource={post.heroImage} size="(min-width: 832px) 832px, 100vw" />
          </div>
        )}
        <RichText className="max-w-none" data={post.content} enableGutter={false} />
      </div>

      {related.length > 0 && (
        <section className="border-t border-border bg-card">
          <div className="container py-12">
            <h2 className="mb-6 font-display text-3xl font-semibold">{t.posts}</h2>
            <ul className="grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <Link className="font-semibold hover:text-primary" href={`/posts/${p.slug}`}>
                    {p.title}
                  </Link>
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
  const { slug = '', locale: l } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const post = await queryPostBySlug({ slug: decodeURIComponent(slug), locale })
  return generateMeta({ doc: post, locale })
}
