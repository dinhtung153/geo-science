'use client'

import * as React from 'react'
import { useFormContext } from 'react-hook-form'

import { useLocale } from '@/i18n/useLocale'

export const Error = ({ name }: { name: string }) => {
  const {
    formState: { errors },
  } = useFormContext()
  const vi = useLocale() === 'vi'
  const type = errors[name]?.type
  const fallback =
    type === 'pattern'
      ? vi
        ? /phone/i.test(name)
          ? 'Số điện thoại chưa đúng định dạng'
          : 'Địa chỉ email chưa đúng định dạng'
        : /phone/i.test(name)
          ? 'Enter a valid phone number'
          : 'Enter a valid email address'
      : vi
        ? 'Vui lòng điền thông tin này'
        : 'Please fill in this field'
  return (
    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-destructive" id={`${name}-error`}>
      <span aria-hidden>!</span>
      {(errors[name]?.message as string) || fallback}
    </p>
  )
}
