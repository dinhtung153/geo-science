'use client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React, { useState, useEffect } from 'react'
import { useDebounce } from '@/utilities/useDebounce'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/i18n/useLocale'

export const Search: React.FC<{ placeholder?: string; defaultValue?: string }> = ({
  placeholder = 'Search',
  defaultValue = '',
}) => {
  const [value, setValue] = useState(defaultValue)
  const router = useRouter()
  const locale = useLocale()

  const debouncedValue = useDebounce(value)

  useEffect(() => {
    router.push(
      `/${locale}/search${debouncedValue ? `?q=${encodeURIComponent(debouncedValue)}` : ''}`,
    )
  }, [debouncedValue, locale, router])

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <Label htmlFor="search" className="sr-only">
          Search
        </Label>
        <Input
          id="search"
          defaultValue={defaultValue}
          onChange={(event) => {
            setValue(event.target.value)
          }}
          placeholder={placeholder}
        />
        <button type="submit" className="sr-only">
          submit
        </button>
      </form>
    </div>
  )
}
