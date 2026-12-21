'use client'
import Link from '@/components/LocaleLink'
import React from 'react'

import { Button } from '@/components/ui/button'
import { getDictionary } from '@/i18n/dictionary'
import { useLocale } from '@/i18n/useLocale'

export default function NotFound() {
  const t = getDictionary(useLocale())

  return (
    <div className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>404</h1>
        <p className="mb-4">{t.notFound}</p>
      </div>
      <Button asChild variant="default">
        <Link href="/">{t.goHome}</Link>
      </Button>
    </div>
  )
}
