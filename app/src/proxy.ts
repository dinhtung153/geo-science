import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale } from '@/i18n/config'

/** Redirects every frontend path without a locale prefix to the default locale: /posts -> /vi/posts */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (isLocale(pathname.split('/')[1])) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Skip Payload admin/API, Next internals, preview routes, media and any file with an extension
  matcher: ['/((?!admin|api|next|_next|media|.*\\..*).*)'],
}
