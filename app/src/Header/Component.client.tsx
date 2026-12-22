'use client'
import { Clock, Mail, Menu, Phone, SearchIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'

import type { SiteSetting } from '@/payload-types'
import type { NavItem } from '@/utilities/getNavigation'

import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import Link from '@/components/LocaleLink'
import { SiteLogo } from '@/components/SiteLogo'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/i18n/useLocale'
import { telHref } from '@/utilities/contactLinks'
import { cn } from '@/utilities/ui'
import { DesktopNav, MobileNav } from './Nav'

interface HeaderClientProps {
  navItems: NavItem[]
  settings: SiteSetting
}

/**
 * Two rows: a slim navy utility bar (contact, language) that scrolls away, and a sticky
 * white bar with the logo, navigation, search and the consultation CTA.
 */
export const HeaderClient: React.FC<HeaderClientProps> = ({ navItems, settings }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const t = getDictionary(useLocale())

  useEffect(() => setMobileOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const hotline = settings.hotlines?.[0]?.number
  const brandName = settings.shortName || settings.companyName || ''
  const hours = settings.workingHours?.[0]

  return (
    <>
      {/* Utility bar */}
      <div className="on-dark hidden bg-navy-950 text-[0.8125rem] text-white/75 lg:block">
        <div className="container flex h-9 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            {hotline && (
              <a className="flex items-center gap-2 transition-colors hover:text-white" href={telHref(hotline)}>
                <Phone aria-hidden className="size-3.5 text-cyan" />
                <span>
                  {t.hotline}: <strong className="figures font-semibold text-white">{hotline}</strong>
                </span>
              </a>
            )}
            {settings.email && (
              <a className="flex items-center gap-2 transition-colors hover:text-white" href={`mailto:${settings.email}`}>
                <Mail aria-hidden className="size-3.5 text-cyan" />
                <span>{settings.email}</span>
              </a>
            )}
            {hours && (
              <span className="hidden items-center gap-2 xl:flex">
                <Clock aria-hidden className="size-3.5 text-cyan" />
                <span>
                  {hours.days}: {hours.hours}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-5">
            <Suspense fallback={null}>
              <LanguageSwitcher tone="dark" />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b bg-white/95 backdrop-blur-sm transition-shadow duration-200 supports-[backdrop-filter]:bg-white/90 dark:bg-navy-900/95',
          scrolled ? 'border-transparent shadow-[0_1px_0_var(--grid),0_8px_24px_-12px_rgb(16_42_67/0.18)]' : 'border-border',
        )}
      >
        <div className="container flex h-[var(--header-h)] items-center gap-4 xl:gap-6">
          <Link aria-label={brandName} className="flex h-10 shrink-0 items-center xl:h-11" href="/">
            <SiteLogo className="h-10 xl:h-11" logo={settings.logo} name={brandName} priority />
          </Link>

          <DesktopNav items={navItems} labels={{ viewAll: t.viewAll, allProducts: t.allProducts }} />

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <Link
              aria-label={t.search}
              className="flex size-11 items-center justify-center rounded-sm text-heading transition-colors hover:bg-muted hover:text-primary"
              href="/search"
            >
              <SearchIcon className="size-5" />
            </Link>
            <Link
              className="ml-2 hidden h-11 items-center whitespace-nowrap rounded-sm bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 md:inline-flex xl:px-5"
              href="/contact"
            >
              {t.requestConsult}
            </Link>
            <button
              aria-controls="mobile-menu"
              aria-expanded={mobileOpen}
              aria-label={t.menu}
              className="flex size-11 items-center justify-center rounded-sm text-heading hover:bg-muted lg:hidden"
              onClick={() => setMobileOpen(true)}
              type="button"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        cta={{ href: '/contact', label: t.requestConsult }}
        footer={
          <div className="space-y-3 text-sm">
            {hotline && (
              <a className="flex min-h-11 items-center gap-3 font-semibold text-heading" href={telHref(hotline)}>
                <Phone aria-hidden className="size-4 text-primary" /> <span className="figures">{hotline}</span>
              </a>
            )}
            {settings.email && (
              <a className="flex min-h-11 items-center gap-3" href={`mailto:${settings.email}`}>
                <Mail aria-hidden className="size-4 text-primary" /> {settings.email}
              </a>
            )}
            <div className="flex items-center gap-4 pt-2">
              <Suspense fallback={null}>
                <LanguageSwitcher />
              </Suspense>
            </div>
          </div>
        }
        items={navItems}
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
      />
    </>
  )
}
