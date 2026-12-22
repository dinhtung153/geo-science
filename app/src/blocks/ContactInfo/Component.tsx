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

  const item = 'flex gap-4 border-b border-border py-5 first:pt-0 last:border-0 last:pb-0'
  const icon = 'flex size-11 shrink-0 items-center justify-center rounded-sm bg-blue-50 text-primary'

  return (
    <section className="py-12 lg:py-16">
      <div className="container grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="label-mono text-cyan-text">{t.contactInfo}</p>
          <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">{settings.companyName}</h2>
          {settings.description && <p className="mt-3 leading-relaxed text-muted-foreground">{settings.description}</p>}
          <ul className="mt-8 rounded-sm border border-border bg-card p-6">
            {offices.map((office, i) => (
              <li className={item} key={office.id ?? i}>
                <span className={icon}>
                  <MapPin aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="font-bold text-heading">{office.name}</p>
                  <p className="mt-1 leading-relaxed">{office.address}</p>
                  {office.phone && (
                    <a className="figures text-sm hover:text-primary" href={telHref(office.phone)}>
                      {office.phone}
                    </a>
                  )}
                  {office.mapUrl && (
                    <a
                      className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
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
              <li className={item}>
                <span className={icon}>
                  <Phone aria-hidden className="size-5" />
                </span>
                <ul className="space-y-1">
                  {settings.hotlines!.map((h, i) => (
                    <li key={h.id ?? i}>
                      {h.label && <span className="text-muted-foreground">{h.label}: </span>}
                      <a className="figures text-lg font-bold text-heading hover:text-primary" href={telHref(h.number)}>
                        {h.number}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            )}
            {settings.email && (
              <li className={item}>
                <span className={icon}>
                  <Mail aria-hidden className="size-5" />
                </span>
                <a className="self-center break-all font-semibold text-heading hover:text-primary" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            )}
            {(settings.workingHours || []).length > 0 && (
              <li className={item}>
                <span className={icon}>
                  <Clock aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="font-bold text-heading">{t.workingHours}</p>
                  {settings.workingHours!.map((row, i) => (
                    <p className="figures mt-1" key={row.id ?? i}>
                      {row.days}: {row.hours}
                    </p>
                  ))}
                </div>
              </li>
            )}
          </ul>
          {settings.zaloPhone && (
            <a
              className="mt-5 inline-flex h-11 items-center rounded-sm border border-input bg-card px-5 font-semibold text-heading hover:border-primary hover:text-primary"
              href={zaloHref(settings.zaloPhone)}
              rel="noopener noreferrer"
              target="_blank"
            >
              Zalo: <span className="figures ml-1">{settings.zaloPhone}</span>
            </a>
          )}
        </div>

        {form && typeof form === 'object' && (
          <div className="rounded-sm border border-border bg-paper p-6 md:p-8 lg:col-span-7">
            {title && <h2 className="text-2xl font-extrabold md:text-3xl">{title}</h2>}
            {intro && <p className="mt-3 leading-relaxed text-muted-foreground">{intro}</p>}
            <div className="mt-7">
              <FormBlock embedded enableIntro={false} form={form as unknown as FormBlockType['form']} />
            </div>
          </div>
        )}
      </div>

      {mapOffice?.mapEmbedUrl && (
        <div className="container mt-12">
          <iframe
            className="h-[22rem] w-full rounded-sm border border-border md:h-[26rem]"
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
