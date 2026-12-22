'use client'

import { ArrowRight, ChevronDown, ChevronRight, X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import React, { useCallback, useEffect, useId, useRef, useState } from 'react'

import type { NavItem } from '@/utilities/getNavigation'

import Link from '@/components/LocaleLink'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/i18n/useLocale'
import { cn } from '@/utilities/ui'

const linkProps = (item: NavItem) =>
  item.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}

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

type Labels = { viewAll: string; allProducts: string }

/* ------------------------------------------------------------------ */
/* Desktop                                                             */
/* ------------------------------------------------------------------ */

/** Product categories: top-level groups on the left, the hovered group's categories on the right */
const MegaPanel: React.FC<{ item: NavItem; labels: Labels; onNavigate: () => void }> = ({
  item,
  labels,
  onNavigate,
}) => {
  const [active, setActive] = useState(0)
  const group = item.children[active]

  return (
    <div className="container grid grid-cols-[18rem_1fr] gap-0 py-0">
      <ul className="border-r border-border py-6 pr-4">
        {item.children.map((child, i) => (
          <li key={i}>
            <Link
              className={cn(
                'flex min-h-11 items-center justify-between gap-3 rounded-sm px-3 py-2 text-sm font-semibold transition-colors',
                i === active ? 'bg-blue-50 text-primary' : 'text-heading hover:bg-muted',
              )}
              href={child.href || '#'}
              onClick={onNavigate}
              onFocus={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
            >
              <span>{child.label}</span>
              {child.children.length > 0 && <ChevronRight aria-hidden className="size-4 shrink-0 opacity-60" />}
            </Link>
          </li>
        ))}
        {item.href && (
          <li className="mt-3 border-t border-border pt-3">
            <Link
              className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-primary hover:underline"
              href={item.href}
              onClick={onNavigate}
            >
              {labels.allProducts} <ArrowRight aria-hidden className="size-4" />
            </Link>
          </li>
        )}
      </ul>

      <div className="py-6 pl-8">
        {group && (
          <>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <p className="label-mono text-cyan-text">{group.label}</p>
              {group.href && (
                <Link
                  className="text-sm font-semibold text-primary hover:underline"
                  href={group.href}
                  onClick={onNavigate}
                >
                  {labels.viewAll}
                </Link>
              )}
            </div>
            {group.children.length > 0 ? (
              <ul className="grid grid-cols-2 gap-x-6 xl:grid-cols-3">
                {group.children.map((leaf, j) => (
                  <li key={j}>
                    <Link
                      className="group flex min-h-10 items-center gap-2 border-b border-border/70 py-2 text-sm text-foreground transition-colors hover:text-primary"
                      href={leaf.href || '#'}
                      onClick={onNavigate}
                    >
                      <span aria-hidden className="h-px w-2.5 bg-border transition-all group-hover:w-4 group-hover:bg-primary" />
                      {leaf.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Link
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                href={group.href || '#'}
                onClick={onNavigate}
              >
                {labels.viewAll} <ArrowRight aria-hidden className="size-4" />
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Hover or click opens a menu; Escape and clicks outside close it. Items with `mega` render a
 * full-width panel under the header, the others a compact dropdown (with one nested level).
 */
export const DesktopNav: React.FC<{ items: NavItem[]; labels: Labels }> = ({ items, labels }) => {
  const isActive = useIsActive()
  const [open, setOpen] = useState<number | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const baseId = useId()
  const pathname = usePathname()

  const close = useCallback(() => setOpen(null), [])
  useEffect(close, [pathname, close])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const trigger = navRef.current?.querySelector<HTMLButtonElement>(`[data-trigger="${open}"]`)
        setOpen(null)
        trigger?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null)
    }
    // Safety net for missed mouseleave events: any mouse movement outside the open item
    // (its label and its panel) closes the menu after the usual short delay
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const owner = (e.target as Element | null)?.closest?.('[data-menu-index]')
      if (!owner || Number((owner as HTMLElement).dataset.menuIndex) !== open) {
        if (!closeTimer.current) closeTimer.current = setTimeout(() => setOpen(null), 120)
      } else {
        clearTimeout(closeTimer.current)
        closeTimer.current = undefined
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('pointermove', onPointerMove)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('pointermove', onPointerMove)
    }
  }, [open])

  const enter = (i: number) => {
    clearTimeout(closeTimer.current)
    closeTimer.current = undefined
    setOpen(i)
  }
  const leave = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(null), 120)
  }


  return (
    <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex" ref={navRef}>
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {items.map((item, i) => {
          const hasChildren = item.children.length > 0
          const isOpen = open === i
          const panelId = `${baseId}-panel-${i}`
          const itemClass = cn(
            'relative flex h-[var(--header-h)] items-center gap-1 whitespace-nowrap px-1.5 text-[0.875rem] font-semibold text-heading transition-colors hover:text-primary xl:px-3.5 xl:text-[0.9375rem]',
            'after:absolute after:inset-x-1.5 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-primary after:transition-transform xl:after:inset-x-3.5',
            (isActive(item) || isOpen) && 'text-primary after:scale-x-100',
          )

          return (
            <li
              className={cn(!item.mega && 'relative')}
              data-menu-index={i}
              key={i}
              onMouseEnter={hasChildren ? () => enter(i) : undefined}
              onMouseLeave={hasChildren ? leave : undefined}
            >
              {hasChildren ? (
                <div className="flex items-center">
                  {item.href ? (
                    <Link className={cn(itemClass, 'pr-1 xl:pr-1')} href={item.href} {...linkProps(item)}>
                      {item.label}
                    </Link>
                  ) : (
                    <span className={cn(itemClass, 'pr-1 xl:pr-1')}>{item.label}</span>
                  )}
                  <button
                    aria-controls={panelId}
                    aria-expanded={isOpen}
                    aria-label={`${item.label}: ${labels.viewAll}`}
                    className="flex size-7 items-center justify-center rounded-sm text-heading hover:bg-muted hover:text-primary"
                    data-trigger={i}
                    onClick={() => setOpen(isOpen ? null : i)}
                    type="button"
                  >
                    <ChevronDown aria-hidden className={cn('size-4 transition-transform duration-200', isOpen && 'rotate-180')} />
                  </button>
                </div>
              ) : (
                <Link className={itemClass} href={item.href || '#'} {...linkProps(item)}>
                  {item.label}
                </Link>
              )}

              {hasChildren && (
                <div
                  className={cn(
                    'absolute top-full z-50 isolate border border-border bg-white text-foreground shadow-[0_24px_48px_-24px_rgb(16_42_67/0.35)] transition-[opacity,transform] duration-200',
                    item.mega ? 'inset-x-0 border-x-0' : 'left-0 min-w-72 rounded-b-sm',
                    isOpen ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-1 opacity-0',
                  )}
                  id={panelId}
                >
                  {item.mega ? (
                    <MegaPanel item={item} labels={labels} onNavigate={close} />
                  ) : (
                    <ul className="py-2">
                      {item.children.map((child, j) => (
                        <li className="group/sub relative" key={j}>
                          <Link
                            className="flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted hover:text-primary"
                            href={child.href || '#'}
                            onClick={close}
                            {...linkProps(child)}
                          >
                            <span>{child.label}</span>
                            {child.children.length > 0 && <ChevronRight aria-hidden className="size-4 opacity-60" />}
                          </Link>
                          {child.children.length > 0 && (
                            <ul className="invisible absolute left-full top-0 min-w-64 border border-border bg-white py-2 opacity-0 shadow-lg transition-opacity group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100">
                              {child.children.map((grandchild, k) => (
                                <li key={k}>
                                  <Link
                                    className="flex min-h-11 items-center px-4 py-2 text-sm hover:bg-muted hover:text-primary"
                                    href={grandchild.href || '#'}
                                    onClick={close}
                                  >
                                    {grandchild.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */
/* ------------------------------------------------------------------ */

const MobileItem: React.FC<{ item: NavItem; depth: number }> = ({ item, depth }) => {
  const [open, setOpen] = useState(false)
  const t = getDictionary(useLocale())
  const isActive = useIsActive()
  const hasChildren = item.children.length > 0

  return (
    <li className={cn(depth === 0 && 'border-b border-border')}>
      <div className="flex items-center justify-between" style={{ paddingLeft: depth * 14 }}>
        {item.href ? (
          <Link
            className={cn(
              'flex min-h-12 flex-1 items-center py-2',
              depth === 0 ? 'text-base font-semibold text-heading' : 'text-[0.9375rem]',
              isActive(item) && 'text-primary',
            )}
            href={item.href}
            {...linkProps(item)}
          >
            {item.label}
          </Link>
        ) : (
          <span className="flex min-h-12 flex-1 items-center py-2 font-semibold">{item.label}</span>
        )}
        {hasChildren && (
          <button
            aria-expanded={open}
            aria-label={`${t.openSubmenu}: ${item.label}`}
            className="flex size-12 items-center justify-center rounded-sm hover:bg-muted"
            onClick={() => setOpen(!open)}
            type="button"
          >
            <ChevronDown aria-hidden className={cn('size-5 transition-transform duration-200', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul className={cn('pb-2', depth === 0 && 'border-l-2 border-primary/30 ml-1')}>
          {item.children.map((child, i) => (
            <MobileItem depth={depth + 1} item={child} key={i} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Mobile: slide-in drawer with collapsible submenus, CTA and contact links */
export const MobileNav: React.FC<{
  items: NavItem[]
  open: boolean
  onClose: () => void
  footer?: React.ReactNode
  cta?: { href: string; label: string }
}> = ({ items, open, onClose, footer, cta }) => {
  const t = getDictionary(useLocale())
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, onClose])

  return (
    <div
      className={cn('fixed inset-0 z-50 lg:hidden', !open && 'pointer-events-none')}
      id="mobile-menu"
      {...(!open ? { inert: true } : {})}
    >
      <div
        aria-hidden
        className={cn('absolute inset-0 bg-navy-950/60 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
      />
      <aside
        aria-label={t.menu}
        aria-modal="true"
        className={cn(
          'absolute right-0 top-0 flex h-full w-[22rem] max-w-[88vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out dark:bg-navy-900',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
        role="dialog"
      >
        <div className="flex h-[var(--header-h)] items-center justify-between border-b border-border px-5">
          <span className="label-mono text-muted-foreground">{t.menu}</span>
          <button
            aria-label={t.closeMenu}
            className="flex size-11 items-center justify-center rounded-sm hover:bg-muted"
            onClick={onClose}
            ref={closeRef}
            type="button"
          >
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-5">
          <ul>
            {items.map((item, i) => (
              <MobileItem depth={0} item={item} key={i} />
            ))}
          </ul>
        </nav>
        <div className="space-y-4 border-t border-border bg-muted px-5 py-5">
          {cta && (
            <Link
              className="flex h-12 w-full items-center justify-center rounded-sm bg-primary font-semibold text-white hover:bg-blue-700"
              href={cta.href}
            >
              {cta.label}
            </Link>
          )}
          {footer}
        </div>
      </aside>
    </div>
  )
}
