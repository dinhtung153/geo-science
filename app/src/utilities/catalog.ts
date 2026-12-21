import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Locale } from '@/i18n/config'

export type CategoryNode = {
  id: number
  title: string
  slug: string
  parent: number | null
  children: CategoryNode[]
}

/** All product categories as a tree (cached per locale, invalidated with menus) */
export const getProductCategoryTree = (locale: Locale) =>
  unstable_cache(
    async () => {
      const payload = await getPayload({ config: configPromise })
      const { docs } = await payload.find({
        collection: 'product-categories',
        locale,
        depth: 0,
        limit: 500,
        pagination: false,
        sort: '_order',
        select: { title: true, slug: true, parent: true },
      })
      const nodes: CategoryNode[] = docs.map((d) => ({
        id: d.id,
        title: d.title,
        slug: d.slug,
        parent: (typeof d.parent === 'object' ? d.parent?.id : d.parent) ?? null,
        children: [],
      }))
      const byId = new Map(nodes.map((n) => [n.id, n]))
      const roots: CategoryNode[] = []
      for (const node of nodes) {
        const parent = node.parent ? byId.get(node.parent) : undefined
        if (parent) parent.children.push(node)
        else roots.push(node)
      }
      return { roots, flat: nodes }
    },
    ['product-category-tree', locale],
    { tags: ['navigation'] },
  )()

/** A category's id plus all of its descendants' ids */
export const descendantIds = (node: CategoryNode): number[] => [
  node.id,
  ...node.children.flatMap(descendantIds),
]

/** Path from the root down to the given category */
export const ancestorsOf = (id: number, flat: CategoryNode[]): CategoryNode[] => {
  const byId = new Map(flat.map((n) => [n.id, n]))
  const trail: CategoryNode[] = []
  let current = byId.get(id)
  while (current) {
    trail.unshift(current)
    current = current.parent ? byId.get(current.parent) : undefined
  }
  return trail
}

/** Reads a positive page number from ?page= */
export const parsePage = (value?: string | string[]): number => {
  const n = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(n) && n > 0 ? n : 1
}

export const getPayloadClient = cache(() => getPayload({ config: configPromise }))
