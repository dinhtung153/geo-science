import type { CollectionSlug } from 'payload'

/**
 * Public route prefix of every collection that has detail pages on the website.
 * The same segment is used in both locales: /vi/products/x and /en/products/x.
 */
export const collectionRoutes = {
  pages: '',
  posts: '/posts',
  products: '/products',
  services: '/services',
  projects: '/projects',
} as const satisfies Partial<Record<CollectionSlug, string>>

export type RoutedCollection = keyof typeof collectionRoutes

/** Path of a document without locale prefix, e.g. ("products", "abc") -> "/products/abc" */
export const getDocPath = (collection: RoutedCollection, slug: string): string =>
  collection === 'pages' && slug === 'home' ? '/' : `${collectionRoutes[collection]}/${slug}`
