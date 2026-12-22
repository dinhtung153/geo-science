# Geo Science design system

The single reference for how the site looks. The tokens live in
`src/app/(frontend)/[locale]/globals.css`, and this file explains them. Decisions came from the UI UX Pro Max
database: product type *B2B service*, pattern *Trust & Authority + Conversion*, and style
*Minimalism & Swiss* combined with *Accessible & Ethical*.

## Principles

- **Real content only.** Never invent figures, testimonials, client logos, specifications or projects.
  When the source has no value, leave the field empty.
- **Engineering, not SaaS.** Use a technical grid, mono labels, ruled tables and corner registration marks.
  Do not use purple gradients, glassmorphism or emoji icons.
- **Navy and blue carry the brand. Cyan is only a highlight.**

## Colour

| Token | Value | Use |
|---|---|---|
| `navy-950` | `#071A2B` | Footer, utility bar |
| `navy-900` | `#0B2236` | Dark sections (hero, services, CTA) |
| `ink` | `#102A43` | Headings (`--heading`) |
| `blue` (`primary`) | `#1769AA` | Primary buttons, links, active states. White text 5.7:1 |
| `blue-700` | `#115289` | Hover on primary |
| `cyan` | `#28B7C5` | Highlight on dark surfaces only (navy text on cyan 6:1). **Never as text on white.** |
| `cyan-text` | `#0B7480` | Cyan-family text on white (4.9:1) |
| `paper` | `#F4F7FA` | Alternate section background |
| `slate` (`foreground`) | `#334155` | Body text |
| `steel` (`muted-foreground`) | `#52627A` | Secondary text (5.9:1 on white) |
| `grid` (`border`) | `#DCE3EA` | Borders and rules |

## Type

- **Plus Jakarta Sans** (400–800) for headings and body. **IBM Plex Mono** (400–500) for labels, figures, model
  numbers and dates. Both include the Vietnamese subset.
- **Headings:** weight 800, tracking −0.022em, line-height 1.12, `text-wrap: balance`.
  - Section titles: 30px on mobile, 40px from `md` up.
  - Hero: `clamp(36px, 4.6vw, 64px)`.
- **Body:** 16px, line-height 1.6. Intros are 17px.
- **`label-mono`:** 12px uppercase with 0.08em tracking. Used for eyebrows, card categories and data labels.

## Spacing and layout

- **Container:** 1280px from `xl`, 1392px from `2xl` (1440px viewports). Gutters are 20px, then 32px, then 40px.
- **Section rhythm:** `py-20` on mobile, `py-28` on desktop. Inner pages use `py-12`/`py-16`.
- **Breakpoints:**
  - mobile < 768
  - tablet 768–1023
  - laptop 1024–1439
  - desktop ≥ 1440 (`2xl` = 90rem)
- **Radius:** 2px (`rounded-sm`) everywhere, up to 6px at most. **Shadows:** none at rest. Hover adds one soft
  navy shadow (`0 18px 40px -24px`).

## Components

- **Buttons:** 44px tall by default, 48px for `lg`.
  - Variants: `default` (blue), `highlight` (cyan on dark), `outline`, `outlineLight` (on dark).
- **Cards:** 1px border, image on top. On hover the border turns `primary/40`, the image scales to 1.04 and the
  arrow nudges.
  - Product cards: image on white with `object-contain`, plus "Xem chi tiết" and "Yêu cầu báo giá".
- **Eyebrow:** cyan rule plus a mono label above every section title (`SectionHeader`).
- **Dark sections:** add the `on-dark` class so headings turn white and focus rings turn cyan. Add `bg-tech-grid`
  for the 48px grid.
- **Forms:**
  - Labels are always visible, required fields show a red `*`, and errors appear under the field
    (`aria-invalid`, `aria-describedby`).
  - The submit button shows a spinner while sending. Success and error panels are announced.

## Motion

- 150–300ms colour and transform transitions.
- Sections fade up 14px on first view (`data-reveal`). Content stays visible without JavaScript and with
  `prefers-reduced-motion`, which turns off every animation.

## Accessibility checklist

- [ ] Text contrast ≥ 4.5:1, with cyan used only as a fill or on navy
- [ ] Visible 3px focus ring (blue, or cyan on dark)
- [ ] Skip link to `#main`
- [ ] Touch targets ≥ 44px
- [ ] Menus close on Escape and return focus. The mobile drawer is `inert` when closed
- [ ] Images have alt text, and logos keep their proportions (`object-contain`)
- [ ] No horizontal scroll at 320px
