'use client'
import { Mail, Menu, Phone, SearchIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'

import type { SiteSetting } from '@/payload-types'
import type { NavItem } from '@/utilities/getNavigation'

import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import Link from '@/components/LocaleLink'
import { SiteLogo } from '@/components/SiteLogo'
import { SocialLinks } from '@/components/SocialLinks'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/i18n/useLocale'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import { telHref } from '@/utilities/contactLinks'
import { DesktopNav, MobileNav } from './Nav'

interface HeaderClientProps {
  navItems: NavItem[]
  settings: SiteSetting
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ navItems, settings }) => {
  /* Storing the value in a useState to avoid hydration errors */
  const [theme, setTheme] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()
  const t = getDictionary(useLocale())

  useEffect(() => {
    setHeaderTheme(null)
    setMobileOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (headerTheme && headerTheme !== theme) setTheme(headerTheme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headerTheme])

  const hotline = settings.hotlines?.[0]?.number
  const brandName = settings.shortName || settings.companyName || ''

  return (
    <header className="relative z-20 border-b border-border bg-card" {...(theme ? { 'data-theme': theme } : {})}>
      {/* Top bar: hotline, email, socials, language */}
      <div className="hidden bg-ink text-sm text-white/80 md:block">
        <div className="container flex h-10 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {hotline && (
              <a className="flex items-center gap-2 hover:text-white" href={telHref(hotline)}>
                <Phone className="size-4" />
                <span>
                  {t.hotline}: <strong className="figures text-white">{hotline}</strong>
                </span>
              </a>
            )}
            {settings.email && (
              <a className="flex items-center gap-2 hover:text-white" href={`mailto:${settings.email}`}>
                <Mail className="size-4" />
                <span>{settings.email}</span>
              </a>
            )}
          </div>
          <div className="flex items-center gap-4">
            <SocialLinks itemClassName="text-white/80 hover:text-white" socials={settings.socials} />
            <Suspense fallback={null}>
              <LanguageSwitcher className="[&_a]:text-white/70 [&_a[aria-current]]:text-white" />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Main bar: logo + navigation */}
      <div className="container flex h-20 items-center justify-between gap-6">
        <Link className="flex h-12 shrink-0 items-center" href="/">
          <SiteLogo className="h-12" logo={settings.logo} name={brandName} priority />
        </Link>

        <DesktopNav items={navItems} />

        <div className="flex items-center gap-2">
          <Link aria-label={t.search} className="p-2" href="/search">
            <SearchIcon className="size-5 text-primary" />
          </Link>
          <button
            aria-expanded={mobileOpen}
            aria-label={t.menu}
            className="p-2 lg:hidden"
            onClick={() => setMobileOpen(true)}
            type="button"
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      <MobileNav
        footer={
          <div className="space-y-3 text-sm">
            {hotline && (
              <a className="flex items-center gap-2" href={telHref(hotline)}>
                <Phone className="size-4" /> {hotline}
              </a>
            )}
            {settings.email && (
              <a className="flex items-center gap-2" href={`mailto:${settings.email}`}>
                <Mail className="size-4" /> {settings.email}
              </a>
            )}
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
          </div>
        }
        items={navItems}
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
      />
    </header>
  )
}
