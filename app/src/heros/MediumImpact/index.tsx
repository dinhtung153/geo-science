import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

/** Inner-page banner: navy panel, text on the left and a photo on the right */
export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  const photo = media && typeof media === 'object' ? media : null

  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-900 text-white">
      <div aria-hidden className="bg-tech-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_80%)]" />
      <div className="container grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
        <div>
          {richText && (
            <RichText className="hero-copy max-w-none [&_h1]:text-[clamp(2rem,4vw,3.25rem)]" data={richText} enableGutter={false} enableProse={false} />
          )}
          {Array.isArray(links) && links.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-3">
              {links.map(({ link }, i) => (
                <li key={i}>
                  <CMSLink {...link} appearance={i === 0 ? 'highlight' : 'outlineLight'} size="lg" />
                </li>
              ))}
            </ul>
          )}
        </div>
        {photo && (
          <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-navy-700">
            <Media fill imgClassName="object-cover" priority resource={photo} size="(min-width: 1024px) 50vw, 100vw" />
          </div>
        )}
      </div>
    </section>
  )
}
