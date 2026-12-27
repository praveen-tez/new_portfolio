// Everything the dashboard shows (admin_site.index in the previous admin).
import { desc, eq, sql } from 'drizzle-orm'
import { getTraffic, cleanDays } from '../../../utils/analyticsData'
import { withCaseHelpers } from '../../../utils/caseStudy'

export default defineEventHandler(async (event) => {
  const db = useDb()
  const c = schema.caseStudy
  const count = (where?: any) => db.select({ n: sql<number>`count(*)` }).from(c).where(where).get()?.n || 0
  const t = getTraffic(cleanDays(getQuery(event).days)) // 7, 30 or 90; 30 when missing
  const hour = new Date().getUTCHours() // the previous site used the UTC clock (TIME_ZONE = 'UTC')
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const unread = db.select({ n: sql<number>`count(*)` }).from(schema.contactMessage).where(eq(schema.contactMessage.is_read, false)).get()?.n || 0
  const published = count(eq(c.is_published, true))
  const week = t.series.slice(-7).reduce((a, b) => a + b, 0)
  const session = await getUserSession(event)
  return {
    username: (session.user as any)?.username || '',
    greeting,
    summary: [`${week} visits this week`, `${unread} unread message${unread !== 1 ? 's' : ''}`, `${published} projects live`],
    t,
    stats: [
      { label: 'All projects', value: count(), query: '' },
      { label: 'Published', value: published, query: 'is_published=1' },
      { label: 'Hidden', value: count(eq(c.is_published, false)), query: 'is_published=0' },
      { label: 'Unread messages', value: unread, query: 'is_read=0' },
    ],
    recent_projects: withCaseHelpers(db.select().from(c).orderBy(desc(c.id)).limit(6).all())
      .map((p) => ({ id: p.id, title: p.title, category: p.category, is_published: p.is_published, card_link: p.card_link, thumb: p.card_image_src || p.works_image_src || p.cover_src })),
    // Read-only extras for the "Needs attention" list
    hidden_projects: db.select({ id: c.id, title: c.title }).from(c).where(eq(c.is_published, false)).orderBy(desc(c.id)).limit(5).all(),
    hidden_pages: db.select({ id: schema.page.id, title: schema.page.title }).from(schema.page).where(eq(schema.page.is_published, false)).limit(5).all(),
    unread,
    recent_messages: db.select().from(schema.contactMessage).orderBy(desc(schema.contactMessage.created_at)).limit(5).all(),
  }
})
