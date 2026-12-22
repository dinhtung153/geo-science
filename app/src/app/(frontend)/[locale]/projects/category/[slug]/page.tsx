import { notFound } from 'next/navigation'
import React from 'react'

import { ProjectListing } from '@/components/ProjectListing'
import { defaultLocale, isLocale } from '@/i18n/config'
import { parsePage } from '@/utilities/catalog'

type Args = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ page?: string; q?: string }> }

export default async function ProjectCategoryPage({ params, searchParams }: Args) {
  const { locale: l, slug } = await params
  const { page, q } = await searchParams
  return (
    <ProjectListing
      categorySlug={decodeURIComponent(slug)}
      locale={isLocale(l) ? l : defaultLocale}
      notFound={notFound}
      page={parsePage(page)} q={typeof q === 'string' ? q : undefined}
    />
  )
}
