import { ArrowRight, ChevronDown, PackageSearch } from 'lucide-react'
import type { Where } from 'payload'
import React from 'react'

import type { Locale } from '@/i18n/config'

import { ListingFilters } from '@/components/ListingFilters'
import { ListPagination } from '@/components/ListPagination'
import Link from '@/components/LocaleLink'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { ProductCard, productCardSelect } from '@/components/ProductCard'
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
  <ul className={cn(depth > 0 && 'mb-2 ml-3 border-l border-border pl-3')}>
    {nodes.map((node) => {
      const isActive = activeTrail[activeTrail.length - 1] === node.id
      const isOpen = activeTrail.includes(node.id)
      return (
        <li key={node.id}>
          <Link
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex min-h-10 items-center rounded-sm px-2 py-1.5 text-sm leading-snug transition-colors hover:bg-muted hover:text-primary',
              depth === 0 ? 'font-semibold text-heading' : 'text-foreground',
              isActive && 'bg-blue-50 text-primary',
            )}
            href={`/products/category/${node.slug}`}
          >
            {node.title}
          </Link>
          {node.children.length > 0 && isOpen && (
            <CategoryTree activeTrail={activeTrail} depth={depth + 1} nodes={node.children} />
          )}
        </li>
      )
    })}
  </ul>
)

/** Product catalog: category tree on the left, search, brand filter and product grid on the right */
export const ProductListing: React.FC<{
  locale: Locale
  categorySlug?: string
  page: number
  q?: string
  brand?: string
  notFound: () => never
}> = async ({ locale, categorySlug, page, q, brand, notFound }) => {
  const t = getDictionary(locale)
  const { roots, flat } = await getProductCategoryTree(locale)

  const category = categorySlug ? flat.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !category) notFound()

  const trail = category ? ancestorsOf(category.id, flat) : []
  const payload = await getPayloadClient()
  const query = q?.trim().slice(0, 100) || ''
  const brandId = brand && /^\d+$/.test(brand) ? Number(brand) : undefined

  const scope: Where[] = category ? [{ category: { in: descendantIds(category) } }] : []
  const filters: Where[] = [
    ...scope,
    ...(query ? [{ title: { like: query } }] : []),
    ...(brandId ? [{ brand: { equals: brandId } }] : []),
  ]

  const [result, brandsInScope] = await Promise.all([
    payload.find({
      collection: 'products',
      locale,
      depth: 1,
      limit: PAGE_SIZE,
      page,
      overrideAccess: false,
      sort: ['-featured', 'title'],
      select: productCardSelect,
      ...(filters.length ? { where: { and: filters } } : {}),
    }),
    // Brands offered as filters: only those with products in this category
    payload.find({
      collection: 'products',
      locale,
      depth: 1,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
      select: { brand: true },
      ...(scope.length ? { where: { and: scope } } : {}),
    }),
  ])

  const brandOptions = [
    ...new Map(
      brandsInScope.docs
        .map((d) => d.brand)
        .filter((b): b is Exclude<typeof b, number | null | undefined> => typeof b === 'object' && b !== null)
        .map((b) => [b.id, { value: String(b.id), label: b.name }]),
    ).values(),
  ].sort((a, b) => a.label.localeCompare(b.label))

  const crumbs: Crumb[] = [
    { label: t.home, href: '/' },
    { label: t.products, href: '/products' },
    ...trail.map((c) => ({ label: c.title, href: `/products/category/${c.slug}` })),
  ]
  if (!category) crumbs.pop()
  crumbs[crumbs.length - 1] = { label: crumbs[crumbs.length - 1].label }

  const subcategories = category?.children.length ? category.children : !category ? roots : []
  const basePath = category ? `/products/category/${category.slug}` : '/products'
  const filtered = Boolean(query || brandId)

  return (
    <>
      <PageHeader crumbs={crumbs} eyebrow={category ? t.products : null} title={category?.title || t.allProducts} />

      <div className="container grid gap-10 py-10 lg:grid-cols-[17rem_1fr] lg:gap-12 lg:py-14">
        {/* Category navigation: a collapsible panel on small screens, a sticky sidebar on large */}
        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:max-h-[calc(100vh-var(--header-h)-3rem)] lg:self-start lg:overflow-y-auto">
          <details className="group rounded-sm border border-border bg-card lg:border-0 lg:bg-transparent" open>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold text-heading lg:pointer-events-none lg:px-2 [&::-webkit-details-marker]:hidden">
              <span className="label-mono text-muted-foreground">{t.browseCategories}</span>
              <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180 lg:hidden" />
            </summary>
            <div className="px-2 pb-3 lg:px-0">
              <Link
                aria-current={!category ? 'page' : undefined}
                className={cn(
                  'flex min-h-10 items-center rounded-sm px-2 text-sm font-semibold text-heading hover:bg-muted hover:text-primary',
                  !category && 'bg-blue-50 text-primary',
                )}
                href="/products"
              >
                {t.allProducts}
              </Link>
              <CategoryTree activeTrail={trail.map((c) => c.id)} nodes={roots} />
            </div>
          </details>

          <div className="mt-6 hidden rounded-sm bg-navy-900 p-5 text-white lg:block">
            <p className="font-bold text-white">{t.needAdvice}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{t.needAdviceText}</p>
            <Link
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-cyan hover:text-white"
              href="/contact"
            >
              {t.needAdviceCta} <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </aside>

        <div className="min-w-0">
          {/* Sub-category shortcuts */}
          {subcategories.length > 0 && !filtered && (
            <ul className="mb-8 flex flex-wrap gap-2">
              {subcategories.map((sub) => (
                <li key={sub.id}>
                  <Link
                    className="inline-flex min-h-10 items-center rounded-sm border border-border bg-card px-3.5 text-sm font-medium text-heading transition-colors hover:border-primary hover:text-primary"
                    href={`/products/category/${sub.slug}`}
                  >
                    {sub.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <ListingFilters
            className="rounded-sm border border-border bg-paper p-4 md:p-5"
            clearLabel={t.clearFilters}
            placeholder={t.searchProductsPlaceholder}
            query={query}
            searchLabel={t.searchProducts}
            selects={
              brandOptions.length > 1
                ? [{ name: 'brand', label: t.filterBrand, value: brandId ? String(brandId) : '', allLabel: t.allBrands, options: brandOptions }]
                : []
            }
            submitLabel={t.apply}
          />

          <p aria-live="polite" className="figures mb-5 mt-6 text-sm text-muted-foreground">
            {fill(t.productCount, { n: result.totalDocs })}
          </p>

          {result.docs.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 xl:gap-5">
              {result.docs.map((product) => (
                <li key={product.id}>
                  <ProductCard locale={locale} product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-sm border border-dashed border-input bg-paper p-8">
              <PackageSearch aria-hidden className="size-8 text-muted-foreground" />
              <p className="max-w-lg text-heading">{filtered ? t.noMatch : t.emptyCategory}</p>
              <div className="flex flex-wrap gap-3">
                {filtered && (
                  <Link className="inline-flex min-h-11 items-center rounded-sm border border-input px-4 font-semibold hover:border-primary" href={basePath}>
                    {t.clearFilters}
                  </Link>
                )}
                <Link className="inline-flex min-h-11 items-center rounded-sm bg-primary px-4 font-semibold text-white hover:bg-blue-700" href="/contact">
                  {t.requestQuote}
                </Link>
              </div>
            </div>
          )}

          <ListPagination
            basePath={basePath}
            labels={t}
            page={result.page || 1}
            query={{ q: query || undefined, brand: brandId ? String(brandId) : undefined }}
            totalPages={result.totalPages}
          />
        </div>
      </div>
    </>
  )
}
