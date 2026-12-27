// The inbox: search + filters (read/unread, date) like the old admin, 25 per page, newest first.
import { and, desc, eq, sql } from 'drizzle-orm'

const DEFAULT_PER_PAGE = 25
const day = (d: Date) => d.toISOString().slice(0, 10)

export default defineEventHandler((event) => {
  const q = getQuery(event)
  const m = schema.contactMessage
  const where: any[] = []
  if (q.is_read === '1' || q.is_read === '0') where.push(eq(m.is_read, q.is_read === '1'))
  const now = new Date()
  const since: Record<string, string> = {
    today: day(now),
    '7days': day(new Date(now.getTime() - 6 * 864e5)),
    month: day(now).slice(0, 8) + '01',
    year: day(now).slice(0, 5) + '01-01',
  }
  const range = String(q.range || '')
  if (since[range]) where.push(sql`substr(${m.created_at}, 1, 10) >= ${since[range]}`)
  const text = typeof q.q === 'string' ? q.q.trim() : ''
  if (text) {
    const like = `%${text.replace(/[\\%_]/g, '\\$&')}%`
    where.push(sql`(${m.name} like ${like} escape '\\' or ${m.email} like ${like} escape '\\' or ${m.phone} like ${like} escape '\\' or ${m.message} like ${like} escape '\\')`)
  }
  const cond = where.length ? and(...where) : undefined
  const db = useDb()
  const total = db.select({ n: sql<number>`count(*)` }).from(m).where(cond).get()?.n || 0
  const page = Math.max(1, Number(q.page) || 1)
  const PER_PAGE = [10, 25, 50, 100].includes(Number(q.per_page)) ? Number(q.per_page) : DEFAULT_PER_PAGE
  const rows = db.select().from(m).where(cond).orderBy(desc(m.created_at), desc(m.id)).limit(PER_PAGE).offset((page - 1) * PER_PAGE).all()
  const unread = db.select({ n: sql<number>`count(*)` }).from(m).where(eq(m.is_read, false)).get()?.n || 0
  return { total, page, per_page: PER_PAGE, unread, rows }
})
