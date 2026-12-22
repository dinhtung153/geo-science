import configPromise from '@payload-config'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { getPayload } from 'payload'
import React from 'react'

import type { FeaturedProjectsBlock as Props, Project, ProjectCategory } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { cn } from '@/utilities/ui'

const categoryOf = (project: Project) =>
  typeof project.category === 'object' ? (project.category as ProjectCategory | null)?.title : null

/** Large photo card with the title over a gradient (lead project) */
const LeadCard: React.FC<{ project: Project; className?: string }> = ({ project, className }) => (
  <Link
    className={cn('group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-sm bg-navy-900 p-6 text-white md:p-8', className)}
    href={`/projects/${project.slug}`}
  >
    {project.coverImage && typeof project.coverImage === 'object' && (
      <Media
        fill
        imgClassName="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        resource={project.coverImage}
        size="(min-width: 1024px) 58vw, 100vw"
      />
    )}
    <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/0" />
    {categoryOf(project) && (
      <span className="label-mono mb-4 self-start rounded-sm bg-cyan px-2 py-1 text-ink">{categoryOf(project)}</span>
    )}
    <h3 className="max-w-2xl text-2xl font-extrabold leading-tight text-white md:text-3xl" style={{ textWrap: 'balance' }}>
      {project.title}
    </h3>
    {project.excerpt && <p className="mt-3 line-clamp-2 max-w-2xl text-white/80">{project.excerpt}</p>}
    <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/20 pt-4 text-sm text-white/80">
      {project.location && (
        <div className="flex items-start gap-1.5">
          <dt className="sr-only">Location</dt>
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cyan" />
          <dd className="line-clamp-1">{project.location}</dd>
        </div>
      )}
      {project.year && (
        <div>
          <dt className="sr-only">Year</dt>
          <dd className="figures font-mono">{project.year}</dd>
        </div>
      )}
    </dl>
  </Link>
)

/** Photo on top, facts below */
export const ProjectCard: React.FC<{ project: Project; viewLabel: string; headingLevel?: 'h2' | 'h3' }> = ({
  project,
  viewLabel,
  headingLevel: Heading = 'h3',
}) => (
  <Link
    className="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgb(16_42_67/0.35)]"
    href={`/projects/${project.slug}`}
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-navy-700">
      {project.coverImage && typeof project.coverImage === 'object' && (
        <Media
          fill
          imgClassName="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          resource={project.coverImage}
          size="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      )}
      {categoryOf(project) && (
        <span className="label-mono absolute left-3 top-3 rounded-sm bg-white/95 px-2 py-1 text-[0.6875rem] text-ink">
          {categoryOf(project)}
        </span>
      )}
    </div>
    <div className="flex flex-1 flex-col p-5">
      <Heading className="line-clamp-3 font-bold leading-snug text-heading group-hover:text-primary">{project.title}</Heading>
      {project.location && (
        <p className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cyan-text" />
          <span className="line-clamp-2">{project.location}</span>
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-4 pt-4">
        <span className="figures font-mono text-sm text-muted-foreground">{project.year || ''}</span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
          {viewLabel}
          <ArrowUpRight aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  </Link>
)

/** Lead project large, two beside it, the rest in a row below */
export const FeaturedProjectsBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  seeAllLabel,
  projects: selected,
  limit,
  locale = 'vi',
}) => {
  const max = limit || 6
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
  const side = rest.slice(0, 2)
  const below = rest.slice(2)
  const viewLabel = locale === 'vi' ? 'Xem dự án' : 'View project'

  return (
    <section className="py-20 md:py-28">
      <div className="container">
        <SectionHeader
          eyebrow={locale === 'vi' ? 'Dự án' : 'Projects'}
          intro={intro}
          link={seeAllLabel ? { href: '/projects', label: seeAllLabel } : null}
          title={title}
        />

        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7" data-reveal>
            <LeadCard className="h-full" project={lead} />
          </div>
          {side.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-6">
              {side.map((project) => (
                <li data-reveal key={project.id}>
                  <ProjectCard project={project} viewLabel={viewLabel} />
                </li>
              ))}
            </ul>
          )}
        </div>
        {below.length > 0 && (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-6">
            {below.map((project) => (
              <li data-reveal key={project.id}>
                <ProjectCard project={project} viewLabel={viewLabel} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
