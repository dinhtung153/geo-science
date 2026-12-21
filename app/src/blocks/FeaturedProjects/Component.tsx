import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { FeaturedProjectsBlock as Props, Project } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { getDictionary } from '@/i18n/dictionary'

/**
 * One lead project with its facts (client, location, year) next to a compact list of the
 * others: project references are judged on where and when, so those facts lead.
 */
export const FeaturedProjectsBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  seeAllLabel,
  projects: selected,
  limit,
  locale = 'vi',
}) => {
  const t = getDictionary(locale)
  const max = limit || 5
  let projects = (selected || []).filter((p): p is Project => typeof p === 'object')

  if (projects.length === 0) {
    const payload = await getPayload({ config: configPromise })
    const featured = await payload.find({
      collection: 'projects',
      locale,
      depth: 1,
      limit: max,
      overrideAccess: false,
      sort: ['-year', '-publishedAt'],
      where: { featured: { equals: true } },
    })
    projects = featured.docs
  }

  if (projects.length === 0) return null

  const [lead, ...rest] = projects.slice(0, max)

  return (
    <section className="bg-ink py-20 text-white md:py-24">
      <div className="container">
        <SectionHeader
          intro={intro}
          link={seeAllLabel ? { href: '/projects', label: seeAllLabel } : null}
          title={title}
          tone="dark"
        />

        <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
          <Link className="group block" href={`/projects/${lead.slug}`}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-white/5">
              {lead.coverImage && typeof lead.coverImage === 'object' && (
                <Media
                  fill
                  imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  resource={lead.coverImage}
                  size="(min-width: 1024px) 60vw, 100vw"
                />
              )}
            </div>
            <h3 className="mt-5 font-display text-3xl font-semibold group-hover:text-signal md:text-4xl">
              {lead.title}
            </h3>
            {lead.excerpt && <p className="mt-3 max-w-2xl leading-relaxed text-white/75">{lead.excerpt}</p>}
            <dl className="mt-5 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-4 text-sm">
              {[
                [t.client, lead.client],
                [t.location, lead.location],
                [t.year, lead.year],
              ].map(([label, value]) =>
                value ? (
                  <div key={String(label)}>
                    <dt className="text-white/55">{label}</dt>
                    <dd className="figures mt-1 font-medium">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          </Link>

          {rest.length > 0 && (
            <ul className="divide-y divide-white/15 border-y border-white/15">
              {rest.map((project) => (
                <li key={project.id}>
                  <Link className="group flex gap-4 py-4" href={`/projects/${project.slug}`}>
                    <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-sm bg-white/5 sm:w-36">
                      {project.coverImage && typeof project.coverImage === 'object' && (
                        <Media fill imgClassName="object-cover" resource={project.coverImage} size="144px" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold leading-snug group-hover:text-signal">{project.title}</h3>
                      <p className="figures mt-2 text-sm text-white/60">
                        {[project.location, project.year].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
