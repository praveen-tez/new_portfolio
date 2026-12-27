// The switches and the order number in the project list (is_published, show_on_*, order).
import { eq } from 'drizzle-orm'
import { projectId, loadProject } from '../../../../utils/projectsAdmin'

const BOOLS = ['is_published', 'show_on_board', 'show_on_home', 'show_on_works']

export default defineEventHandler(async (event) => {
  const id = projectId(event)
  loadProject(id)
  const body = (await readBody(event)) || {}
  const set: Record<string, any> = {}
  for (const k of BOOLS) if (k in body) set[k] = !!body[k]
  if ('order' in body) {
    if (!Number.isInteger(Number(body.order))) throw createError({ statusCode: 422, statusMessage: 'Enter a whole number.' })
    set.order = Number(body.order)
  }
  if (!Object.keys(set).length) throw createError({ statusCode: 400, statusMessage: 'Nothing to change' })
  useDb().update(schema.caseStudy).set(set).where(eq(schema.caseStudy.id, id)).run()
  return { ok: true }
})
