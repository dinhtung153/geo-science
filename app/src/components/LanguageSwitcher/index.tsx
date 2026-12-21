'use client'
import NextLink from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'

import { locales, switchLocaleInPath, type Locale } from '@/i18n/config'
import { useLocale } from '@/i18n/useLocale'
import { cn } from '@/utilities/ui'

const labels: Record<Locale, { short: string; full: string }> = {
  vi: { short: 'VI', full: 'Tiếng Việt' },
  en: { short: 'EN', full: 'English' },
}

/** Links to the current page in each locale, keeping the path and query string */
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const current = useLocale()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = searchParams?.toString()

  return (
    <div className={cn('flex items-center gap-1 text-sm', className)}>
      {locales.map((locale, i) => (
        <React.Fragment key={locale}>
          {i > 0 && <span className="text-muted-foreground">|</span>}
          <NextLink
            aria-current={locale === current ? 'true' : undefined}
            className={cn(
              'px-1 hover:underline',
              locale === current ? 'font-semibold' : 'text-muted-foreground',
            )}
            href={`${switchLocaleInPath(pathname || '/', locale)}${query ? `?${query}` : ''}`}
            hrefLang={locale}
            lang={locale}
            title={labels[locale].full}
          >
            {labels[locale].short}
          </NextLink>
        </React.Fragment>
      ))}
    </div>
  )
}
