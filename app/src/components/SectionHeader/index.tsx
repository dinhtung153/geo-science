import { ArrowRight } from 'lucide-react'
import React from 'react'

import Link from '@/components/LocaleLink'
import { cn } from '@/utilities/ui'

/** Small mono label with a cyan tick, used above section titles */
export const Eyebrow: React.FC<{ children: React.ReactNode; tone?: 'light' | 'dark'; className?: string }> = ({
  children,
  tone = 'light',
  className,
}) => (
  <p className={cn('label-mono flex items-center gap-3', tone === 'dark' ? 'text-cyan' : 'text-cyan-text', className)}>
    <span aria-hidden className="h-px w-8 bg-current" />
    {children}
  </p>
)

/** Left-aligned section title with an optional eyebrow, intro and a "see all" link on the right */
export const SectionHeader: React.FC<{
  eyebrow?: string | null
  title?: string | null
  intro?: string | null
  link?: { href: string; label: string } | null
  className?: string
  tone?: 'light' | 'dark'
  as?: 'h1' | 'h2'
}> = ({ eyebrow, title, intro, link, className, tone = 'light', as: Heading = 'h2' }) => {
  if (!title && !intro) return null

  return (
    <div
      className={cn('mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between', className)}
      data-reveal
    >
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow className="mb-4" tone={tone}>{eyebrow}</Eyebrow>}
        {title && (
          <Heading
            className={cn(
              'font-display text-[1.875rem] font-extrabold md:text-[2.5rem]',
              tone === 'dark' ? 'text-white' : 'text-heading',
            )}
            style={{ textWrap: 'balance' }}
          >
            {title}
          </Heading>
        )}
        {intro && (
          <p className={cn('mt-4 max-w-2xl text-[1.0625rem] leading-relaxed', tone === 'dark' ? 'text-white/75' : 'text-muted-foreground')}>
            {intro}
          </p>
        )}
      </div>
      {link && (
        <Link
          className={cn(
            'group inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold',
            tone === 'dark' ? 'text-white hover:text-cyan' : 'text-primary hover:text-blue-700',
          )}
          href={link.href}
        >
          {link.label}
          <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}
