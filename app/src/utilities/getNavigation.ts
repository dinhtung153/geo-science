import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Payload } from 'payload'

import type { Header } from '@/payload-types'
import type { SubmenuSource } from '@/Header/config'
import type { Locale } from '@/i18n/config'
import { getDocPath, type RoutedCollection } from './routes'

/** A resolved menu entry: href is unprefixed (LocaleLink adds the locale) */
export type NavItem = {
  label: string
  href: string | null
  newTab?: boolean
  /** Rendered as a wide mega menu (set for the product-category submenu) */
  mega?: boolean
  children: NavItem[]
}

type LinkData = NonNullable<Header['navItems']>[number]['link']

export const resolveLinkHref = (link?: Partial<LinkData> | null): string | null => {
  if (!link) return null
  if (link.type === 'custom') return link.url || null
  const ref = link.reference
  if (ref && typeof ref.value === 'object' && ref.value?.slug) {
    return getDocPath(ref.relationTo as RoutedCollection, ref.value.slug)
  }
  return null
}

const toNavItem = (link: LinkData, children: NavItem[] = []): NavItem => ({
  label: link.label,
  href: resolveLinkHref(link),
  newTab: Boolean(link.newTab),
  children,
})

/** Builds a submenu from a collection. Category listings live at /<route>/category/<slug>. */
const buildSubmenu = async (
  payload: Payload,
  source: SubmenuSource,
  locale: Locale,
): Promise<NavItem[]> => {
  switch (source) {
    case 'product-categories': {
      const { docs } = await payload.find({
        collection: 'product-categories',
        locale,
        depth: 0,
        limit: 200,
        pagination: false,
        sort: '_order',
        select: { title: true, slug: true, parent: true },
      })
      const toItem = (doc: (typeof docs)[number]): NavItem => ({
        label: doc.title,
        href: `/products/category/${doc.slug}`,
        children: docs.filter((c) => c.parent === doc.id).map(toItem),
      })
      return docs.filter((doc) => !doc.parent).map(toItem)
    }
    case 'project-categories': {
      const { docs } = await payload.find({
        collection: 'project-categories',
        locale,
        depth: 0,
        limit: 100,
        pagination: false,
        sort: '_order',
        select: { title: true, slug: true },
      })
      return docs.map((doc) => ({
        label: doc.title,
        href: `/projects/category/${doc.slug}`,
        children: [],
      }))
    }
    case 'categories': {
      const { docs } = await payload.find({
        collection: 'categories',
        locale,
        depth: 0,
        limit: 100,
        pagination: false,
        sort: 'title',
        select: { title: true, slug: true, parent: true },
      })
      return docs
        .filter((doc) => !doc.parent)
        .map((doc) => ({ label: doc.title, href: `/posts/category/${doc.slug}`, children: [] }))
    }
    case 'services': {
      const { docs } = await payload.find({
        collection: 'services',
        locale,
        depth: 0,
        limit: 100,
        pagination: false,
        overrideAccess: false,
        sort: '_order',
        select: { title: true, slug: true },
      })
      return docs.map((doc) => ({ label: doc.title, href: `/services/${doc.slug}`, children: [] }))
    }
    default:
      return []
  }
}

const getHeaderNavigation = async (locale: Locale): Promise<NavItem[]> => {
  const payload = await getPayload({ config: configPromise })
  const header = await payload.findGlobal({ slug: 'header', locale, depth: 1 })

  return Promise.all(
    (header.navItems || []).map(async (item) => {
      const auto = item.submenuSource
        ? await buildSubmenu(payload, item.submenuSource as SubmenuSource, locale)
        : []
      const manual = (item.children || []).map((child) =>
        toNavItem(
          child.link,
          (child.subItems || []).map((grandchild) => toNavItem(grandchild.link)),
        ),
      )
      return {
        ...toNavItem(item.link, [...auto, ...manual]),
        mega: item.submenuSource === 'product-categories',
      }
    }),
  )
}

/**
 * Header menu with generated submenus, cached per locale. Invalidated by the header global
 * ("global_header") and by any change to content that appears in menus ("navigation").
 */
export const getCachedHeaderNavigation = (locale: Locale) =>
  unstable_cache(() => getHeaderNavigation(locale), ['header-navigation-v2', locale], {
    tags: ['global_header', 'navigation'],
  })
