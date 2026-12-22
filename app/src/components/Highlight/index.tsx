import React from 'react'

/** Lowercase and strip Vietnamese diacritics, so "tuyen" matches "TUYỂN". */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()

/**
 * Wraps every word of `query` found in `text` in <mark>, ignoring case and diacritics.
 * The text is shown as written; only the matching is done on the folded form.
 */
export const Highlight: React.FC<{ query?: string; text: string }> = ({ query, text }) => {
  const terms = Array.from(new Set(fold(query || '').split(/[\s-]+/).filter(Boolean)))
  if (!terms.length || !text) return <>{text}</>

  // Fold the text character by character, remembering where each folded character came from.
  let folded = ''
  const origin: number[] = []
  for (let i = 0; i < text.length; i++) {
    for (const c of fold(text[i])) {
      folded += c
      origin.push(i)
    }
  }

  // Collect the matched ranges, in folded positions, and merge any that overlap.
  const ranges: [number, number][] = []
  for (const term of terms) {
    for (let at = folded.indexOf(term); at !== -1; at = folded.indexOf(term, at + term.length)) {
      ranges.push([at, at + term.length])
    }
  }
  if (!ranges.length) return <>{text}</>
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([...r])
  }

  // Map back to the original text. A range ends just before the next folded character's source,
  // so combining marks that fold to nothing stay inside the highlight.
  const parts: React.ReactNode[] = []
  let cursor = 0
  merged.forEach(([s, e], i) => {
    const start = origin[s]
    const end = e < origin.length ? origin[e] : text.length
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark className="rounded-[2px] bg-cyan/25 px-px text-inherit" key={i}>
        {text.slice(start, end)}
      </mark>,
    )
    cursor = end
  })
  if (cursor < text.length) parts.push(text.slice(cursor))

  return <>{parts}</>
}
