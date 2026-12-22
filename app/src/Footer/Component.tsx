import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import React from 'react'

import type { Locale } from '@/i18n/config'
import { CMSLink } from '@/components/Link'
import Link from '@/components/LocaleLink'
import { SiteLogo } from '@/components/SiteLogo'
import { SocialLinks } from '@/components/SocialLinks'
import { getDictionary } from '@/i18n/dictionary'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { formatCopyright, telHref } from '@/utilities/contactLinks'
import { getCachedGlobal } from '@/utilities/getGlobals'

export async function Footer({ locale }: { locale: Locale }) {
  const [footer, settings] = await Promise.all([
    getCachedGlobal('footer', 1, locale)(),
    getCachedGlobal('site-settings', 1, locale)(),
  ])
  const t = getDictionary(locale)
  const brandName = settings.shortName || settings.companyName || ''
  const columns = footer.columns || []

  return (
    <footer className="on-dark mt-auto bg-navy-950 text-[0.9375rem] text-white/70">
      <div className="container grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-10">
        {/* Company */}
        <div className="space-y-5 lg:col-span-4">
          <Link
            aria-label={brandName}
            className={settings.logo ? 'inline-flex h-12 items-center rounded-sm bg-white px-3' : 'inline-flex h-12 items-center text-white'}
            href="/"
          >
            <SiteLogo className="h-9" logo={settings.logo} name={brandName} />
          </Link>
          {settings.companyName && <p className="text-base font-bold text-white">{settings.companyName}</p>}
          {settings.description && <p className="max-w-sm leading-relaxed">{settings.description}</p>}
          {settings.taxCode && (
            <p className="text-sm">
              {t.taxCode}: {settings.taxCode}
            </p>
          )}
          <SocialLinks
            className="gap-2 pt-1"
            itemClassName="size-11 rounded-sm bg-white/10 text-white hover:bg-white/20 hover:opacity-100"
            socials={settings.socials}
          />
        </div>

        {/* Link columns */}
        <div className="grid gap-10 sm:grid-cols-3 lg:col-span-5">
          {columns.map((column, i) => (
            <nav aria-label={column.title || undefined} key={column.id ?? i}>
              <h2 className="label-mono mb-5 text-white">{column.title}</h2>
              <ul className="space-y-1">
                {(column.links || []).map(({ link }, j) => (
                  <li key={j}>
                    <CMSLink className="inline-flex min-h-9 items-center py-1 leading-snug transition-colors hover:text-cyan" {...link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Contact */}
        <div className="lg:col-span-3">
          <h2 className="label-mono mb-5 text-white">{t.contactInfo}</h2>
          <ul className="space-y-4">
            {(settings.offices || []).map((office, i) => (
              <li className="flex gap-3" key={office.id ?? i}>
                <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-cyan" />
                <span className="leading-relaxed">
                  {office.address}
                  {office.mapUrl && (
                    <a
                      className="mt-1 block text-sm font-semibold text-white underline-offset-4 hover:text-cyan hover:underline"
                      href={office.mapUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t.viewMap}
                    </a>
                  )}
                </span>
              </li>
            ))}
            {(settings.hotlines || []).map((hotline, i) => (
              <li className="flex gap-3" key={hotline.id ?? i}>
                <Phone aria-hidden className="mt-1 size-4 shrink-0 text-cyan" />
                <a className="transition-colors hover:text-white" href={telHref(hotline.number)}>
                  {hotline.label ? `${hotline.label}: ` : ''}
                  <span className="figures font-semibold text-white">{hotline.number}</span>
                </a>
              </li>
            ))}
            {settings.email && (
              <li className="flex gap-3">
                <Mail aria-hidden className="mt-1 size-4 shrink-0 text-cyan" />
                <a className="break-all transition-colors hover:text-white" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            )}
            {(settings.workingHours || []).length > 0 && (
              <li className="flex gap-3">
                <Clock aria-hidden className="mt-1 size-4 shrink-0 text-cyan" />
                <span>
                  {settings.workingHours!.map((row, i) => (
                    <span className="block" key={row.id ?? i}>
                      {row.days}: <span className="figures">{row.hours}</span>
                    </span>
                  ))}
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-4 py-5 text-sm md:flex-row md:items-center md:justify-between">
          <p>{formatCopyright(settings.copyright) || `© ${new Date().getFullYear()} ${brandName}`}</p>
          <div className="flex flex-wrap items-center gap-4">
            {(footer.navItems || []).map(({ link }, i) => (
              <CMSLink className="hover:text-white" key={i} {...link} />
            ))}
            <ThemeSelector />
          </div>
        </div>
      </div>
    </footer>
  )
}
