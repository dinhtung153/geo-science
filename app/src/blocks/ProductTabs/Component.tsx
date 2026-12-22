import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import type { ProductCategory, ProductTabsBlock as Props } from '@/payload-types'
import type { Locale } from '@/i18n/config'

import { ProductCard, productCardSelect } from '@/components/ProductCard'
import { SectionHeader } from '@/components/SectionHeader'
import { getDictionary } from '@/i18n/dictionary'
import { ProductTabsClient } from './Tabs.client'

/** Collects a category and all of its descendants */
const withDescendants = (rootId: number, all: Pick<ProductCategory, 'id' | 'parent'>[]): number[] => {
  const ids = [rootId]
  for (let i = 0; i < ids.length; i++) {
    for (const cat of all) {
      const parentId = typeof cat.parent === 'object' ? cat.parent?.id : cat.parent
      if (parentId === ids[i]) ids.push(cat.id)
    }
  }
  return ids
}

export const ProductTabsBlock: React.FC<Props & { locale?: Locale }> = async ({
  title,
  intro,
  seeAllLabel,
  categories: selected,
  featuredFirst,
  limit,
  locale = 'vi',
}) => {
  const payload = await getPayload({ config: configPromise })
  const t = getDictionary(locale)

  const { docs: allCategories } = await payload.find({
    collection: 'product-categories',
    locale,
    depth: 0,
    limit: 500,
    pagination: false,
    sort: '_order',
    select: { title: true, slug: true, parent: true, showOnHome: true },
  })

  const selectedIds = (selected || []).map((c) => (typeof c === 'object' ? c.id : c))
  const tabCategories = selectedIds.length
    ? selectedIds
        .map((id) => allCategories.find((c) => c.id === id))
        .filter((c): c is (typeof allCategories)[number] => Boolean(c))
    : allCategories.filter((c) => c.showOnHome)

  const tabs = await Promise.all(
    tabCategories.map(async (category) => {
      const { docs } = await payload.find({
        collection: 'products',
        locale,
        depth: 1,
        limit: limit || 8,
        overrideAccess: false,
        sort: featuredFirst !== false ? ['-featured', '-publishedAt'] : ['-publishedAt'],
        where: { category: { in: withDescendants(category.id, allCategories) } },
        select: productCardSelect,
      })
      return { id: category.id, title: category.title, slug: category.slug, products: docs }
    }),
  )

  const nonEmpty = tabs.filter((tab) => tab.products.length > 0)
  if (nonEmpty.length === 0) return null

  return (
    <section className="py-20 md:py-28">
      <div className="container">
        <SectionHeader
          eyebrow={locale === 'vi' ? 'Sản phẩm' : 'Products'}
          intro={intro}
          link={seeAllLabel ? { href: '/products', label: seeAllLabel } : null}
          title={title}
        />
        <ProductTabsClient
          panels={nonEmpty.map((tab) => ({
            id: String(tab.id),
            label: tab.title,
            content: (
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
                {tab.products.map((product) => (
                  <li key={product.id}>
                    <ProductCard locale={locale} priceOnRequest={t.priceContact} product={product} />
                  </li>
                ))}
              </ul>
            ),
          }))}
        />
      </div>
    </section>
  )
}
