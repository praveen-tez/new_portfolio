// The bell in the top bar: the newest messages from the contact form and how many are unread.
import { desc, eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const m = schema.contactMessage
  const db = useDb()
  const unread = db.select({ n: sql<number>`count(*)` }).from(m).where(eq(m.is_read, false)).get()?.n || 0
  const rows = db.select().from(m).orderBy(desc(m.id)).limit(8).all()
  return {
    unread,
    items: rows.map((r) => ({
      id: r.id, name: r.name, email: r.email, created_at: r.created_at, is_read: !!r.is_read,
      snippet: r.message.replace(/\s+/g, ' ').trim().slice(0, 110),
    })),
  }
})
