import { ArrowRight } from 'lucide-react'
import React from 'react'

import type { Partner, Product, ProductCategory } from '@/payload-types'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { getDictionary } from '@/i18n/dictionary'
import { isLocale } from '@/i18n/config'
import { cn } from '@/utilities/ui'

export type ProductCardData = Pick<Product, 'id' | 'title' | 'slug' | 'images' | 'brand' | 'price' | 'sku'> &
  Partial<Pick<Product, 'category' | 'excerpt'>>

/** Fields to select when listing products for cards */
export const productCardSelect = {
  title: true,
  slug: true,
  images: true,
  brand: true,
  price: true,
  sku: true,
  category: true,
  excerpt: true,
} as const

export const formatPrice = (price: number, locale: string) =>
  new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price)

/**
 * Product tile: image on white, category and brand labels, name, short description, then
 * "View details" and "Request a quote". The whole card is clickable through the title link;
 * the quote button sits above it.
 */
export const ProductCard: React.FC<{
  product: ProductCardData
  locale: string
  /** kept for callers that pass it; the label now comes from the dictionary */
  priceOnRequest?: string
  className?: string
  showExcerpt?: boolean
}> = ({ product, locale, className, showExcerpt = true }) => {
  const t = getDictionary(isLocale(locale) ? locale : 'vi')
  const image = product.images?.[0]
  const brand = typeof product.brand === 'object' ? (product.brand as Partner | null)?.name : null
  const category = typeof product.category === 'object' ? (product.category as ProductCategory | null)?.title : null
  const href = `/products/${product.slug}`

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-sm border border-border bg-card transition-[border-color,box-shadow] duration-200 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgb(16_42_67/0.35)]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-sm border-b border-border bg-white">
        {image && typeof image === 'object' && (
          <Media
            fill
            imgClassName="object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            resource={image}
            size="(min-width: 1280px) 22vw, (min-width: 768px) 33vw, 50vw"
          />
        )}
        {brand && (
          <span className="label-mono absolute left-3 top-3 rounded-sm bg-paper px-2 py-1 text-[0.6875rem] text-ink">
            {brand}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        {category && <p className="label-mono text-[0.6875rem] text-cyan-text">{category}</p>}
        <h3 className="mt-2 line-clamp-3 text-[0.9375rem] font-bold leading-snug text-heading md:text-base">
          <Link className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary" href={href}>
            {product.title}
          </Link>
        </h3>
        {showExcerpt && product.excerpt && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground max-sm:hidden">{product.excerpt}</p>
        )}
        {product.price ? (
          <p className="figures mt-3 text-sm font-semibold text-heading">{formatPrice(product.price, locale)}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-4">
          <span aria-hidden className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            {t.viewDetails}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
          <Link
            className="relative z-10 inline-flex min-h-9 items-center rounded-sm border border-input px-3 text-[0.8125rem] font-semibold text-heading transition-colors hover:border-primary hover:bg-primary hover:text-white"
            href={`/contact?product=${encodeURIComponent(product.title)}`}
          >
            {t.requestQuote}
          </Link>
        </div>
      </div>
    </article>
  )
}
