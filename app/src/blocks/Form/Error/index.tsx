'use client'

import * as React from 'react'
import { useFormContext } from 'react-hook-form'

import { useLocale } from '@/i18n/useLocale'

export const Error = ({ name }: { name: string }) => {
  const {
    formState: { errors },
  } = useFormContext()
  const fallback = useLocale() === 'vi' ? 'Vui lòng điền thông tin này' : 'Please fill in this field'
  return (
    <div className="mt-2 text-sm text-destructive" role="alert">
      {(errors[name]?.message as string) || fallback}
    </div>
  )
}
