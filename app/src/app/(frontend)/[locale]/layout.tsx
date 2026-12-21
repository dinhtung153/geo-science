import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Barlow_Condensed, Be_Vietnam_Pro } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { defaultLocale, isLocale, locales } from '@/i18n/config'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

const bodyFont = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
})

const displayFont = Barlow_Condensed({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  variable: '--font-display-face',
  display: 'swap',
})

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function RootLayout({ children, params }: Args) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const { isEnabled } = await draftMode()

  return (
    <html className={cn(bodyFont.variable, displayFont.variable)} lang={locale} suppressHydrationWarning>
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <Header locale={locale} />
          {children}
          <Footer locale={locale} />
        </Providers>
      </body>
    </html>
  )
}

export async function generateMetadata({ params }: Omit<Args, 'children'>): Promise<Metadata> {
  const { locale } = await params
  const settings = await getCachedGlobal('site-settings', 0, isLocale(locale) ? locale : defaultLocale)()
  const siteName = settings.shortName || settings.companyName || ''

  return {
    metadataBase: new URL(getServerSideURL()),
    title: { default: settings.companyName || siteName, template: siteName ? `%s | ${siteName}` : '%s' },
    description: settings.description || undefined,
    openGraph: mergeOpenGraph({ siteName }),
    twitter: { card: 'summary_large_image' },
  }
}
