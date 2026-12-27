// Show or hide one item (a page, or an About section).
import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../../../utils/db'
import { SWITCHABLE } from '../../../../../utils/hubs'

export default defineEventHandler((event) => {
  const model = getRouterParam(event, 'model') || ''
  const id = Number(getRouterParam(event, 'id'))
  const spec = SWITCHABLE[model]
  if (!spec || !Number.isInteger(id)) throw createError({ statusCode: 400, statusMessage: 'Cannot switch this.' })
  const table = (schema as any)[spec[0]]
  const db = useDb()
  const row = db.select().from(table).where(eq(table.id, id)).get() as any
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const now = !row[spec[1]]
  db.update(table).set({ [spec[1]]: now }).where(eq(table.id, id)).run()
  const name = row.title || row.heading || row.name || id
  return { on: now, message: `"${name}" is now ${now ? 'shown on' : 'hidden from'} the website.` }
})
