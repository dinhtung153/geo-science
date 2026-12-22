'use client'
import {
  Building2,
  ChevronDown,
  Circle,
  ClipboardList,
  CornerUpRight,
  ExternalLink,
  FileText,
  FolderOpen,
  FolderTree,
  Handshake,
  HardHat,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  List,
  Newspaper,
  Package,
  PanelBottom,
  PanelTop,
  Search,
  Tags,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import './styles.css'

export type NavSection = {
  title: string
  collapsed?: boolean
  items: { href: string; icon: string; label: string; hint: string; badge?: number }[]
}

const icons: Record<string, LucideIcon> = {
  building: Building2,
  circle: Circle,
  'clipboard-list': ClipboardList,
  'corner-up-right': CornerUpRight,
  'file-text': FileText,
  'folder-open': FolderOpen,
  'folder-tree': FolderTree,
  handshake: Handshake,
  'hard-hat': HardHat,
  image: ImageIcon,
  inbox: Inbox,
  list: List,
  newspaper: Newspaper,
  package: Package,
  'panel-bottom': PanelBottom,
  'panel-top': PanelTop,
  search: Search,
  tags: Tags,
  users: Users,
  wrench: Wrench,
}

export const AdminNavClient: React.FC<{
  adminRoute: string
  sections: NavSection[]
  labels: { dashboard: string; viewSite: string }
}> = ({ adminRoute, sections, labels }) => {
  const pathname = usePathname() || ''
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const onDashboard = pathname === adminRoute || pathname === `${adminRoute}/`

  return (
    <div className="gs-nav__body">
      <div className="gs-nav__top">
        <Link aria-current={onDashboard ? 'page' : undefined} className="gs-nav__link gs-nav__link--plain" href={adminRoute}>
          <LayoutDashboard aria-hidden className="gs-nav__icon" />
          <span className="gs-nav__label">{labels.dashboard}</span>
        </Link>
        <a className="gs-nav__link gs-nav__link--plain" href="/" rel="noopener noreferrer" target="_blank">
          <ExternalLink aria-hidden className="gs-nav__icon" />
          <span className="gs-nav__label">{labels.viewSite}</span>
        </a>
      </div>

      {sections.map((section) => {
        const hasActive = section.items.some((item) => isActive(item.href))
        return (
          <details className="gs-nav__section" key={section.title} open={!section.collapsed || hasActive}>
            <summary className="gs-nav__section-title">
              <span>{section.title}</span>
              <ChevronDown aria-hidden className="gs-nav__chevron" />
            </summary>
            <ul className="gs-nav__list">
              {section.items.map((item) => {
                const Icon = icons[item.icon] || Circle
                const active = isActive(item.href)
                return (
                  <li key={item.href}>
                    <Link aria-current={active ? 'page' : undefined} className="gs-nav__link" href={item.href}>
                      <Icon aria-hidden className="gs-nav__icon" />
                      <span className="gs-nav__text">
                        <span className="gs-nav__label">{item.label}</span>
                        {item.hint && <span className="gs-nav__hint">{item.hint}</span>}
                      </span>
                      {item.badge ? <span className="gs-nav__badge">{item.badge}</span> : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </div>
  )
}
