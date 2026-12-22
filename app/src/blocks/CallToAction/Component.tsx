import { Mail, Phone } from 'lucide-react'
import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { telHref } from '@/utilities/contactLinks'

/**
 * Closing call to action: navy panel with an engineering grid, the message and actions on the
 * left, direct hotline and email on the right (passed in by CallToActionSection on pages; inside
 * rich text it renders without them).
 */
export const CallToActionBlock: React.FC<CTABlockProps & { contact?: { hotline?: string | null; email?: string | null } }> = ({
  links,
  richText,
  contact,
}) => {
  const hotline = contact?.hotline
  const settings = { email: contact?.email }

  return (
    <section className="py-16 md:py-20">
      <div className="container">
        <div className="on-dark relative isolate overflow-hidden rounded-sm bg-navy-900 px-6 py-12 text-white md:px-12 md:py-16 lg:px-16">
          <div aria-hidden className="bg-tech-grid absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-blue/30 blur-[100px]" />
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7" data-reveal>
              <div className="cta-copy">
                {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
              </div>
              {(links || []).length > 0 && (
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {(links || []).map(({ link }, i) => (
                    <CMSLink
                      key={i}
                      {...link}
                      appearance={i === 0 ? 'highlight' : 'outlineLight'}
                      className="w-full sm:w-auto"
                      size="lg"
                    />
                  ))}
                </div>
              )}
            </div>
            {(hotline || settings.email) && (
              <ul className="grid gap-3 lg:col-span-5" data-reveal>
                {hotline && (
                  <li>
                    <a
                      className="group flex items-center gap-4 rounded-sm border border-white/15 bg-white/5 p-5 transition-colors hover:border-cyan/60 hover:bg-white/10"
                      href={telHref(hotline)}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-cyan text-ink">
                        <Phone aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="label-mono block text-white/60">Hotline</span>
                        <span className="figures mt-1 block text-xl font-bold text-white">{hotline}</span>
                      </span>
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li>
                    <a
                      className="group flex items-center gap-4 rounded-sm border border-white/15 bg-white/5 p-5 transition-colors hover:border-cyan/60 hover:bg-white/10"
                      href={`mailto:${settings.email}`}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-white/10 text-cyan">
                        <Mail aria-hidden className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="label-mono block text-white/60">Email</span>
                        <span className="mt-1 block break-all font-semibold text-white">{settings.email}</span>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
