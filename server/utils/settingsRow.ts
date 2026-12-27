// The one Site settings row (created if it is somehow missing).
import { asc } from 'drizzle-orm'

export function settingsRow() {
  const db = useDb()
  const s = schema.siteSettings
  let row = db.select().from(s).orderBy(asc(s.id)).get()
  if (!row) { db.insert(s).values({}).run(); row = db.select().from(s).orderBy(asc(s.id)).get() }
  return row!
}
