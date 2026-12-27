// /blog/feed/ RSS feed (port of blog_feed.xml)
import { desc, eq } from 'drizzle-orm'
import { escapeHtml as e } from '../../utils/text'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default defineEventHandler(async (event) => {
  const s = await getSettings()
  const base = s.site_url.replace(/\/+$/, '')
  const posts = useDb().select().from(schema.blogPost).where(eq(schema.blogPost.is_published, true))
    .orderBy(desc(schema.blogPost.published_on), desc(schema.blogPost.id)).limit(20).all()
  const rfc = (iso: string) => {
    const d = new Date(iso.slice(0, 10) + 'T00:00:00Z')
    return `${DAYS[d.getUTCDay()]}, ${String(d.getUTCDate()).padStart(2, '0')} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()} 00:00:00 +0000`
  }
  const items = posts.map((p) => `<item><title>${e(p.title)}</title><link>${e(base)}/blog/${e(p.slug)}/</link><guid>${e(base)}/blog/${e(p.slug)}/</guid><pubDate>${rfc(p.published_on)}</pubDate><description>${e(p.summary)}</description></item>\n`).join('')
  setResponseHeader(event, 'content-type', 'application/rss+xml')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>${e(s.seo_title)} blog</title>\n<link>${e(base)}/blog/</link>\n<description>${e(s.seo_title)}</description>\n${items}</channel></rss>`
})
