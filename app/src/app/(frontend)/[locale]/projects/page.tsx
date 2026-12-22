import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ProjectListing } from '@/components/ProjectListing'
import { defaultLocale, isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { parsePage } from '@/utilities/catalog'

type Args = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string; q?: string }> }

export default async function ProjectsPage({ params, searchParams }: Args) {
  const { locale: l } = await params
  const { page, q } = await searchParams
  return <ProjectListing locale={isLocale(l) ? l : defaultLocale} notFound={notFound} page={parsePage(page)} q={typeof q === 'string' ? q : undefined} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l } = await params
  return { title: getDictionary(isLocale(l) ? l : defaultLocale).allProjects }
}
