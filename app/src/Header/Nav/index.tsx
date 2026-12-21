'use client'

import { ChevronDown, ChevronRight, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

import type { NavItem } from '@/utilities/getNavigation'

import Link from '@/components/LocaleLink'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/i18n/useLocale'
import { cn } from '@/utilities/ui'

/** A menu label: a link when it has an href, plain text otherwise */
const NavLabel: React.FC<{ item: NavItem; className?: string }> = ({ item, className }) =>
  item.href ? (
    <Link
      className={className}
      href={item.href}
      {...(item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      {item.label}
    </Link>
  ) : (
    <span className={className}>{item.label}</span>
  )

/** True when the current page is this item or one of its descendants */
const useIsActive = () => {
  const pathname = usePathname() || ''
  const path = pathname.replace(/^\/(vi|en)(?=\/|$)/, '') || '/'
  const isActive = (item: NavItem): boolean =>
    (item.href !== null &&
      (item.href === '/' ? path === '/' : path === item.href || path.startsWith(`${item.href}/`))) ||
    item.children.some(isActive)
  return isActive
}

/** Desktop: hover/focus dropdowns, up to three levels */
export const DesktopNav: React.FC<{ items: NavItem[] }> = ({ items }) => {
  const isActive = useIsActive()

  return (
    <nav className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {items.map((item, i) => (
          <li className="group relative" key={i}>
            <div
              className={cn(
                'flex items-center gap-1 rounded px-3 py-2 text-sm font-semibold uppercase transition-colors hover:text-primary',
                isActive(item) && 'text-primary',
              )}
            >
              <NavLabel item={item} />
              {item.children.length > 0 && <ChevronDown className="size-4" />}
            </div>

            {item.children.length > 0 && (
              <ul className="invisible absolute left-0 top-full min-w-64 rounded-md border border-border bg-background py-2 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {item.children.map((child, j) => (
                  <li className="group/sub relative" key={j}>
                    <div className="flex items-center justify-between gap-2 px-4 py-2 text-sm hover:bg-muted hover:text-primary">
                      <NavLabel className="flex-1" item={child} />
                      {child.children.length > 0 && <ChevronRight className="size-4" />}
                    </div>

                    {child.children.length > 0 && (
                      <ul className="invisible absolute left-full top-0 min-w-60 rounded-md border border-border bg-background py-2 opacity-0 shadow-lg transition-opacity group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100">
                        {child.children.map((grandchild, k) => (
                          <li key={k}>
                            <NavLabel
                              className="block px-4 py-2 text-sm hover:bg-muted hover:text-primary"
                              item={grandchild}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

const MobileItem: React.FC<{ item: NavItem; depth: number }> = ({ item, depth }) => {
  const [open, setOpen] = useState(false)
  const t = getDictionary(useLocale())
  const hasChildren = item.children.length > 0

  return (
    <li>
      <div
        className="flex items-center justify-between border-b border-border"
        style={{ paddingLeft: depth * 16 }}
      >
        <NavLabel className={cn('flex-1 py-3', depth === 0 && 'font-semibold uppercase')} item={item} />
        {hasChildren && (
          <button
            aria-expanded={open}
            aria-label={t.openSubmenu}
            className="p-3"
            onClick={() => setOpen(!open)}
            type="button"
          >
            <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul>
          {item.children.map((child, i) => (
            <MobileItem depth={depth + 1} item={child} key={i} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Mobile: slide-in drawer with collapsible submenus */
export const MobileNav: React.FC<{
  items: NavItem[]
  open: boolean
  onClose: () => void
  footer?: React.ReactNode
}> = ({ items, open, onClose, footer }) => {
  const t = getDictionary(useLocale())

  return (
    <div className={cn('fixed inset-0 z-50 lg:hidden', !open && 'pointer-events-none')}>
      <div
        aria-hidden
        className={cn('absolute inset-0 bg-black/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
      />
      <aside
        aria-hidden={!open}
        className={cn(
          'absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-background shadow-xl transition-transform',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <span className="font-semibold">{t.menu}</span>
          <button aria-label={t.closeMenu} className="p-1" onClick={onClose} type="button">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4">
          <ul>
            {items.map((item, i) => (
              <MobileItem depth={0} item={item} key={i} />
            ))}
          </ul>
        </nav>
        {footer && <div className="border-t border-border p-4">{footer}</div>}
      </aside>
    </div>
  )
}
