import React from 'react'

import Link from '@/components/LocaleLink'
import { cn } from '@/utilities/ui'

/** Left-aligned section title with an optional one-line intro and a "see all" link on the right */
export const SectionHeader: React.FC<{
  title?: string | null
  intro?: string | null
  link?: { href: string; label: string } | null
  className?: string
  tone?: 'light' | 'dark'
}> = ({ title, intro, link, className, tone = 'light' }) => {
  if (!title && !intro) return null

  return (
    <div className={cn('mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-2xl">
        {title && (
          <h2 className="font-display text-4xl font-semibold md:text-5xl" style={{ textWrap: 'balance' }}>
            {title}
          </h2>
        )}
        {intro && (
          <p className={cn('mt-3 text-base leading-relaxed', tone === 'dark' ? 'text-white/75' : 'text-muted-foreground')}>
            {intro}
          </p>
        )}
      </div>
      {link && (
        <Link
          className={cn(
            'shrink-0 font-semibold underline decoration-2 underline-offset-4 hover:decoration-signal',
            tone === 'dark' ? 'text-white' : 'text-primary',
          )}
          href={link.href}
        >
          {link.label}
        </Link>
      )}
    </div>
  )
}
