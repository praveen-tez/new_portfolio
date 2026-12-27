// Show or hide one homepage section.
import { eq } from 'drizzle-orm'
import { SECTION_KEYS } from '../../../../utils/hubs'

export default defineEventHandler((event) => {
  const key = getRouterParam(event, 'key') || ''
  const s = schema.siteSection
  const db = useDb()
  const sec = db.select().from(s).where(eq(s.key, key)).get()
  if (!sec) throw createError({ statusCode: 404, statusMessage: 'Section not found' })
  db.update(s).set({ enabled: !sec.enabled }).where(eq(s.id, sec.id)).run()
  const name = SECTION_KEYS.find(([k]) => k === key)?.[1] || key
  return { on: !sec.enabled, message: `${name} is now ${!sec.enabled ? 'shown on' : 'hidden from'} the homepage.` }
})
