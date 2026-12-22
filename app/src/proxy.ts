import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale } from '@/i18n/config'
import { legacyRedirects } from '@/utilities/legacyRedirects'

/**
 * - Old site addresses (/<slug>.htm) get a permanent redirect to the matching new page, so
 *   search rankings and shared links carry over.
 * - Every frontend path without a locale prefix goes to the default locale: /posts -> /vi/posts
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.endsWith('.htm')) {
    const slug = decodeURIComponent(pathname.slice(1, -4))
    const target = legacyRedirects[slug]
    const url = request.nextUrl.clone()
    url.search = ''
    url.pathname = target ? `/${defaultLocale}${target}` : `/${defaultLocale}`
    return NextResponse.redirect(url, target ? 308 : 307)
  }

  if (isLocale(pathname.split('/')[1])) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Skip Payload admin/API, Next internals, preview routes, media and any file with an extension,
  // except the old site's .htm pages
  matcher: ['/((?!admin|api|next|_next|media|.*\\..*).*)', '/:slug([^/]+\\.htm)'],
}
