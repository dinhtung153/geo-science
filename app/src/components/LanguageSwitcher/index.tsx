'use client'
import { usePathname, useSearchParams } from 'next/navigation'
import React from 'react'

import { locales, switchLocaleInPath, type Locale } from '@/i18n/config'
import { useLocale } from '@/i18n/useLocale'
import { cn } from '@/utilities/ui'

const labels: Record<Locale, { short: string; full: string }> = {
  vi: { short: 'VI', full: 'Tiếng Việt' },
  en: { short: 'EN', full: 'English' },
}

/**
 * Links to the current page in each locale, keeping the path and query string.
 * Plain <a> on purpose: each locale has its own root layout (<html lang>), so switching
 * must be a full page load. A client-side <Link> would re-render <head> in the browser,
 * which re-inserts the theme script and triggers React's "script tag" error.
 */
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
          <a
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
          </a>
        </React.Fragment>
      ))}
    </div>
  )
}
