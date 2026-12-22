import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProductListing } from '@/components/ProductListing'
import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { parsePage } from '@/utilities/catalog'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ page?: string; q?: string; brand?: string }>
}

export default async function ProductsPage({ params, searchParams }: Args) {
  const { locale: l } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const { page, q, brand } = await searchParams
  return <ProductListing locale={locale} notFound={notFound} page={parsePage(page)}
      q={typeof q === 'string' ? q : undefined}
      brand={typeof brand === 'string' ? brand : undefined} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l } = await params
  return { title: getDictionary(isLocale(l) ? l : defaultLocale).allProducts }
}
