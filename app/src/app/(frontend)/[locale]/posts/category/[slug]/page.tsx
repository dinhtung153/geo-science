import { notFound } from 'next/navigation'
import React from 'react'

import { PostListing } from '@/components/PostListing'
import { defaultLocale, isLocale } from '@/i18n/config'
import { parsePage } from '@/utilities/catalog'

type Args = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ page?: string }> }

export default async function PostCategoryPage({ params, searchParams }: Args) {
  const { locale: l, slug } = await params
  const { page } = await searchParams
  return (
    <PostListing
      categorySlug={decodeURIComponent(slug)}
      locale={isLocale(l) ? l : defaultLocale}
      notFound={notFound}
      page={parsePage(page)}
    />
  )
}
