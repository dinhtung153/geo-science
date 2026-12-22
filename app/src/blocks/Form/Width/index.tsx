import * as React from 'react'

export const Width: React.FC<{
  children: React.ReactNode
  className?: string
  width?: number | string
}> = ({ children, className }) => {
  // The field's width is applied by the form grid (see Form/Component.tsx)
  return <div className={className}>{children}</div>
}
