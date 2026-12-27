// Data for the contact page (the page switched off in admin is hidden, like the previous site).
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const pg = useDb().select().from(schema.page).where(eq(schema.page.slug, 'contact')).get()
  const q = getQuery(event)
  const hidden = !!pg && !pg.is_published && !(await isStaff(event) && 'preview' in q)
  if (hidden) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return { ok: true }
})
