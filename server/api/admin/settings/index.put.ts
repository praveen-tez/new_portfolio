// Save the site settings. Colors must be #rrggbb and fonts must come from the lists.
import { asc, eq } from 'drizzle-orm'
import { SETTINGS_FIELDS, checkSettings } from '../../../utils/settingsForm'

export default defineEventHandler(async (event) => {
  const values = ((await readBody(event)) || {}).values || {}
  const errors = checkSettings(values)
  if (Object.keys(errors).length) throw createError({ statusCode: 422, statusMessage: 'Please correct the errors below.', data: { errors } })
  const set: Record<string, string> = {}
  for (const f of SETTINGS_FIELDS) if (f.name in values) set[f.name] = String(values[f.name] ?? '').trim()
  const db = useDb()
  const s = schema.siteSettings
  const row = db.select({ id: s.id }).from(s).orderBy(asc(s.id)).get()
  if (row) db.update(s).set(set).where(eq(s.id, row.id)).run()
  else db.insert(s).values(set).run()
  return { ok: true }
})
