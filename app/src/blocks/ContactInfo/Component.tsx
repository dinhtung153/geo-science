import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import React from 'react'

import type { ContactInfoBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import type { FormBlockType } from '@/blocks/Form/Component'

import { FormBlock } from '@/blocks/Form/Component'
import { getDictionary } from '@/i18n/dictionary'
import { telHref, zaloHref } from '@/utilities/contactLinks'
import { getCachedGlobal } from '@/utilities/getGlobals'

/** Contact details from Site settings on the left, the enquiry form on the right, map below */
export const ContactInfoBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  form,
  locale = 'vi',
}) => {
  const t = getDictionary(locale)
  const settings = await getCachedGlobal('site-settings', 1, locale)()
  const offices = settings.offices || []
  const mapOffice = offices.find((o) => o.mapEmbedUrl)

  return (
    <section className="py-12 lg:py-16">
      <div className="container grid gap-12 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold">{settings.companyName}</h2>
          <ul className="mt-6 space-y-5">
            {offices.map((office, i) => (
              <li className="flex gap-3" key={office.id ?? i}>
                <MapPin className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold">{office.name}</p>
                  <p className="text-muted-foreground">{office.address}</p>
                  {office.phone && (
                    <a className="figures text-sm hover:text-primary" href={telHref(office.phone)}>
                      {office.phone}
                    </a>
                  )}
                  {office.mapUrl && (
                    <a
                      className="mt-1 block text-sm font-semibold text-primary underline underline-offset-4"
                      href={office.mapUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t.viewMap}
                    </a>
                  )}
                </div>
              </li>
            ))}
            {(settings.hotlines || []).length > 0 && (
              <li className="flex gap-3">
                <Phone className="mt-1 size-5 shrink-0 text-primary" />
                <ul>
                  {settings.hotlines!.map((h, i) => (
                    <li key={h.id ?? i}>
                      {h.label && <span className="text-muted-foreground">{h.label}: </span>}
                      <a className="figures font-semibold hover:text-primary" href={telHref(h.number)}>
                        {h.number}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            )}
            {settings.email && (
              <li className="flex gap-3">
                <Mail className="mt-1 size-5 shrink-0 text-primary" />
                <a className="font-semibold hover:text-primary" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            )}
            {(settings.workingHours || []).length > 0 && (
              <li className="flex gap-3">
                <Clock className="mt-1 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold">{t.workingHours}</p>
                  {settings.workingHours!.map((row, i) => (
                    <p className="figures text-muted-foreground" key={row.id ?? i}>
                      {row.days}: {row.hours}
                    </p>
                  ))}
                </div>
              </li>
            )}
          </ul>
          {settings.zaloPhone && (
            <a
              className="mt-8 inline-flex h-11 items-center rounded-sm border border-border px-5 font-semibold hover:border-primary"
              href={zaloHref(settings.zaloPhone)}
              rel="noopener noreferrer"
              target="_blank"
            >
              Zalo: {settings.zaloPhone}
            </a>
          )}
        </div>

        {form && typeof form === 'object' && (
          <div className="border-t-[3px] border-signal bg-card p-6 md:p-8">
            {title && <h2 className="font-display text-3xl font-semibold">{title}</h2>}
            {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
            <div className="mt-6">
              <FormBlock embedded enableIntro={false} form={form as unknown as FormBlockType['form']} />
            </div>
          </div>
        )}
      </div>

      {mapOffice?.mapEmbedUrl && (
        <div className="container mt-12">
          <iframe
            className="h-[26rem] w-full rounded-sm border border-border"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={mapOffice.mapEmbedUrl}
            title={`${t.viewMap}: ${mapOffice.name}`}
          />
        </div>
      )}
    </section>
  )
}
