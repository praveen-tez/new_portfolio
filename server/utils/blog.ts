// Blog helpers (port of the blog views and BlogPost model properties).
import { desc, eq } from 'drizzle-orm'
import { slugify } from './text'

type PostRow = typeof schema.blogPost.$inferSelect
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Python-style round() (halves go to the even number) to match the old reading-time. */
const pyRound = (x: number) => { const f = Math.floor(x); const d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : f % 2 === 0 ? f : f + 1 }

export function postView(p: PostRow) {
  const [y, m, d] = p.published_on.slice(0, 10).split('-').map(Number)
  const month = MONTHS[(m || 1) - 1] || ''
  return {
    ...p,
    tag_list: p.tags.split(',').map((t) => t.trim()).filter(Boolean),
    minutes: Math.max(1, pyRound((p.body || '').split(/\s+/).filter(Boolean).length / 210)),
    url: `/blog/${p.slug}/`,
    date_short: `${d} ${month.slice(0, 3)} ${y}`,
    date_long: `${d} ${month} ${y}`,
  }
}
export type PostView = ReturnType<typeof postView>

/** Published posts, newest first (the admin also sees drafts). */
export function visiblePosts(staff: boolean) {
  const rows = useDb().select().from(schema.blogPost).orderBy(desc(schema.blogPost.published_on), desc(schema.blogPost.id)).all()
  return rows.filter((p) => staff || p.is_published).map(postView)
}

/** The table of contents of a post: ## headings and <h2> headings, outside code fences. */
export function tocOf(bodyText: string) {
  const body = bodyText.replace(/```[\s\S]*?```/g, '')
  const toc: [string, string][] = [...body.matchAll(/^## (.+)$/gm)].map((m) => [slugify(m[1]), m[1]])
  for (const m of body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)) {
    const h = m[1].replace(/<[^>]+>/g, '').trim()
    if (h) toc.push([slugify(h), h])
  }
  return toc
}
