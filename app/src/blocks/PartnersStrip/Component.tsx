import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { PartnersStripBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'

export const PartnersStripBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  onlyDistributors,
  locale,
}) => {
  const payload = await getPayload({ config: configPromise })
  const { docs: partners } = await payload.find({
    collection: 'partners',
    locale,
    depth: 1,
    limit: 60,
    pagination: false,
    sort: '_order',
    ...(onlyDistributors ? { where: { isDistributor: { equals: true } } } : {}),
  })

  if (partners.length === 0) return null

  return (
    <section className="border-t border-border bg-card py-16">
      <div className="container">
        <SectionHeader intro={intro} title={title} />
        <ul className="grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 lg:grid-cols-6">
          {partners.map((partner) => {
            const logo = (
              <div className="relative h-12 w-full">
                {typeof partner.logo === 'object' && (
                  <Media
                    alt={partner.name}
                    fill
                    imgClassName="object-contain grayscale transition duration-300 group-hover:grayscale-0"
                    resource={partner.logo}
                    size="180px"
                  />
                )}
              </div>
            )
            return (
              <li className="border-b border-r border-border" key={partner.id}>
                {partner.website ? (
                  <a
                    aria-label={partner.name}
                    className="group flex h-28 items-center px-6"
                    href={partner.website}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {logo}
                  </a>
                ) : (
                  <div className="group flex h-28 items-center px-6" title={partner.name}>
                    {logo}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
