'use client'
import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

/** Shows "1. <label>" for menu rows at any depth */
export const RowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<{ link?: { label?: string | null } }>()
  const index = data.rowNumber !== undefined ? `${data.rowNumber + 1}. ` : ''
  const label = data?.data?.link?.label

  return <div>{label ? `${index}${label}` : `${index}(chưa có nhãn)`}</div>
}
