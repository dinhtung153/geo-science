import { ChevronRight } from 'lucide-react'
import React from 'react'

import Link from '@/components/LocaleLink'
import { cn } from '@/utilities/ui'

export type Crumb = { label: string; href?: string | null }

/** Breadcrumb trail; the last crumb is the current page */
export const Breadcrumbs: React.FC<{ items: Crumb[]; className?: string; tone?: 'light' | 'dark' }> = ({
  items,
  className,
  tone = 'dark',
}) => (
  <nav aria-label="Breadcrumb" className={className}>
    <ol className={cn('flex flex-wrap items-center gap-x-1 gap-y-1 text-sm', tone === 'dark' ? 'text-white/70' : 'text-muted-foreground')}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <li className="flex items-center gap-1" key={i}>
            {item.href && !isLast ? (
              <Link className={cn('inline-flex min-h-8 items-center', tone === 'dark' ? 'hover:text-white' : 'hover:text-foreground')} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <span aria-current={isLast ? 'page' : undefined} className={cn('line-clamp-1', isLast && (tone === 'dark' ? 'text-white' : 'text-foreground'))}>
                {item.label}
              </span>
            )}
            {!isLast && <ChevronRight aria-hidden className="size-3.5 opacity-60" />}
          </li>
        )
      })}
    </ol>
  </nav>
)

/** Navy band at the top of inner pages: breadcrumbs, optional eyebrow, title and intro */
export const PageHeader: React.FC<{
  title: string
  crumbs: Crumb[]
  intro?: string | null
  eyebrow?: string | null
  children?: React.ReactNode
}> = ({ title, crumbs, intro, eyebrow, children }) => (
  <header className="on-dark relative isolate overflow-hidden bg-navy-900 text-white">
    <div aria-hidden className="bg-tech-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_right,black,transparent_85%)]" />
    <div aria-hidden className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-blue/25 blur-[100px]" />
    <div className="container py-10 md:py-14 lg:py-16">
      <Breadcrumbs items={crumbs} />
      {eyebrow && <p className="label-mono mt-8 text-cyan">{eyebrow}</p>}
      <h1
        className={cn(
          'max-w-4xl font-display text-[2rem] font-extrabold text-white md:text-5xl',
          eyebrow ? 'mt-3' : 'mt-6',
        )}
        style={{ textWrap: 'balance' }}
      >
        {title}
      </h1>
      {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>}
      {children}
    </div>
  </header>
)
