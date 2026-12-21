import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'

/** Full-width instrument-blue band with a short message and up to two actions */
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="container flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between">
        <div className="cta-copy max-w-2xl">
          {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
        </div>
        <div className="flex flex-wrap gap-3">
          {(links || []).map(({ link }, i) => (
            <CMSLink
              key={i}
              size="lg"
              {...link}
              className={
                i === 0
                  ? 'h-12 rounded-sm bg-signal px-6 text-base font-semibold text-ink hover:bg-signal/90'
                  : 'h-12 rounded-sm border-white/50 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white'
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}
