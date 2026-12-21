import type { Metadata } from 'next'
import { Download, Phone } from 'lucide-react'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Media as MediaType, Partner, Product } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { PageHeader, type Crumb } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { ProductGallery } from '@/components/ProductGallery'
import RichText from '@/components/RichText'
import { defaultLocale, isLocale, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionary'
import { ancestorsOf, getPayloadClient, getProductCategoryTree } from '@/utilities/catalog'
import { telHref } from '@/utilities/contactLinks'
import { generateMeta } from '@/utilities/generateMeta'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = { params: Promise<{ locale: string; slug: string }> }

const queryProduct = cache(async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    locale,
    draft,
    depth: 2,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] || null
})

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    select: { slug: true },
  })
  return docs.map(({ slug }) => ({ slug }))
}

export default async function ProductPage({ params }: Args) {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const t = getDictionary(locale)
  const { isEnabled: draft } = await draftMode()

  const product = await queryProduct(decodeURIComponent(slug), locale)
  if (!product) notFound()

  const [settings, { flat }] = await Promise.all([
    getCachedGlobal('site-settings', 1, locale)(),
    getProductCategoryTree(locale),
  ])
  const categoryId = typeof product.category === 'object' ? product.category.id : product.category
  const trail = ancestorsOf(categoryId, flat)
  const crumbs: Crumb[] = [
    { label: t.home, href: '/' },
    { label: t.products, href: '/products' },
    ...trail.map((c) => ({ label: c.title, href: `/products/category/${c.slug}` })),
    { label: product.title },
  ]

  const images = (product.images || []).filter((img): img is MediaType => typeof img === 'object')
  const brand = typeof product.brand === 'object' ? (product.brand as Partner | null) : null
  const hotline = settings.hotlines?.[0]?.number

  // Related: chosen by the editor, otherwise others from the same category
  let related = (product.relatedProducts || []).filter((p): p is Product => typeof p === 'object')
  if (related.length === 0) {
    const payload = await getPayloadClient()
    const sameCategory = await payload.find({
      collection: 'products',
      locale,
      depth: 1,
      limit: 4,
      overrideAccess: false,
      where: { and: [{ category: { equals: categoryId } }, { id: { not_equals: product.id } }] },
      select: { title: true, slug: true, images: true, brand: true, price: true, sku: true },
    })
    related = sameCategory.docs as Product[]
  }

  const documents = (product.documents || []).filter((d) => typeof d.file === 'object')

  return (
    <article>
      {draft && <LivePreviewListener />}
      <PageHeader crumbs={crumbs} title={product.title} />

      <div className="container grid gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <ProductGallery images={images} title={product.title} viewImageLabel={t.viewImage} />

        <div>
          <dl className="grid grid-cols-2 gap-4 border-b border-border pb-6 text-sm">
            {brand && (
              <div>
                <dt className="text-muted-foreground">{t.brand}</dt>
                <dd className="mt-1 font-semibold">{brand.name}</dd>
              </div>
            )}
            {product.sku && (
              <div>
                <dt className="text-muted-foreground">{t.model}</dt>
                <dd className="figures mt-1 font-semibold">{product.sku}</dd>
              </div>
            )}
          </dl>

          {product.excerpt && <p className="mt-6 text-lg leading-relaxed">{product.excerpt}</p>}

          {product.features && product.features.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold">{t.keyFeatures}</h2>
              <ul className="mt-3 space-y-2">
                {product.features.map((f) => (
                  <li className="flex gap-3" key={f.id}>
                    <span aria-hidden className="mt-2.5 h-0.5 w-3 shrink-0 bg-signal" />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{t.price}</p>
            <p className="figures mt-1 font-display text-3xl font-semibold text-primary">
              {product.price
                ? new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
                    style: 'currency',
                    currency: 'VND',
                    maximumFractionDigits: 0,
                  }).format(product.price)
                : t.priceContact}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                className="inline-flex h-12 items-center rounded-sm bg-signal px-6 font-semibold text-ink hover:bg-signal/90"
                href={`/contact?product=${encodeURIComponent(product.title)}`}
              >
                {t.requestQuote}
              </Link>
              {hotline && (
                <a
                  className="inline-flex h-12 items-center gap-2 rounded-sm border border-border px-5 font-semibold hover:border-primary"
                  href={telHref(hotline)}
                >
                  <Phone className="size-4" />
                  <span className="figures">{hotline}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-card">
        <div className="container grid gap-12 py-12 lg:grid-cols-[3fr_2fr] lg:py-16">
          <div>
            {product.overview && (
              <section>
                <h2 className="font-display text-3xl font-semibold">{t.overview}</h2>
                <RichText className="mt-4 max-w-none" data={product.overview} enableGutter={false} />
              </section>
            )}
            {documents.length > 0 && (
              <section className="mt-12">
                <h2 className="font-display text-3xl font-semibold">{t.documents}</h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {documents.map((doc) => {
                    const file = doc.file as MediaType
                    return (
                      <li key={doc.id}>
                        <a
                          className="flex items-center justify-between gap-4 py-3 hover:text-primary"
                          download
                          href={file.url || '#'}
                        >
                          <span>{doc.label}</span>
                          <span className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Download className="size-4" /> {t.download}
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
          </div>

          {product.specifications && product.specifications.length > 0 && (
            <section>
              <h2 className="font-display text-3xl font-semibold">{t.specifications}</h2>
              <table className="mt-4 w-full border-collapse text-sm">
                <tbody>
                  {product.specifications.map((spec) => (
                    <tr className="border-b border-border" key={spec.id}>
                      <th className="w-2/5 py-3 pr-4 text-left align-top font-medium text-muted-foreground" scope="row">
                        {spec.label}
                      </th>
                      <td className="figures py-3 font-medium">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="container py-12 lg:py-16">
          <h2 className="mb-6 font-display text-3xl font-semibold">{t.relatedProducts}</h2>
          <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {related.slice(0, 4).map((p) => (
              <li key={p.id}>
                <ProductCard locale={locale} priceOnRequest={t.priceContact} product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: l, slug } = await params
  const locale = isLocale(l) ? l : defaultLocale
  const product = await queryProduct(decodeURIComponent(slug), locale)
  return generateMeta({ doc: product as never, locale })
}
