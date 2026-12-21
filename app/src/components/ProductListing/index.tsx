import React from 'react'

import type { Locale } from '@/i18n/config'

import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { fill, getDictionary } from '@/i18n/dictionary'
import {
  ancestorsOf,
  descendantIds,
  getPayloadClient,
  getProductCategoryTree,
  type CategoryNode,
} from '@/utilities/catalog'
import { cn } from '@/utilities/ui'

const PAGE_SIZE = 12

const CategoryTree: React.FC<{ nodes: CategoryNode[]; activeTrail: number[]; depth?: number }> = ({
  nodes,
  activeTrail,
  depth = 0,
}) => (
  <ul className={cn(depth > 0 && 'ml-3 border-l border-border pl-3')}>
    {nodes.map((node) => {
      const isActive = activeTrail[activeTrail.length - 1] === node.id
      const isOpen = activeTrail.includes(node.id)
      return (
        <li key={node.id}>
          <Link
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'block py-1.5 text-sm leading-snug hover:text-primary',
              depth === 0 && 'font-semibold',
              isActive && 'text-primary',
            )}
            href={`/products/category/${node.slug}`}
          >
            {node.title}
          </Link>
          {node.children.length > 0 && (isOpen || depth === 0) && (
            <CategoryTree activeTrail={activeTrail} depth={depth + 1} nodes={node.children} />
          )}
        </li>
      )
    })}
  </ul>
)

/** Product catalog: category tree on the left, product grid on the right */
export const ProductListing: React.FC<{
  locale: Locale
  categorySlug?: string
  page: number
  notFound: () => never
}> = async ({ locale, categorySlug, page, notFound }) => {
  const t = getDictionary(locale)
  const { roots, flat } = await getProductCategoryTree(locale)

  const category = categorySlug ? flat.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !category) notFound()

  const trail = category ? ancestorsOf(category.id, flat) : []
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    locale,
    depth: 1,
    limit: PAGE_SIZE,
    page,
    overrideAccess: false,
    sort: ['-featured', 'title'],
    select: { title: true, slug: true, images: true, brand: true, price: true, sku: true },
    ...(category ? { where: { category: { in: descendantIds(category) } } } : {}),
  })

  const crumbs: Crumb[] = [
    { label: t.home, href: '/' },
    { label: t.products, href: '/products' },
    ...trail.map((c) => ({ label: c.title, href: `/products/category/${c.slug}` })),
  ]
  if (!category) crumbs.pop()
  crumbs[crumbs.length - 1] = { label: crumbs[crumbs.length - 1].label }

  return (
    <>
      <PageHeader crumbs={crumbs} title={category?.title || t.allProducts} />
      <div className="container grid gap-10 py-12 lg:grid-cols-[16rem_1fr] lg:py-16">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <h2 className="mb-3 font-display text-2xl font-semibold">{t.categories}</h2>
          <Link
            aria-current={!category ? 'page' : undefined}
            className={cn('block py-1.5 text-sm font-semibold hover:text-primary', !category && 'text-primary')}
            href="/products"
          >
            {t.allProducts}
          </Link>
          <CategoryTree activeTrail={trail.map((c) => c.id)} nodes={roots} />
        </aside>

        <div>
          <p className="figures mb-6 text-sm text-muted-foreground">
            {fill(t.productCount, { n: result.totalDocs })}
          </p>
          {result.docs.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-3">
              {result.docs.map((product) => (
                <li key={product.id}>
                  <ProductCard locale={locale} priceOnRequest={t.priceContact} product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-dashed border-border p-8 text-muted-foreground">
              <p>{t.emptyCategory}</p>
              <Link className="mt-3 inline-block font-semibold text-primary underline" href="/contact">
                {t.requestQuote}
              </Link>
            </div>
          )}
          <ListPagination
            basePath={category ? `/products/category/${category.slug}` : '/products'}
            labels={t}
            page={result.page || 1}
            totalPages={result.totalPages}
          />
        </div>
      </div>
    </>
  )
}
