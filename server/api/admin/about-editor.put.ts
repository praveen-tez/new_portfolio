// Save the About page's top block and its wording.
import { and, asc, eq, inArray } from 'drizzle-orm'

const GROUPS = ['About page', 'About']

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const db = useDb()
  const p = body.profile
  if (p && typeof p === 'object') {
    const set = { heading: String(p.heading ?? '').slice(0, 200), body: String(p.body ?? '').slice(0, 8000), quote: String(p.quote ?? '').slice(0, 8000) }
    const photo = String(p.photo ?? '')
    if (photo && /^[a-z0-9_-]{1,40}\/[a-f0-9]{16}\.(png|jpg|jpeg|webp|gif|svg)$/.test(photo)) (set as any).photo = photo
    if (!set.heading.trim()) throw createError({ statusCode: 422, statusMessage: 'The heading cannot be empty.' })
    const row = db.select({ id: schema.aboutProfile.id }).from(schema.aboutProfile).orderBy(asc(schema.aboutProfile.id)).get()
    if (row) db.update(schema.aboutProfile).set(set).where(eq(schema.aboutProfile.id, row.id)).run()
    else db.insert(schema.aboutProfile).values(set).run()
  }
  const values = body.values && typeof body.values === 'object' ? body.values : {}
  const t = schema.siteText
  for (const [key, v] of Object.entries(values)) {
    db.update(t).set({ value: String(v ?? '').slice(0, 5000) }).where(and(eq(t.key, key), inArray(t.group, GROUPS))).run()
  }
  return { ok: true }
})
