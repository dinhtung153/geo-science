import sharp from 'sharp'

/**
 * Generated placeholder images for demo content. They are labelled as illustrations so
 * nobody mistakes them for real photos; replace them with real images in the admin.
 */

const escapeXml = (s: string) => s.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`)

/** A landscape "site photo" stand-in: dusk gradient, terrain contours, a structure silhouette */
export const sitePhoto = async (label: string, variant: number, width = 1600, height = 1000) => {
  const hues = [205, 195, 215, 185, 200, 210]
  const hue = hues[variant % hues.length]
  const contours = Array.from({ length: 9 }, (_, i) => {
    const y = height * 0.55 + i * 38
    const amp = 30 + ((variant * 7 + i * 13) % 40)
    return `<path d="M0 ${y} C ${width * 0.3} ${y - amp}, ${width * 0.6} ${y + amp}, ${width} ${y - amp / 2}"
      fill="none" stroke="hsl(${hue} 30% 70%)" stroke-opacity="${0.18 - i * 0.012}" stroke-width="2"/>`
  }).join('')
  // Bridge/structure silhouette varies by variant
  const deckY = height * 0.5
  const piers = Array.from({ length: 6 }, (_, i) => {
    const x = width * 0.12 + i * width * 0.15
    return `<rect x="${x}" y="${deckY}" width="18" height="${height * 0.3}" fill="hsl(${hue} 40% 12%)" opacity="0.85"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 45% 22%)"/>
        <stop offset="0.6" stop-color="hsl(${hue} 35% 45%)"/>
        <stop offset="1" stop-color="hsl(${hue + 10} 25% 30%)"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#sky)"/>
    ${contours}
    <rect x="0" y="${deckY - 14}" width="${width}" height="16" fill="hsl(${hue} 40% 12%)" opacity="${variant % 2 ? 0.85 : 0}"/>
    ${variant % 2 ? piers : ''}
    <text x="${width / 2}" y="${height - 32}" text-anchor="middle" font-family="Arial, sans-serif"
      font-size="${Math.round(width / 60)}" fill="white" fill-opacity="0.55">${escapeXml(label)}</text>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer()
}

/** A product shot stand-in: a sensor body with cable on white */
export const productPhoto = async (label: string, variant: number, size = 900) => {
  const bodyW = 90 + (variant % 3) * 30
  const bodyH = 360 - (variant % 4) * 40
  const cx = size / 2
  const top = (size - bodyH) / 2 - 40
  const cableColor = ['#e8a317', '#1d5c8a', '#4f8a6e', '#5a6b74'][variant % 4]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="100%" height="100%" fill="#ffffff"/>
    <defs>
      <linearGradient id="steel" x1="0" x2="1">
        <stop offset="0" stop-color="#7d8b92"/><stop offset="0.45" stop-color="#e3e8ea"/><stop offset="1" stop-color="#6b7880"/>
      </linearGradient>
    </defs>
    <path d="M${cx} ${top} C ${cx} ${top - 120}, ${cx + 260} ${top - 60}, ${cx + 300} ${top - 160}"
      fill="none" stroke="${cableColor}" stroke-width="16" stroke-linecap="round"/>
    <rect x="${cx - bodyW / 2}" y="${top}" width="${bodyW}" height="${bodyH}" rx="${bodyW / 6}" fill="url(#steel)"/>
    <rect x="${cx - bodyW / 2 - 8}" y="${top + bodyH - 40}" width="${bodyW + 16}" height="40" rx="8" fill="#5a6b74"/>
    <ellipse cx="${cx}" cy="${top + bodyH + 70}" rx="${bodyW * 1.2}" ry="14" fill="#10222e" opacity="0.08"/>
    <text x="${size - 24}" y="${size - 24}" text-anchor="end" font-family="Arial, sans-serif"
      font-size="18" fill="#5a6b74">${escapeXml(label)}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

/** A wordmark logo stand-in */
export const logoImage = async (name: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="120">
    <rect width="100%" height="100%" fill="#ffffff" fill-opacity="0"/>
    <text x="180" y="74" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900"
      font-size="40" fill="#1d5c8a" letter-spacing="2">${escapeXml(name)}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}
