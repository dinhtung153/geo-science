'use client'
import { useParams } from 'next/navigation'

import { defaultLocale, isLocale, type Locale } from './config'

export const useLocale = (): Locale => {
  const params = useParams()
  const locale = params?.locale
  return isLocale(locale) ? locale : defaultLocale
}
