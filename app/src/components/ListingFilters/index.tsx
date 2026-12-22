'use client'
import { Search, X } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import React, { useRef } from 'react'

import { cn } from '@/utilities/ui'

type Option = { value: string; label: string }

/**
 * Search box plus optional select filters, as a plain GET form so it works without JavaScript.
 * With JavaScript, changing a select applies it straight away.
 */
export const ListingFilters: React.FC<{
  query?: string
  searchLabel: string
  placeholder: string
  submitLabel: string
  clearLabel: string
  selects?: { name: string; label: string; value?: string; allLabel: string; options: Option[] }[]
  className?: string
}> = ({ query, searchLabel, placeholder, submitLabel, clearLabel, selects = [], className }) => {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const active = Boolean(query) || selects.some((s) => s.value)

  return (
    <form action={pathname} className={cn('flex flex-col gap-3 sm:flex-row sm:items-end', className)} method="get" ref={formRef} role="search">
      <div className="flex-1">
        <label className="mb-1.5 block text-sm font-semibold text-heading" htmlFor="listing-q">
          {searchLabel}
        </label>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-11 w-full rounded-sm border border-input bg-card pl-10 pr-3 text-base text-heading placeholder:text-muted-foreground focus-visible:border-primary"
            defaultValue={query}
            id="listing-q"
            name="q"
            placeholder={placeholder}
            type="search"
          />
        </div>
      </div>
      {selects.map((select) => (
        <div className="sm:w-56" key={select.name}>
          <label className="mb-1.5 block text-sm font-semibold text-heading" htmlFor={`listing-${select.name}`}>
            {select.label}
          </label>
          <select
            className="h-11 w-full cursor-pointer rounded-sm border border-input bg-card px-3 text-base text-heading focus-visible:border-primary"
            defaultValue={select.value || ''}
            id={`listing-${select.name}`}
            name={select.name}
            onChange={() => formRef.current?.requestSubmit()}
          >
            <option value="">{select.allLabel}</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      <div className="flex gap-2">
        <button
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          type="submit"
        >
          {submitLabel}
        </button>
        {active && (
          <button
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-input px-4 text-sm font-semibold text-heading hover:border-primary hover:text-primary"
            onClick={() => router.push(pathname)}
            type="button"
          >
            <X aria-hidden className="size-4" />
            {clearLabel}
          </button>
        )}
      </div>
    </form>
  )
}
