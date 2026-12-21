/** "0964 759 003" -> "tel:0964759003" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

/** Zalo chat link for a phone number */
export const zaloHref = (phone: string) => `https://zalo.me/${phone.replace(/\D/g, '')}`

/** Replaces {year} with the current year */
export const formatCopyright = (text?: string | null) =>
  text ? text.replace(/\{year\}/g, String(new Date().getFullYear())) : ''
