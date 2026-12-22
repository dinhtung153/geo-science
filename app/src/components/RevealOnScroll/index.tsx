'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Subtle entrance for elements marked data-reveal. Content is visible without JavaScript and
 * with reduced motion; the hidden start state only applies once this script adds .reveal-ready.
 */
export const RevealOnScroll: React.FC = () => {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = document.documentElement
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')
    // Anything already on screen shows immediately, so the first paint never flashes empty
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight) el.classList.add('is-visible')
      else observer.observe(el)
    })
    root.classList.add('reveal-ready')
    return () => observer.disconnect()
  }, [pathname])

  return null
}
