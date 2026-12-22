import type { Metadata } from 'next'
import { ArrowDown, ArrowRight, Download, Phone } from 'lucide-react'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'

import type { Media as MediaType, Partner, Product } from '@/payload-types'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import Link from '@/components/LocaleLink'
import { Breadcrumbs, type Crumb } from '@/components/PageHeader'
import { formatPrice, ProductCard, productCardSelect } from '@/components/ProductCard'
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
      select: productCardSelect,
    })
    related = sameCategory.docs as Product[]
  }

  const documents = (product.documents || []).filter((d) => typeof d.file === 'object')
  const category = trail[trail.length - 1]
  const specs = product.specifications || []

  return (
    <article>
      {draft && <LivePreviewListener />}

      <div className="border-b border-border bg-paper">
        <div className="container py-4">
          <Breadcrumbs items={crumbs} tone="light" />
        </div>
      </div>

      <div className="container grid gap-10 py-10 lg:grid-cols-12 lg:gap-14 lg:py-14">
        <div className="lg:col-span-6">
          <ProductGallery images={images} title={product.title} viewImageLabel={t.viewImage} />
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <Link className="label-mono rounded-sm bg-blue-50 px-2 py-1 text-[0.6875rem] text-blue-700 hover:underline" href={`/products/category/${category.slug}`}>
                {category.title}
              </Link>
            )}
            {brand && <span className="label-mono rounded-sm border border-border px-2 py-1 text-[0.6875rem] text-heading">{brand.name}</span>}
          </div>
          <h1 className="mt-4 text-[1.75rem] font-extrabold leading-tight md:text-4xl" style={{ textWrap: 'balance' }}>
            {product.title}
          </h1>

          {(brand || product.sku) && (
            <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-4 text-sm">
              {brand && (
                <div>
                  <dt className="text-muted-foreground">{t.brand}</dt>
                  <dd className="mt-1 font-semibold text-heading">
                    {brand.name}
                    {brand.country ? ` · ${brand.country}` : ''}
                  </dd>
                </div>
              )}
              {product.sku && (
                <div>
                  <dt className="text-muted-foreground">{t.model}</dt>
                  <dd className="figures mt-1 font-mono font-medium text-heading">{product.sku}</dd>
                </div>
              )}
            </dl>
          )}

          {product.excerpt && <p className="mt-6 text-[1.0625rem] leading-relaxed">{product.excerpt}</p>}

          {product.features && product.features.length > 0 && (
            <div className="mt-6">
              <h2 className="font-bold">{t.keyFeatures}</h2>
              <ul className="mt-3 space-y-2">
                {product.features.map((f) => (
                  <li className="flex gap-3" key={f.id}>
                    <span aria-hidden className="mt-2.5 h-0.5 w-3 shrink-0 bg-cyan" />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {specs.length > 0 && (
            <div className="mt-6">
              <h2 className="label-mono text-muted-foreground">{t.specifications}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border">
                {specs.slice(0, 4).map((spec) => (
                  <div className="bg-card p-3" key={spec.id}>
                    <dt className="text-xs text-muted-foreground">{spec.label}</dt>
                    <dd className="figures mt-1 text-sm font-semibold text-heading">{spec.value}</dd>
                  </div>
                ))}
              </dl>
              {specs.length > 4 && (
                <a className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primary hover:underline" href="#specifications">
                  {t.viewAll} ({specs.length}) <ArrowDown aria-hidden className="size-4" />
                </a>
              )}
            </div>
          )}

          <div className="mt-8 rounded-sm border border-border bg-paper p-5 md:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-muted-foreground">{t.price}</p>
              <p className="figures text-xl font-extrabold text-heading">
                {product.price ? formatPrice(product.price, locale) : t.priceContact}
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                className="inline-flex h-12 items-center justify-center rounded-sm bg-primary px-6 font-semibold text-white transition-colors hover:bg-blue-700"
                href={`/contact?product=${encodeURIComponent(product.title)}`}
              >
                {t.requestQuote}
              </Link>
              {hotline && (
                <a
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-input bg-card px-5 font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                  href={telHref(hotline)}
                >
                  <Phone aria-hidden className="size-4" />
                  <span className="figures">{hotline}</span>
                </a>
              )}
            </div>
            {documents.length > 0 && (
              <ul className="mt-4 space-y-1 border-t border-border pt-4">
                {documents.map((doc) => {
                  const file = doc.file as MediaType
                  return (
                    <li key={doc.id}>
                      <a className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline" download href={file.url || '#'}>
                        <Download aria-hidden className="size-4" /> {t.download} {doc.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {(product.overview || specs.length > 0) && (
        <div className="border-t border-border bg-paper">
          <div className="container grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
            {product.overview && (
              <section className={specs.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <h2 className="text-2xl font-extrabold md:text-3xl">{t.overview}</h2>
                <RichText className="mt-5 max-w-none" data={product.overview} enableGutter={false} />
              </section>
            )}
            {specs.length > 0 && (
              <section className={product.overview ? 'lg:col-span-5' : 'lg:col-span-8'} id="specifications">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                  <h2 className="text-2xl font-extrabold md:text-3xl">{t.specifications}</h2>
                  <table className="mt-5 w-full overflow-hidden rounded-sm border border-border bg-card text-sm">
                    <caption className="sr-only">
                      {t.specifications}: {product.title}
                    </caption>
                    <tbody>
                      {specs.map((spec, i) => (
                        <tr className={i % 2 ? 'bg-paper/60' : ''} key={spec.id}>
                          <th className="w-2/5 border-b border-border px-4 py-3 text-left align-top font-medium text-muted-foreground" scope="row">
                            {spec.label}
                          </th>
                          <td className="figures border-b border-border px-4 py-3 font-semibold text-heading">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section className="container py-12 lg:py-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold md:text-3xl">{t.relatedProducts}</h2>
            {category && (
              <Link className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary" href={`/products/category/${category.slug}`}>
                {t.viewAll} <ArrowRight aria-hidden className="size-4" />
              </Link>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {related.slice(0, 4).map((p) => (
              <li key={p.id}>
                <ProductCard locale={locale} product={p} />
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
