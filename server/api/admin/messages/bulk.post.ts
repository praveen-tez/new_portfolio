// "Delete selected" from the inbox list.
import { inArray } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n: number) => Number.isInteger(n))
  if (body.action !== 'delete') throw createError({ statusCode: 400, statusMessage: 'Unknown action' })
  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'Select at least one message first.' })
  useDb().delete(schema.contactMessage).where(inArray(schema.contactMessage.id, ids)).run()
  return { deleted: ids.length }
})
