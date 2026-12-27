// /sitemap.xml (port of sitemap_view)
import { and, asc, desc, eq } from 'drizzle-orm'
import { escapeHtml } from '../utils/text'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const s = await getSettings()
  const siteUrl = s.site_url.replace(/\/+$/, '')
  const cases = withCaseHelpers(db.select().from(schema.caseStudy).where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.access, 'public')))
    .orderBy(asc(schema.caseStudy.order), asc(schema.caseStudy.id)).all())
  const hidden = new Set(db.select({ slug: schema.page.slug }).from(schema.page).where(eq(schema.page.is_published, false)).all().map((p) => p.slug))
  const fixed = ['', 'works/', 'about/', 'products/', 'investigation/', 'resume/', 'contact/', 'blog/'].filter((f) => !hidden.has(f.replace(/\/+$/, '')))
  const builtIn = new Set(['about', 'works', 'contact', 'skills', 'coming-soon', 'thank-you'])
  const pages = db.select({ slug: schema.page.slug }).from(schema.page).where(eq(schema.page.is_published, true)).orderBy(asc(schema.page.slug)).all()
    .filter((p) => !builtIn.has(p.slug)).map((p) => `${p.slug}/`)
  const posts = db.select().from(schema.blogPost).where(eq(schema.blogPost.is_published, true)).orderBy(desc(schema.blogPost.published_on), desc(schema.blogPost.id)).all().map((b) => `blog/${b.slug}/`)
  const paths = [...fixed, ...posts, ...pages, ...cases.filter((c) => c.has_page).map((c) => c.card_link.replace(/^\/+/, ''))]
  setResponseHeader(event, 'content-type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${escapeHtml(siteUrl + '/' + p)}</loc></url>\n`).join('')}</urlset>`
})
