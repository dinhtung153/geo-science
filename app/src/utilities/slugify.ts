/**
 * Slugify that keeps Vietnamese readable: "Áp kế dây rung" -> "ap-ke-day-rung".
 * Diacritics are removed (đ/Đ mapped to d) instead of dropping the whole character.
 */
export const slugifyVi = (value: unknown): string | undefined => {
  if (typeof value !== 'string' || !value.trim()) return undefined
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
