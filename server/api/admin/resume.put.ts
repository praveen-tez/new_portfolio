// Save the resume document.
import { eq } from 'drizzle-orm'
import { normalizeResume } from '../../utils/resume'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const doc = normalizeResume(body.doc)
  const value = JSON.stringify(doc)
  if (value.length > 60000) throw createError({ statusCode: 422, statusMessage: 'The resume is too long to save.' })
  const db = useDb()
  const t = schema.siteText
  const row = db.select({ id: t.id }).from(t).where(eq(t.key, 'resume.data')).get()
  if (row) db.update(t).set({ value }).where(eq(t.id, row.id)).run()
  else db.insert(t).values({ key: 'resume.data', label: 'Resume document (edit it on the Resume page in the admin)', group: 'Resume', value }).run()
  return { ok: true }
})
