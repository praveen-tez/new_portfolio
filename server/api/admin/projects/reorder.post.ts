// Drag and drop: the browser sends the projects in their new order; each gets order = position x 10.
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const ids: number[] = (Array.isArray(body.ids) ? body.ids : []).map(Number).filter((n: number) => Number.isInteger(n))
  const db = useDb()
  ids.forEach((id, i) => db.update(schema.caseStudy).set({ order: i + 1 }).where(eq(schema.caseStudy.id, id)).run())
  return { saved: ids.length }
})
