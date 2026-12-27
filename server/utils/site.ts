// Site-wide data every public page needs (port of the old context processors + SiteSettings helpers).
import { and, asc, eq, ne } from 'drizzle-orm'
import { mediaUrl } from './text'

export const LOOK_DEFAULTS = {
  font_heading: 'Space Grotesk', font_body: 'Space Grotesk', font_label: 'IBM Plex Mono', font_serif: 'Instrument Serif',
  color_accent: '#d9b84a', color_background: '#0b0c0e', color_text: '#ebe7dc', color_paper: '#e9e1cf',
} as const

export const SANS_FONTS = ['Space Grotesk', 'Inter', 'Manrope', 'Poppins', 'DM Sans', 'Outfit', 'Plus Jakarta Sans', 'Work Sans', 'Sora', 'Lexend', 'Rubik', 'Nunito Sans']
export const SERIF_FONTS = ['Instrument Serif', 'Playfair Display', 'DM Serif Display', 'Fraunces', 'Cormorant Garamond', 'Libre Baskerville', 'Lora', 'Young Serif']
export const MONO_FONTS = ['IBM Plex Mono', 'JetBrains Mono', 'Space Mono', 'DM Mono', 'Fira Code', 'Roboto Mono']
// Google Fonts weights each font really has (asking for one it lacks makes the whole request fail)
const FONT_WEIGHTS: Record<string, string> = {
  'Instrument Serif': '', 'DM Serif Display': '', 'Young Serif': '', 'Libre Baskerville': ':wght@400;700',
  'Space Mono': ':wght@400;700', 'JetBrains Mono': ':wght@400;500', 'DM Mono': ':wght@400;500', 'Fira Code': ':wght@400;500',
  'Roboto Mono': ':wght@400;500', 'IBM Plex Mono': ':wght@400;500',
}

/** Lighten a #rrggbb colour by mixing in white. */
function mix(hex: string, amount: number) {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  return '#' + [r, g, b].map((c) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0')).join('')
}

type Settings = typeof schema.siteSettings.$inferSelect

/** Only what differs from the built-in look, so an untouched site renders exactly as designed. */
export function lookCss(s: Settings): string {
  const v = s as unknown as Record<keyof typeof LOOK_DEFAULTS, string>
  const css: string[] = []
  const fonts: [keyof typeof LOOK_DEFAULTS, string, string][] = [
    ['font_heading', '--f-display', 'system-ui,sans-serif'], ['font_body', '--f-body', 'system-ui,sans-serif'],
    ['font_label', '--f-mono', 'ui-monospace,Menlo,monospace'], ['font_serif', '--f-serif', 'Georgia,serif'],
  ]
  for (const [field, variable, stack] of fonts) {
    if (v[field] !== LOOK_DEFAULTS[field]) css.push(`${variable}:'${v[field].replace(/'/g, '')}',${stack}`)
  }
  if (v.color_accent !== LOOK_DEFAULTS.color_accent) css.push(`--yellow:${v.color_accent}`)
  if (v.color_background !== LOOK_DEFAULTS.color_background) {
    const bg = v.color_background
    css.push(`--ink:${bg}`, `--gun:${mix(bg, 0.05)}`, `--steel:${mix(bg, 0.09)}`, `--steel-2:${mix(bg, 0.14)}`)
  }
  if (v.color_text !== LOOK_DEFAULTS.color_text) css.push(`--text:${v.color_text}`)
  if (v.color_paper !== LOOK_DEFAULTS.color_paper) css.push(`--paper:${v.color_paper}`, `--paper-2:${mix(v.color_paper, 0.4)}`)
  return css.length ? `:root{${css.join(';')}}` : ''
}

/** One Google Fonts address for the fonts chosen, or empty when they are the built-in ones. */
export function fontsUrl(s: Settings): string {
  const v = s as unknown as Record<string, string>
  const keys = ['font_heading', 'font_body', 'font_label', 'font_serif']
  if (keys.every((k) => v[k] === (LOOK_DEFAULTS as Record<string, string>)[k])) return ''
  const seen = new Set<string>()
  const parts: string[] = []
  for (const k of keys) {
    const n = v[k]
    if (!seen.has(n)) {
      seen.add(n)
      parts.push('family=' + n.replace(/ /g, '+') + (n in FONT_WEIGHTS ? FONT_WEIGHTS[n] : ':wght@400;500;600;700'))
    }
  }
  return 'https://fonts.googleapis.com/css2?' + parts.join('&') + '&display=swap'
}

/** Full web address for a path on this site (a ready-made address is left as it is). */
export function absoluteUrl(s: Pick<Settings, 'site_url'>, path = ''): string {
  if (/^https?:\/\//.test(path)) return path
  return s.site_url.replace(/\/+$/, '') + (path.startsWith('/') || !path ? path : '/' + path)
}

export function jsonLd(s: Settings): string {
  const data = {
    '@context': 'https://schema.org', '@type': 'Person', name: s.site_name, jobTitle: s.job_title,
    url: absoluteUrl(s), sameAs: [s.linkedin_url, s.behance_url].filter(Boolean),
  }
  return JSON.stringify(data).replace(/</g, '\\' + 'u003c')
}

/** The single SiteSettings row (created with defaults if it does not exist yet). */
export async function getSettings(): Promise<Settings> {
  const db = useDb()
  let row = db.select().from(schema.siteSettings).where(eq(schema.siteSettings.id, 1)).get()
  if (!row) {
    db.insert(schema.siteSettings).values({ id: 1 }).run()
    row = db.select().from(schema.siteSettings).where(eq(schema.siteSettings.id, 1)).get()!
  }
  return row
}

export const HOME_SECTIONS = [
  ['hero', 'Hero'], ['stats', 'Impact stats'], ['work', 'Featured projects'], ['ticker', 'Skills tape'],
  ['values', 'Core values (flip cards)'], ['clients', 'Client logos'], ['testimonials', 'Testimonials'], ['cta', 'Closing call to action'],
] as const

/** Icon of an item: uploaded/path image first, then an icon-font class. */
export const iconSrc = (o: { icon_image?: string | null; icon_image_url?: string | null }) =>
  o.icon_image ? mediaUrl(o.icon_image) : o.icon_image_url || ''

/** Everything the page frame (header, footer, mobile bar, SEO head) needs. */
export async function getLayoutData() {
  const db = useDb()
  const s = await getSettings()
  const hiddenPages = new Set(
    db.select({ slug: schema.page.slug }).from(schema.page).where(eq(schema.page.is_published, false)).all().map((p) => `/${p.slug}/`),
  )
  const visible = <T extends { url: string }>(links: T[]) => links.filter((l) => !hiddenPages.has(`/${l.url.replace(/^\/+|\/+$/g, '')}/`))

  const mobile = visible(db.select().from(schema.mobileNavigationLink).where(eq(schema.mobileNavigationLink.is_active, true)).orderBy(asc(schema.mobileNavigationLink.order)).all())

  const navRows = visible(
    db.select().from(schema.navItem).where(eq(schema.navItem.enabled, true)).orderBy(asc(schema.navItem.location), asc(schema.navItem.order)).all(),
  ).map((n) => ({ ...n, icon_src: iconSrc(n) }))
  // Pages that ask for a menu link are added after the hand-made links.
  const menuPages = db.select().from(schema.page).where(and(eq(schema.page.is_published, true), ne(schema.page.menu, ''))).orderBy(asc(schema.page.id)).all()
  const nav = [...navRows, ...menuPages.map((p) => ({ label: p.title, url: `/${p.slug}/`, location: p.menu, open_in_new_tab: false, icon_src: '', icon_class: '' }))]

  const texts: Record<string, string> = {}
  for (const t of db.select().from(schema.siteText).all()) texts[t.key] = t.value

  const hs: Record<string, any> = {}
  HOME_SECTIONS.forEach(([key], i) => { hs[key] = { key, enabled: true, order: i, heading: '', description: '', button_label: '', button_url: '' } })
  for (const sec of db.select().from(schema.siteSection).all()) hs[sec.key] = sec

  const social = db.select().from(schema.socialLink).where(eq(schema.socialLink.enabled, true)).orderBy(asc(schema.socialLink.order)).all().map((l) => ({ ...l, icon_src: iconSrc(l) }))

  const linkedin_url = social.find(l => l.name.toLowerCase() === 'linkedin')?.url || s.linkedin_url
  return {
    site: {
      ...s,
      linkedin_url,
      look_css: lookCss(s),
      fonts_url: fontsUrl(s),
      jsonld: jsonLd({ ...s, linkedin_url }),
    },
    site_url: s.site_url.replace(/\/+$/, ''),
    share_image: absoluteUrl(s, s.share_image_url),
    texts,
    hs,
    nav_header: nav.filter((n) => n.location === 'header'),
    nav_footer: nav.filter((n) => n.location === 'footer'),
    nav_legal: nav.filter((n) => n.location === 'legal'),
    social_links: social,
    mobile_nav_links: mobile,
  }
}
export type LayoutData = Awaited<ReturnType<typeof getLayoutData>>
