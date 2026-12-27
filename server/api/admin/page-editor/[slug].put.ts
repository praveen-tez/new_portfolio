// Save the wording of one page. Only the texts that belong to that page can be changed here.
import { asc, eq } from 'drizzle-orm'
import { PAGE_EDITORS } from '../../../utils/pageEditors'

export default defineEventHandler(async (event) => {
  const page = PAGE_EDITORS[String(getRouterParam(event, 'slug'))]
  if (!page) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  const allowed = new Set(page.sections.flatMap((s) => s.keys))
  const body = (await readBody(event)) || {}
  const values = body.values || {}
  // check the settings first, so a mistake saves nothing
  const sv = body.settings
  const set: Record<string, string> = {}
  if (page.settings && sv && typeof sv === 'object') {
    for (const f of page.settings) {
      if (!(f.name in sv)) continue
      const v = String(sv[f.name] ?? '').trim().slice(0, 500)
      if (f.kind === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw createError({ statusCode: 422, statusMessage: 'Please enter a valid email address in "' + f.label + '".' })
      set[f.name] = v
    }
  }
  const db = useDb()
  const t = schema.siteText
  for (const [key, v] of Object.entries(values)) {
    if (!allowed.has(key)) continue
    db.update(t).set({ value: String(v ?? '').slice(0, 5000) }).where(eq(t.key, key)).run()
  }
  if (Object.keys(set).length) {
    const s = schema.siteSettings
    const row = db.select({ id: s.id }).from(s).orderBy(asc(s.id)).get()
    if (row) db.update(s).set(set).where(eq(s.id, row.id)).run()
  }
  return { ok: true }
})
