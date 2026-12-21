'use client'
import { useTranslation } from '@payloadcms/ui'

/** Tells editors where the figures come from */
export const AdminNote = () => {
  const { i18n } = useTranslation()
  return (
    <p style={{ color: 'var(--theme-elevation-500)', margin: '0 0 1rem' }}>
      {i18n.language === 'vi'
        ? 'Các con số lấy từ "Thông tin công ty" > tab "Số liệu nổi bật".'
        : 'The figures come from Site settings > "Key figures".'}
    </p>
  )
}
