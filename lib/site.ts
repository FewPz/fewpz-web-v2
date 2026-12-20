/*
 * Site-wide constants shared by the app and by scripts/generate-og.mjs.
 * Keep this file free of imports so Node can load it directly (type stripping).
 */

export const SITE_URL = 'https://peeranat.in.th'
export const SITE_NAME = 'Peeranat Matsor - FewPz'
export const SITE_DESCRIPTION = 'Portfolio of Fewpz - Full-stack Developer based in Bangkok, Thailand'
export const AUTHOR = 'Peeranat Matsor'

/** Served path of the generated Open Graph image for a page; '/' is the site-wide default card. */
export function ogImagePath(path: string): string {
  return path === '/' ? '/og/default.png' : `/og${path}.png`
}

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const
