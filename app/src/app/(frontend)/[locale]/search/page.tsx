import type { Metadata } from 'next/types'
import React from 'react'

import { Highlight } from '@/components/Highlight'
import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { defaultLocale, isLocale } from '@/i18n/config'
import { fill, getDictionary } from '@/i18n/dictionary'
import { Search } from '@/search/Component'
import { getPayloadClient } from '@/utilities/catalog'
import { getDocPath, type RoutedCollection } from '@/utilities/routes'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ q?: string }>
}

export default async function SearchPage({ params, searchParams }: Args) {
  const { locale: l } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const { q } = await searchParams
  const query = q?.trim()

  const typeLabels: Record<string, string> = {
    products: t.typeProduct,
    services: t.typeService,
    projects: t.typeProject,
    posts: t.typePost,
  }

  const results = query
    ? (
        await (await getPayloadClient()).find({
          collection: 'search',
          locale,
          depth: 1,
          limit: 30,
          pagination: false,
          select: { title: true, slug: true, meta: true, doc: true },
          where: {
            or: [
              { title: { like: query } },
              { 'meta.description': { like: query } },
              { 'meta.title': { like: query } },
              { slug: { like: query } },
            ],
          },
        })
      ).docs
    : []

  return (
    <>
      <PageHeader crumbs={[{ label: t.home, href: '/' }, { label: t.search }]} intro={t.searchHint} title={t.search}>
        <div className="mt-8 max-w-xl [&_input]:h-12 [&_input]:bg-white [&_input]:text-ink">
          <Search defaultValue={query} placeholder={t.searchPlaceholder} />
        </div>
      </PageHeader>

      <div className="container py-12 lg:py-16">
        {query && (
          <p className="figures mb-6 text-sm text-muted-foreground">
            {fill(t.resultsFor, { q: query })}: {results.length}
          </p>
        )}
        {query && results.length === 0 && <p className="text-muted-foreground">{t.noResults}</p>}
        {results.length > 0 && (
          <ul className="max-w-4xl divide-y divide-border border-y border-border">
            {results.map((result) => {
              const collection = result.doc?.relationTo as RoutedCollection
              const image = result.meta?.image
              return (
                <li key={result.id}>
                  <Link className="group grid grid-cols-[5rem_1fr] gap-4 py-5" href={getDocPath(collection, result.slug || '')}>
                    <div className="relative aspect-square overflow-hidden rounded-sm border border-border bg-white">
                      {image && typeof image === 'object' && (
                        <Media
                          fill
                          imgClassName={collection === 'products' ? 'object-contain p-1' : 'object-cover'}
                          resource={image}
                          size="80px"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">{typeLabels[collection]}</p>
                      <h2 className="mt-1 font-semibold leading-snug group-hover:text-primary">
                        <Highlight query={query} text={result.title || ''} />
                      </h2>
                      {result.meta?.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          <Highlight query={query} text={result.meta.description} />
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l } = await params
  return { title: getDictionary(isLocale(l) ? l : defaultLocale).search }
}
