// Drag and drop on the Home/About screens: store the new order of the ids (position x 10).
import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../../utils/db'
import { REORDERABLE } from '../../../../utils/hubs'

export default defineEventHandler(async (event) => {
  const model = getRouterParam(event, 'model') || ''
  const table = (schema as any)[REORDERABLE[model] || '']
  if (!table) throw createError({ statusCode: 400, statusMessage: 'Cannot reorder this.' })
  const body = (await readBody(event)) || {}
  const ids: number[] = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n: number) => Number.isInteger(n))
  const db = useDb()
  ids.forEach((id, i) => db.update(table).set({ order: i + 1 }).where(eq(table.id, id)).run())
  return { saved: ids.length }
})
