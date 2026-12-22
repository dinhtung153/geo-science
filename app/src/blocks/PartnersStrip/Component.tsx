import configPromise from '@payload-config'
import { BadgeCheck } from 'lucide-react'
import { getPayload } from 'payload'
import React from 'react'

import type { Partner, PartnersStripBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { cn } from '@/utilities/ui'

/** Logo at its own proportions, or the name as a wordmark when no logo is uploaded */
const Mark: React.FC<{ partner: Partner; tall?: boolean }> = ({ partner, tall }) =>
  partner.logo && typeof partner.logo === 'object' ? (
    <div className={cn('relative w-full', tall ? 'h-14' : 'h-12')}>
      <Media alt={partner.name} fill imgClassName="object-contain" resource={partner.logo} size="200px" />
    </div>
  ) : (
    <span className="text-center font-display text-lg font-extrabold tracking-tight text-heading">{partner.name}</span>
  )

const Cell: React.FC<{ partner: Partner; children: React.ReactNode; className?: string }> = ({
  partner,
  children,
  className,
}) =>
  partner.website ? (
    <a
      aria-label={partner.name}
      className={cn('flex h-full flex-col items-center justify-center gap-3 px-5 py-6 transition-colors hover:bg-paper', className)}
      href={partner.website}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  ) : (
    <div className={cn('flex h-full flex-col items-center justify-center gap-3 px-5 py-6', className)} title={partner.name}>
      {children}
    </div>
  )

export const PartnersStripBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  onlyDistributors,
  show,
  locale = 'vi',
}) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'partners',
    locale,
    depth: 1,
    limit: 100,
    pagination: false,
    sort: '_order',
    ...(onlyDistributors ? { where: { isDistributor: { equals: true } } } : {}),
  })

  const vi = locale === 'vi'
  const manufacturers = docs
    .filter((p) => p.kind === 'manufacturer')
    .sort((a, b) => Number(Boolean(b.isDistributor)) - Number(Boolean(a.isDistributor)))
  const partners = docs.filter((p) => p.kind !== 'manufacturer' && p.logo)
  const showMakers = show !== 'partners' && manufacturers.length > 0
  const showPartners = show !== 'manufacturers' && partners.length > 0
  if (!showMakers && !showPartners) return null

  return (
    <section className="border-t border-border bg-paper py-20 md:py-28">
      <div className="container">
        <SectionHeader eyebrow={vi ? 'Đối tác' : 'Partners'} intro={intro} title={title} />

        {showMakers && (
          <div data-reveal>
            <h3 className="label-mono mb-4 text-muted-foreground">{vi ? 'Hãng sản xuất thiết bị' : 'Manufacturers'}</h3>
            <ul className="grid grid-cols-2 overflow-hidden rounded-sm border-l border-t border-border bg-white sm:grid-cols-3 lg:grid-cols-5 dark:bg-navy-900">
              {manufacturers.map((partner) => (
                <li className="border-b border-r border-border" key={partner.id}>
                  <Cell className="min-h-36" partner={partner}>
                    <Mark partner={partner} tall />
                    {partner.isDistributor ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-text">
                        <BadgeCheck aria-hidden className="size-3.5" />
                        {vi ? 'Phân phối chính thức' : 'Official distributor'}
                      </span>
                    ) : (
                      partner.country && <span className="label-mono text-[0.6875rem] text-muted-foreground">{partner.country}</span>
                    )}
                  </Cell>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showPartners && (
          <div className={cn(showMakers && 'mt-12')} data-reveal>
            <h3 className="label-mono mb-4 text-muted-foreground">{vi ? 'Đối tác và khách hàng' : 'Partners and clients'}</h3>
            <ul className="grid grid-cols-2 overflow-hidden rounded-sm border-l border-t border-border bg-white sm:grid-cols-3 lg:grid-cols-5 dark:bg-navy-900">
              {partners.map((partner) => (
                <li className="border-b border-r border-border" key={partner.id}>
                  <Cell className="min-h-28" partner={partner}>
                    <Mark partner={partner} />
                  </Cell>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
