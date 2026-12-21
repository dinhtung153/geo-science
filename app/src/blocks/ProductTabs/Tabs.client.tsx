'use client'
import React, { useId, useRef, useState } from 'react'

import { cn } from '@/utilities/ui'

type Panel = { id: string; label: string; content: React.ReactNode }

/** Accessible tabs (arrow keys move between tabs). Panels are rendered on the server. */
export const ProductTabsClient: React.FC<{ panels: Panel[] }> = ({ panels }) => {
  const [active, setActive] = useState(0)
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const focusTab = (index: number) => {
    const next = (index + panels.length) % panels.length
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div>
      {panels.length > 1 && (
        <div
          className="-mx-4 mb-8 flex gap-1 overflow-x-auto border-b border-border px-4 md:mx-0 md:px-0"
          role="tablist"
        >
          {panels.map((panel, i) => (
            <button
              aria-controls={`${baseId}-panel-${panel.id}`}
              aria-selected={i === active}
              className={cn(
                'relative shrink-0 px-4 pb-3 pt-2 text-sm font-semibold transition-colors md:text-base',
                i === active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
              id={`${baseId}-tab-${panel.id}`}
              key={panel.id}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') focusTab(i + 1)
                if (e.key === 'ArrowLeft') focusTab(i - 1)
              }}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              tabIndex={i === active ? 0 : -1}
              type="button"
            >
              {panel.label}
              {/* Active marker: a signal-coloured bar sitting on the baseline */}
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-4 -bottom-px h-[3px] bg-signal transition-opacity',
                  i === active ? 'opacity-100' : 'opacity-0',
                )}
              />
            </button>
          ))}
        </div>
      )}
      {panels.map((panel, i) => (
        <div
          aria-labelledby={`${baseId}-tab-${panel.id}`}
          hidden={i !== active}
          id={`${baseId}-panel-${panel.id}`}
          key={panel.id}
          role="tabpanel"
        >
          {panel.content}
        </div>
      ))}
    </div>
  )
}
