// The Home page screen: the sections of the homepage, shown ones in order, hidden ones below (admin_site.home_view).
import { asc, sql } from 'drizzle-orm'
import { HOME_ROWS, SECTION_KEYS } from '../../../utils/hubs'

export default defineEventHandler(() => {
  const db = useDb()
  const s = schema.siteSection
  // Make sure every section has a row
  SECTION_KEYS.forEach(([key], i) => {
    if (!db.select({ id: s.id }).from(s).where(sql`${s.key} = ${key}`).get()) db.insert(s).values({ key, order: i + 1 }).run()
  })
  const rows = new Map(db.select().from(s).orderBy(asc(s.order)).all().map((r) => [r.key, r]))
  const out = HOME_ROWS.map((h) => {
    const sec = rows.get(h.key)!
    const count = h.table ? Number(db.select({ n: sql<number>`count(*)` }).from((schema as any)[h.table]).get()?.n || 0) : null
    return {
      id: sec.id, key: h.key, name: h.name, what: h.what, on: sec.enabled, unit: h.unit, count, order: sec.order,
      edits: h.edits, resource: h.resource,
    }
  }).sort((a, b) => a.order - b.order)
  return {
    title: 'Home page',
    intro: 'These are the sections of your homepage, top to bottom. Edit the words, add or remove what is inside, or switch a section off to hide it from the website.',
    sections: out.filter((x) => x.on), hidden: out.filter((x) => !x.on),
  }
})
