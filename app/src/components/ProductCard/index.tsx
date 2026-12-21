import React from 'react'

import type { Partner, Product } from '@/payload-types'

import Link from '@/components/LocaleLink'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

export type ProductCardData = Pick<Product, 'id' | 'title' | 'slug' | 'images' | 'brand' | 'price' | 'sku'>

const formatPrice = (price: number, locale: string) =>
  new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price)

/** Product tile: image on white, brand, name and price ("price on request" when empty) */
export const ProductCard: React.FC<{
  product: ProductCardData
  locale: string
  priceOnRequest: string
  className?: string
}> = ({ product, locale, priceOnRequest, className }) => {
  const image = product.images?.[0]
  const brand = typeof product.brand === 'object' ? (product.brand as Partner | null)?.name : null

  return (
    <Link
      className={cn(
        'group flex h-full flex-col border border-border bg-card transition-colors hover:border-primary',
        className,
      )}
      href={`/products/${product.slug}`}
    >
      <div className="relative aspect-square border-b border-border bg-white p-6">
        {image && typeof image === 'object' && (
          <Media
            fill
            imgClassName="object-contain p-6"
            resource={image}
            size="(min-width: 1024px) 25vw, 50vw"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {brand && <p className="text-xs font-medium text-muted-foreground">{brand}</p>}
        <h3 className="mt-1 line-clamp-2 font-semibold leading-snug group-hover:text-primary">
          {product.title}
        </h3>
        <p className="figures mt-auto pt-3 text-sm font-semibold text-primary">
          {product.price ? formatPrice(product.price, locale) : priceOnRequest}
        </p>
      </div>
    </Link>
  )
}
