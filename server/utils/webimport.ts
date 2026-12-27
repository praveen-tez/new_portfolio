// Bring a blog post in from any web address or an uploaded file. The page is read on the server, cleaned down to a short list of
// safe tags (no scripts, no styles, no event handlers) and saved as a draft. Nothing goes live until you publish it.
import { lookup } from 'node:dns/promises'
import { eq } from 'drizzle-orm'
import { isIP } from 'node:net'
import { unescapeHtml, freeSlug } from './medium'

export interface ImportedPost { title: string; summary: string; html: string; image: string; tags: string; date: string | null; link: string; note: string }

// ---------------------------------------------------------------- web addresses

/** True for addresses that point inside a network (this machine, a home or office network, cloud metadata). */
export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase()
    if (v === '::1' || v === '::' || v.startsWith('fe80') || v.startsWith('fc') || v.startsWith('fd')) return true
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(v)
    return mapped ? isPrivateAddress(mapped[1]!) : false
  }
  const p = ip.split('.').map(Number)
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n))) return true
  const [a, b] = p as [number, number]
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
}

export function cleanAddress(input: string): URL {
  let text = (input || '').trim()
  if (!text) throw new Error('Paste the link of the post first.')
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text) && !/^https?:\/\//i.test(text)) throw new Error('Only http and https links can be imported.')
  if (!/^https?:\/\//i.test(text)) text = 'https://' + text
  let url: URL
  try { url = new URL(text) } catch { throw new Error('That does not look like a web address.') }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Only http and https links can be imported.')
  if (url.username || url.password) throw new Error('Remove the user name and password from the link.')
  url.hash = ''
  return url
}

async function assertPublic(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('That address is not on the public internet.')
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => { throw new Error('Could not find that website.') })
  if (!addrs.length || addrs.some((a) => isPrivateAddress(a.address))) throw new Error('That address is not on the public internet.')
}

export const isLinkedIn = (url: URL) => url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')
export const isMedium = (url: URL) => url.hostname === 'medium.com' || url.hostname.endsWith('.medium.com')

/** Download one page: up to 5 redirects, each one checked, 3 MB at most, HTML only. */
export async function fetchPage(address: URL): Promise<{ html: string; url: URL; status: number }> {
  let url = address
  for (let hop = 0; hop < 6; hop++) {
    await assertPublic(url)
    const res = await fetch(url, {
      redirect: 'manual', signal: AbortSignal.timeout(15000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStudio/1.0; blog importer)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en' },
    })
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = cleanAddress(new URL(res.headers.get('location')!, url).toString()); continue
    }
    const type = res.headers.get('content-type') || ''
    if (res.ok && !/html|xml/i.test(type)) throw new Error('That link is not a web page.')
    const reader = res.body?.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    while (reader) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 3 * 1024 * 1024) { await reader.cancel(); break }
      chunks.push(value)
    }
    return { html: Buffer.concat(chunks).toString('utf8'), url, status: res.status }
  }
  throw new Error('That link redirects too many times.')
}

// ---------------------------------------------------------------- cleaning

const KEEP = new Set(['p', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'b', 'i', 'blockquote', 'img', 'figure', 'figcaption', 'pre', 'code', 'br', 'hr'])
const HEADING: Record<string, string> = { h1: 'h2', h2: 'h2', h3: 'h3', h4: 'h3', h5: 'h3', h6: 'h3' }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escText = (s: string) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;')

function safeUrl(raw: string, base: string, mail = false): string {
  const value = unescapeHtml(raw).trim()
  try {
    const u = new URL(value, base || undefined)
    if (u.protocol === 'http:' || u.protocol === 'https:' || (mail && u.protocol === 'mailto:')) return u.toString()
  } catch { /* not a link */ }
  return ''
}
const attrOf = (attrs: string, name: string) => new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(attrs)

/** Keep only a short list of tags and attributes. Everything else is dropped and its text kept. */
export function cleanHtml(html: string, base = ''): string {
  let src = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
  src = src.replace(/<(script|style|iframe|object|embed|svg|form|noscript|template|nav|footer|aside|button|select|textarea|video|audio|canvas|head)\b[\s\S]*?<\/\1\s*>/gi, '')
  let out = ''
  let last = 0
  const open: string[] = []
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    out += escText(src.slice(last, m.index)); last = m.index + m[0].length
    const closing = m[1] === '/'
    let tag = m[2]!.toLowerCase()
    tag = HEADING[tag] ?? tag
    if (!KEEP.has(tag)) { if (/^(div|section|article|main|tr|table|header)$/.test(tag) && closing) out += '\n'; continue }
    if (closing) {
      const at = open.lastIndexOf(tag)
      if (at < 0) continue
      out += open.splice(at).reverse().map((t) => '</' + t + '>').join('')
      continue
    }
    if (tag === 'br' || tag === 'hr') { out += '<' + tag + '>'; continue }
    if (tag === 'img') {
      const s = attrOf(m[3]!, 'src') || attrOf(m[3]!, 'data-src')
      const src2 = s ? safeUrl(s[1] ?? s[2] ?? s[3] ?? '', base) : ''
      if (!src2) continue
      const a = attrOf(m[3]!, 'alt')
      out += '<img src="' + esc(src2) + '" alt="' + esc(unescapeHtml(a?.[1] ?? a?.[2] ?? '')) + '" loading="lazy">'
      continue
    }
    if (tag === 'a') {
      const h = attrOf(m[3]!, 'href')
      const href = h ? safeUrl(h[1] ?? h[2] ?? h[3] ?? '', base, true) : ''
      if (!href) continue
      out += '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">'; open.push('a'); continue
    }
    out += '<' + tag + '>'; open.push(tag)
  }
  out += escText(src.slice(last)) + open.reverse().map((t) => '</' + t + '>').join('')
  out = out.replace(/\s+<\/(p|h2|h3|li|strong|em|b|i|a|blockquote|figcaption)>/g, '</$1>').replace(/<(p|h2|h3|li|strong|em|b|i|a|blockquote|figcaption)>\s*<\/\1>/g, '')
  // bare text lines between blocks become paragraphs
  out = out.split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => (/^<(p|h2|h3|ul|ol|li|blockquote|figure|pre|hr)\b/.test(s) || /^<\/(ul|ol|li|figure|blockquote|pre)>/.test(s) ? s : '<p>' + s + '</p>')).join('\n')
  return out.trim()
}

const textOf = (html: string) => unescapeHtml(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

function metaTags(html: string, key: string): string[] {
  const re = new RegExp('<meta\\b[^>]*\\b(?:property|name)\\s*=\\s*["\']' + key + '["\'][^>]*>', 'gi')
  return [...html.matchAll(re)].map((t) => { const c = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(t[0]); return unescapeHtml((c?.[1] ?? c?.[2] ?? '').trim()) }).filter(Boolean)
}
const meta = (html: string, key: string) => metaTags(html, key)[0] ?? ''

/** The part of the page that holds the article: the biggest <article>, else <main>, else the body. */
function mainPart(html: string): string {
  const pick = (tag: string) => {
    const all = [...html.matchAll(new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)</' + tag + '>', 'gi'))].map((x) => x[1]!)
    return all.sort((a, b) => textOf(b).length - textOf(a).length)[0] || ''
  }
  for (const tag of ['article', 'main']) { const part = pick(tag); if (textOf(part).length > 300) return part }
  return /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html
}

function jsonLdDate(html: string): string {
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    const d = /"datePublished"\s*:\s*"([^"]+)"/.exec(m[1]!)
    if (d) return d[1]!
  }
  return ''
}
const toDay = (v: string) => { const d = new Date(v); return v && !isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : null }

/** Read a web page into a post. LinkedIn hides most pages behind a sign-in; then the preview text is used and a note says so. */
export function readArticle(html: string, address: string): ImportedPost {
  const url = new URL(address)
  const heading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]
  const title = (meta(html, 'og:title') || meta(html, 'twitter:title') || textOf(heading || '') || textOf(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] || '')).replace(/\s*[|·–-]\s*LinkedIn$/i, '').slice(0, 200)
  const image = safeUrl(meta(html, 'og:image') || meta(html, 'twitter:image'), address)
  const description = meta(html, 'og:description') || meta(html, 'description')
  let body = cleanHtml(mainPart(html), address)
  let note = ''
  const words = textOf(body).split(' ').length
  if (words < 80 || (isLinkedIn(url) && /authwall|sign in|join linkedin/i.test(textOf(html).slice(0, 4000)) && words < 200)) {
    const preview = description ? description.split(/\n+/).filter(Boolean).map((s) => '<p>' + escText(s) + '</p>').join('\n') : ''
    if (isLinkedIn(url)) {
      body = preview || body
      note = 'LinkedIn only shows a preview to visitors who are not signed in, so only the preview text came in. Paste the full text into the post, or save the article as HTML or Markdown and upload it.'
    } else if (preview && words < 40) {
      body = preview
      note = 'Only a short preview could be read from that page. Check the text before publishing.'
    }
  }
  const tags = [...new Set([...metaTags(html, 'article:tag'), ...meta(html, 'keywords').split(',').map((s) => s.trim())])].filter(Boolean).slice(0, 6).join(', ').slice(0, 200)
  const text = textOf(body)
  const full = description || text
  return {
    title, image, summary: full.length > 300 ? full.slice(0, 300).replace(/\s+\S*$/, '') + '...' : full,
    html: body, tags, note,
    date: toDay(meta(html, 'article:published_time') || jsonLdDate(html) || /<time[^>]+datetime="([^"]+)"/i.exec(html)?.[1] || ''),
    link: (/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i.exec(html)?.[1] || address),
  }
}

// ---------------------------------------------------------------- uploaded files

const FILE_TYPES = ['md', 'markdown', 'txt', 'html', 'htm']
export const allowedPostFile = (name: string) => FILE_TYPES.includes((name.split('.').pop() || '').toLowerCase())

/** A .md / .txt file keeps its text (the blog already understands ## headings, lists and **bold**); a .html file is cleaned. */
export function readPostFile(name: string, data: Buffer): ImportedPost {
  const ext = (name.split('.').pop() || '').toLowerCase()
  let text = data.toString('utf8')
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
  const fileTitle = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  if (ext === 'html' || ext === 'htm') {
    const post = readArticle(text, 'https://example.invalid/')
    return { ...post, title: post.title || fileTitle, link: '' }
  }
  let body = text.replace(/\r/g, '').trim()
  let title = ''
  const h1 = /^#\s+(.+)$/m.exec(body)
  if (h1) { title = h1[1]!.trim(); body = body.replace(h1[0], '').trim() } else title = body.split('\n').find((l) => l.trim())?.replace(/^#+\s*/, '').trim().slice(0, 120) || fileTitle
  const plain = body.replace(/[#>*_`!\[\]]|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()
  return { title: title.slice(0, 200) || fileTitle, summary: plain.slice(0, 300), html: body, image: '', tags: '', date: null, link: '', note: '' }
}

// ---------------------------------------------------------------- saving

/** Save an imported post as a draft. Returns its id and slug, or the existing post when this web address was imported before. */
export function saveDraft(p: ImportedPost, extra: { source_url?: string; linkedin_url?: string; medium_url?: string; origin?: string }) {
  const db = useDb()
  const bp = schema.blogPost
  if (extra.source_url) {
    const same = db.select({ id: bp.id, slug: bp.slug }).from(bp).where(eq(bp.source_url, extra.source_url)).get()
    if (same) return { ...same, existing: true }
  }
  const taken = new Set(db.select({ slug: bp.slug }).from(bp).all().map((r) => r.slug))
  const slug = freeSlug(p.title || 'post', taken)
  const row = db.insert(bp).values({
    title: (p.title || 'Untitled post').slice(0, 200), slug, summary: p.summary.slice(0, 300), body: p.html || '', cover_image_url: p.image.slice(0, 255), tags: p.tags,
    published_on: p.date || new Date().toISOString().slice(0, 10), is_published: false,
    origin: extra.origin || 'written', source_url: (extra.source_url || '').slice(0, 500), linkedin_url: (extra.linkedin_url || '').slice(0, 500), medium_url: (extra.medium_url || '').slice(0, 200),
  }).returning({ id: bp.id, slug: bp.slug }).get()
  return { ...row, existing: false }
}
