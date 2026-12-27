// Bring posts in from Medium. Medium publishes every account as a public feed, so nothing needs a password or a key.
// Port of portfolio/medium.py. The reading/cleaning functions are pure (easy to test); importPosts() writes to the database.
import { slugify } from './text'

/** Every feed address a pasted name or link could mean, best guess first. Accepts @name, name, medium.com/@name?source=..., name.medium.com and publications. */
export function feedCandidates(input: string): string[] {
  let text = (input || '').trim().split(/[?#]/)[0]!.trim()
  if (!text) return []
  if (text.includes('/feed/')) return [text.startsWith('http') ? text : 'https://' + text.replace(/^\/+/, '')]
  text = text.replace(/^https?:\/\//i, '').replace(/^www\./i, '')
  const sub = /^([a-z0-9_-]+)\.medium\.com(\/|$)/i.exec(text)
  if (sub && sub[1]!.toLowerCase() !== 'www') return ['https://' + sub[1] + '.medium.com/feed', 'https://medium.com/feed/@' + sub[1]]
  if (text.startsWith('medium.com/')) text = text.slice('medium.com/'.length)
  const name = text.replace(/^\/+|\/+$/g, '').split('/')[0] || ''
  if (!name) return []
  if (name.startsWith('@')) return ['https://medium.com/feed/' + name]
  // no @: could be a person or a publication, try both
  return ['https://medium.com/feed/@' + name, 'https://medium.com/feed/' + name]
}
export function feedAddress(input: string): string { return feedCandidates(input)[0] || '' }

/** Make Medium's markup fit the blog layout: no repeated cover picture, and a bold line standing alone becomes a heading. */
export function tidy(html: string, cover = ''): string {
  if (cover) {
    const esc = cover.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const first = new RegExp('<figure>\\s*<img[^>]+src="' + esc + '"[^>]*/?>\\s*</figure>').exec(html)
    if (first && first.index < 600) html = html.slice(0, first.index) + html.slice(first.index + first[0].length)
  }
  html = html.replace(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g, '<h2>$1</h2>')
  html = html.replace(/<p>\s*<strong>([^<]{3,90}?)\s*:?\s*<\/strong>\s*<\/p>/g, '<h2>$1</h2>')
  return html.trim()
}

export function niceTag(tag: string): string {
  let words = tag.replace(/-/g, ' ').trim().split(/\s+/).filter(Boolean)
  words = words.map((w) => (['ux', 'ui', 'seo', 'ai'].includes(w.toLowerCase()) ? w.toUpperCase() : w))
  const joined = words.join(' ')
  return words.length ? joined.slice(0, 1).toUpperCase() + joined.slice(1) : ''
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
export const unescapeHtml = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m }
    return ENTITIES[e.toLowerCase()] ?? m
  })

/** Text inside <tag>...</tag> of an RSS item, with CDATA removed. */
function tagText(xml: string, tag: string): string {
  const m = new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>').exec(xml)
  if (!m) return ''
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(m[1]!)
  return cdata ? cdata[1]! : unescapeHtml(m[1]!)
}

export interface FeedPost { title: string; link: string; html: string; image: string; summary: string; tags: string; date: string | null }

/** Turn Medium's feed text into a list of plain objects. */
export function readFeed(xml: string): FeedPost[] {
  if (!/<(rss|feed)[\s>]/.test(xml)) throw new Error('Not a feed')
  const posts: FeedPost[] = []
  for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) || []) {
    let html = tagText(item, 'content:encoded') || tagText(item, 'description')
    html = html.replace(/<(script|style|iframe)\b[\s\S]*?<\/\1>/gi, '')
    html = html.replace(/<img[^>]+medium\.com\/_\/stat[^>]*>/g, '') // Medium's tracking pixel
    const image = /<img[^>]+src="([^"]+)"/.exec(html)?.[1] || ''
    const text = unescapeHtml(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    const when = new Date(tagText(item, 'pubDate'))
    const tags = [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => {
      const c = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(m[1]!)
      return niceTag(c ? c[1]! : unescapeHtml(m[1]!))
    }).filter(Boolean)
    posts.push({
      title: tagText(item, 'title').trim(),
      link: tagText(item, 'link').trim().split('?')[0]!,
      html: tidy(html, image), image,
      summary: text.length > 200 ? text.slice(0, 200).replace(/\s+\S*$/, '') + '...' : text.slice(0, 200),
      tags: tags.join(', ').slice(0, 200),
      date: isNaN(when.getTime()) ? null : when.toISOString().slice(0, 10),
    })
  }
  return posts
}

/** A free slug: the title's slug, or title-2, title-3 ... when taken. */
export function freeSlug(title: string, taken: Set<string>): string {
  const base = slugify(title).slice(0, 180) || 'post'
  let slug = base
  let n = 2
  while (taken.has(slug)) slug = `${base}-${n++}`
  return slug
}

/** Save new posts as drafts. A post already saved (same Medium link) is left alone. Returns [added, skipped]. */
export function importPosts(posts: FeedPost[]): [number, number] {
  const db = useDb()
  const bp = schema.blogPost
  const existing = db.select({ slug: bp.slug, medium_url: bp.medium_url }).from(bp).all()
  const slugs = new Set(existing.map((r) => r.slug))
  const links = new Set(existing.map((r) => r.medium_url))
  let added = 0
  let skipped = 0
  for (const p of posts) {
    if (!p.title || links.has(p.link)) { skipped++; continue }
    const slug = freeSlug(p.title, slugs)
    slugs.add(slug); links.add(p.link)
    db.insert(bp).values({
      title: p.title.slice(0, 200), slug, summary: p.summary.slice(0, 300), body: p.html, cover_image_url: p.image.slice(0, 255),
      tags: p.tags, medium_url: p.link, origin: 'medium', is_published: false, published_on: p.date || new Date().toISOString().slice(0, 10),
    }).run()
    added++
  }
  return [added, skipped]
}

/** Download the feed text. Only medium.com addresses are fetched. */
export async function fetchFeed(address: string): Promise<string> {
  const host = new URL(address).hostname
  if (host !== 'medium.com' && !host.endsWith('.medium.com')) throw new Error('Only Medium feeds can be imported.')
  const res = await fetch(address, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', Accept: 'application/rss+xml, application/xml, text/xml, */*' }, signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error('Feed not available')
  return await res.text()
}
