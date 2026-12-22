import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductListing } from '@/components/ProductListing'
import { defaultLocale, isLocale } from '@/i18n/config'
import { getProductCategoryTree, parsePage } from '@/utilities/catalog'

type Args = {
  params: Promise<{ locale: string; slug: string }>
  searchParams: Promise<{ page?: string; q?: string; brand?: string }>
}

export default async function ProductCategoryPage({ params, searchParams }: Args) {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const { page, q, brand } = await searchParams
  return (
    <ProductListing
      categorySlug={decodeURIComponent(slug)}
      locale={locale}
      notFound={notFound}
      page={parsePage(page)}
      q={typeof q === 'string' ? q : undefined}
      brand={typeof brand === 'string' ? brand : undefined}
    />
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l, slug } = await params
  const { flat } = await getProductCategoryTree(isLocale(l) ? l : defaultLocale)
  const category = flat.find((c) => c.slug === decodeURIComponent(slug))
  return { title: category?.title }
}
