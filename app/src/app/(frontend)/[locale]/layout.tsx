import type { Metadata } from 'next'

import { Be_Vietnam_Pro } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { RevealOnScroll } from '@/components/RevealOnScroll'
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

// Be Vietnam Pro everywhere: headings, body and labels (designed for Vietnamese diacritics)
const bodyFont = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-body',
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
    <html className={bodyFont.variable} lang={locale} suppressHydrationWarning>
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          {/* The Payload admin bar only appears in draft preview, where it carries "Exit preview" */}
          {isEnabled && <AdminBar adminBarProps={{ preview: true }} />}

          <a
            className="sr-only z-[60] rounded-sm bg-primary px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            href="#main"
          >
            {locale === 'vi' ? 'Chuyển đến nội dung chính' : 'Skip to main content'}
          </a>
          <Header locale={locale} />
          <main className="flex-1" id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer locale={locale} />
          <RevealOnScroll />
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
