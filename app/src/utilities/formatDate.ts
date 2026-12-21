import type { Locale } from '@/i18n/config'

/** dd/mm/yyyy in both languages (the format Vietnamese readers expect) */
export const formatDate = (iso: string | null | undefined, locale: Locale) =>
  iso
    ? new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(iso))
    : null
