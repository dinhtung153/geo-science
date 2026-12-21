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

  return (
    <footer className="mt-auto bg-ink text-white/75">
      <div className="container grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        {/* Company */}
        <div className="space-y-4 lg:col-span-1">
          <Link className="flex h-12 items-center text-white" href="/">
            <SiteLogo className="h-12" logo={settings.logoOnDark || settings.logo} name={brandName} />
          </Link>
          {settings.companyName && <p className="font-semibold text-white">{settings.companyName}</p>}
          {settings.description && <p className="text-sm leading-relaxed">{settings.description}</p>}
          {settings.taxCode && (
            <p className="text-sm">
              {t.taxCode}: {settings.taxCode}
            </p>
          )}
          <SocialLinks itemClassName="bg-white/10 text-white" socials={settings.socials} />
        </div>

        {/* Link columns */}
        {(footer.columns || []).map((column, i) => (
          <div key={column.id ?? i}>
            <h3 className="mb-4 font-display text-xl font-semibold text-white">{column.title}</h3>
            <ul className="space-y-2 text-sm">
              {(column.links || []).map(({ link }, j) => (
                <li key={j}>
                  <CMSLink className="hover:text-white" {...link} />
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Contact */}
        <div>
          <h3 className="mb-4 font-display text-xl font-semibold text-white">{t.contactInfo}</h3>
          <ul className="space-y-3 text-sm">
            {(settings.offices || []).map((office, i) => (
              <li className="flex gap-2" key={office.id ?? i}>
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong className="text-white">{office.name}:</strong> {office.address}
                  {office.mapUrl && (
                    <>
                      {' '}
                      <a className="underline hover:text-white" href={office.mapUrl} rel="noopener noreferrer" target="_blank">
                        ({t.viewMap})
                      </a>
                    </>
                  )}
                </span>
              </li>
            ))}
            {(settings.hotlines || []).map((hotline, i) => (
              <li className="flex gap-2" key={hotline.id ?? i}>
                <Phone className="mt-0.5 size-4 shrink-0" />
                <a className="hover:text-white" href={telHref(hotline.number)}>
                  {hotline.label ? `${hotline.label}: ` : ''}
                  {hotline.number}
                </a>
              </li>
            ))}
            {settings.email && (
              <li className="flex gap-2">
                <Mail className="mt-0.5 size-4 shrink-0" />
                <a className="hover:text-white" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            )}
            {(settings.workingHours || []).length > 0 && (
              <li className="flex gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" />
                <span>
                  {settings.workingHours!.map((row, i) => (
                    <span className="block" key={row.id ?? i}>
                      {row.days}: {row.hours}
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
        <div className="container flex flex-col gap-4 py-4 text-sm md:flex-row md:items-center md:justify-between">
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
