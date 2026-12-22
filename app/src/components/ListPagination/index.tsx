import React from 'react'

import Link from '@/components/LocaleLink'
import { cn } from '@/utilities/ui'

/** Page links using ?page=N on the current listing path */
export const ListPagination: React.FC<{
  basePath: string
  page: number
  totalPages: number
  labels: { previous: string; next: string; page: string }
  query?: Record<string, string | undefined>
}> = ({ basePath, page, totalPages, labels, query = {} }) => {
  if (totalPages <= 1) return null

  const href = (p: number) => {
    const params = new URLSearchParams(
      Object.entries({ ...query, page: p > 1 ? String(p) : undefined }).filter(
        (entry): entry is [string, string] => Boolean(entry[1]),
      ),
    )
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }

  // First, last, and two pages around the current one
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )

  const itemClass = 'figures flex h-11 min-w-11 items-center justify-center rounded-sm border border-border bg-card px-3 text-sm font-semibold text-heading transition-colors'

  return (
    <nav aria-label={labels.page} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link className={cn(itemClass, 'hover:border-primary hover:text-primary')} href={href(page - 1)} rel="prev">
          {labels.previous}
        </Link>
      )}
      {pages.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          {p === page ? (
            <span aria-current="page" className={cn(itemClass, 'border-primary bg-primary text-primary-foreground')}>
              {p}
            </span>
          ) : (
            <Link className={cn(itemClass, 'hover:border-primary hover:text-primary')} href={href(p)}>
              {p}
            </Link>
          )}
        </React.Fragment>
      ))}
      {page < totalPages && (
        <Link className={cn(itemClass, 'hover:border-primary hover:text-primary')} href={href(page + 1)} rel="next">
          {labels.next}
        </Link>
      )}
    </nav>
  )
}
