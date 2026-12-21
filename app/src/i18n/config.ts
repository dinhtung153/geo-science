export const locales = ['vi', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'vi'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

/** Paths that are never prefixed with a locale */
const UNLOCALIZED_PREFIXES = ['/admin', '/api', '/media', '/next', '/_next']

/**
 * Prefixes an internal path with the locale: "/posts/a" -> "/vi/posts/a".
 * External URLs, anchors, already-localized paths and system paths are returned unchanged.
 */
export const localizePath = (path: string, locale: Locale): string => {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  if (UNLOCALIZED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`))) return path
  const firstSegment = path.split(/[/?#]/)[1]
  if (isLocale(firstSegment)) return path
  return `/${locale}${path === '/' ? '' : path}`
}

/** Replaces the locale segment of a localized path: "/vi/posts/a" -> "/en/posts/a" */
export const switchLocaleInPath = (pathname: string, locale: Locale): string => {
  const segments = pathname.split('/')
  if (isLocale(segments[1])) {
    segments[1] = locale
    return segments.join('/') || `/${locale}`
  }
  return localizePath(pathname, locale)
}

/** All localized variants of a path: "/posts/a" -> ["/vi/posts/a", "/en/posts/a"] */
export const allLocalizedPaths = (path: string): string[] =>
  locales.map((locale) => localizePath(path, locale))
