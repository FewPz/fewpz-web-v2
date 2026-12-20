// Generates the Open Graph images (1200×630 PNG) into public/og/:
//   public/og/default.png            the site-wide card
//   public/og/blogs/<slug>.png       one per blog post, with its title (topic), tags and date
//
// Runs before `vite dev` / `vite build` (see package.json). Post data comes from lib/blog-posts.ts,
// loaded directly by Node's TypeScript type stripping, so new posts get a card automatically.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import { blogPosts, shareLocale } from '../lib/blog-posts.ts'
import { AUTHOR, OG_IMAGE_SIZE, SITE_DESCRIPTION, SITE_URL, ogImagePath } from '../lib/site.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const { width: WIDTH, height: HEIGHT } = OG_IMAGE_SIZE

const COLORS = { blue: '#4285F4', red: '#EA4335', yellow: '#FBBC05', green: '#34A853' }
const NAVY = '#0B2A8C'
const MUTED = '#5F6368'
const BORDER = '#DADCE0'
const DOMAIN = new URL(SITE_URL).host

/* ── Fonts: Bai Jamjuree (the site font), Latin + Thai subsets ─── */

const fontFile = (subset, weight) =>
  readFileSync(`${ROOT}node_modules/@fontsource/bai-jamjuree/files/bai-jamjuree-${subset}-${weight}-normal.woff`)

// satori only falls back between fonts with different names, so the Thai subset gets its own name.
const FONTS = [400, 600, 700].flatMap((weight) => [
  { name: 'Bai Jamjuree', data: fontFile('latin', weight), weight, style: 'normal' },
  { name: 'Bai Jamjuree Thai', data: fontFile('thai', weight), weight, style: 'normal' },
])

/* ── Tiny element helper (satori takes React-element-shaped objects) ─── */

function h(type, style, ...children) {
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false)
  return { type, props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids } }
}

/** Pick a post's text in the given language (plain strings are the same in both). */
function pick(value, lang) {
  return typeof value === 'string' ? value : value[lang]
}

/* ── Pieces ─────────────────────────────────────────────── */

function logo() {
  const dot = (color) => h('div', { width: 14, height: 14, borderRadius: 7, backgroundColor: color })
  return h(
    'div',
    { alignItems: 'center', gap: 14 },
    h(
      'div',
      { flexDirection: 'column', gap: 5 },
      h('div', { gap: 5 }, dot(COLORS.blue), dot(COLORS.red)),
      h('div', { gap: 5 }, dot(COLORS.yellow), dot(COLORS.green)),
    ),
    h('div', { fontSize: 32, fontWeight: 700, color: NAVY }, 'Few.Pz'),
  )
}

function dashes() {
  return h(
    'div',
    { gap: 10 },
    ...Object.values(COLORS).map((c) => h('div', { width: 56, height: 8, borderRadius: 4, backgroundColor: c })),
  )
}

function tag(label, i) {
  const color = Object.values(COLORS)[i % 4]
  return h(
    'div',
    {
      alignItems: 'center',
      gap: 10,
      padding: '8px 18px',
      border: `2px solid ${BORDER}`,
      borderRadius: 999,
      fontSize: 22,
      fontWeight: 600,
      color: '#3C4043',
    },
    h('div', { width: 10, height: 10, borderRadius: 5, backgroundColor: color }),
    label,
  )
}

/** A few Memphis-style shapes in the top-right corner, like the site's edges. */
function decor() {
  const shape = (style) => h('div', { position: 'absolute', ...style })
  return [
    shape({ top: 56, right: 72, width: 46, height: 46, borderRadius: 23, border: `7px solid ${COLORS.blue}` }),
    shape({ top: 130, right: 150, width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.red }),
    shape({ top: 150, right: 60, width: 30, height: 30, borderRadius: 6, backgroundColor: COLORS.yellow, transform: 'rotate(18deg)' }),
    shape({ top: 60, right: 190, width: 24, height: 24, borderRadius: 4, border: `5px solid ${COLORS.green}`, transform: 'rotate(-14deg)' }),
  ]
}

function colorStripe() {
  return h(
    'div',
    { position: 'absolute', left: 0, right: 0, bottom: 0, height: 14 },
    ...Object.values(COLORS).map((c) => h('div', { flex: 1, backgroundColor: c })),
  )
}

/** Shrink long titles so they stay within about three lines. */
function titleSize(title) {
  const n = [...title].length
  if (n > 90) return 50
  if (n > 60) return 58
  return 68
}

function card({ eyebrow, title, subtitle, tags = [], footerLeft }) {
  return h(
    'div',
    {
      position: 'relative',
      width: WIDTH,
      height: HEIGHT,
      boxSizing: 'border-box',
      flexDirection: 'column',
      padding: '64px 80px 76px',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Bai Jamjuree, Bai Jamjuree Thai',
    },
    ...decor(),
    logo(),
    h(
      'div',
      { flex: 1, flexDirection: 'column', justifyContent: 'center', gap: 26, maxWidth: 960 },
      eyebrow && h('div', { fontSize: 26, fontWeight: 600, color: COLORS.blue, letterSpacing: 2 }, eyebrow.toUpperCase()),
      h('div', { fontSize: titleSize(title), fontWeight: 700, color: NAVY, lineHeight: 1.2 }, title),
      dashes(),
      subtitle && h('div', { fontSize: 30, color: MUTED, lineHeight: 1.4 }, subtitle),
      tags.length > 0 && h('div', { gap: 12, flexWrap: 'wrap' }, ...tags.slice(0, 4).map(tag)),
    ),
    h(
      'div',
      { justifyContent: 'space-between', alignItems: 'center', fontSize: 24, color: MUTED },
      h('div', {}, footerLeft),
      h('div', { fontWeight: 600, color: NAVY }, DOMAIN),
    ),
    colorStripe(),
  )
}

/* ── Render ─────────────────────────────────────────────── */

async function render(node, path) {
  const svg = await satori(node, { width: WIDTH, height: HEIGHT, fonts: FONTS })
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng()
  const file = `${ROOT}public${ogImagePath(path)}`
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, png)
  return file
}

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

const jobs = [
  render(
    card({
      title: AUTHOR,
      subtitle: SITE_DESCRIPTION.replace(/^Portfolio of Fewpz - /, ''),
      footerLeft: 'FewPz · Portfolio',
    }),
    '/',
  ),
  ...blogPosts.map((post) => {
    const lang = shareLocale(post)
    const footer = [AUTHOR, post.date && formatDate(post.date), post.readMinutes && `${post.readMinutes} min read`]
      .filter(Boolean)
      .join('  ·  ')
    return render(card({ eyebrow: 'Blog', title: pick(post.title, lang), tags: post.tags, footerLeft: footer }), post.to)
  }),
]

const files = await Promise.all(jobs)
console.log(`[og] generated ${files.length} images in public/og`)
