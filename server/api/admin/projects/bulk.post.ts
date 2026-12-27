// Bulk actions: publish, hide, make public (the old "Action" drop-down).
import { inArray } from 'drizzle-orm'
import { BULK_ACTIONS } from '../../../utils/projectForm'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const action = BULK_ACTIONS[String(body.action)]
  const ids = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n: number) => Number.isInteger(n))
  if (!action) throw createError({ statusCode: 400, statusMessage: 'Unknown action' })
  if (!ids.length) throw createError({ statusCode: 400, statusMessage: 'Select at least one project first.' })
  useDb().update(schema.caseStudy).set(action.set).where(inArray(schema.caseStudy.id, ids)).run()
  return { changed: ids.length }
})
