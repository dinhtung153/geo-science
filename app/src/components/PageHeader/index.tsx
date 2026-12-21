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
    <ol className={cn('flex flex-wrap items-center gap-1 text-sm', tone === 'dark' ? 'text-white/65' : 'text-muted-foreground')}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        return (
          <li className="flex items-center gap-1" key={i}>
            {item.href && !isLast ? (
              <Link className={tone === 'dark' ? 'hover:text-white' : 'hover:text-foreground'} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <span aria-current={isLast ? 'page' : undefined} className={cn(isLast && (tone === 'dark' ? 'text-white' : 'text-foreground'))}>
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

/** Ink band at the top of inner pages: breadcrumbs, title and an optional intro */
export const PageHeader: React.FC<{
  title: string
  crumbs: Crumb[]
  intro?: string | null
  children?: React.ReactNode
}> = ({ title, crumbs, intro, children }) => (
  <header className="bg-ink text-white">
    <div className="container py-10 md:py-14">
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold md:text-6xl" style={{ textWrap: 'balance' }}>
        {title}
      </h1>
      {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/75">{intro}</p>}
      {children}
    </div>
  </header>
)
