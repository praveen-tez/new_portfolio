// The resume document: one JSON text in the site texts (key "resume.data"), edited on the admin Resume page.
import { eq } from 'drizzle-orm'
import { emptyResume, normalizeResume } from '../../utils/resume'

export default defineEventHandler(() => {
  const row = useDb().select().from(schema.siteText).where(eq(schema.siteText.key, 'resume.data')).get()
  let parsed: unknown = {}
  try { parsed = row ? JSON.parse(row.value) : {} } catch { parsed = {} }
  return { doc: normalizeResume(parsed) }
})
