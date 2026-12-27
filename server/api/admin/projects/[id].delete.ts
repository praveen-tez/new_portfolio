// Delete a project and its content blocks (like the standard cascade).
import { eq } from 'drizzle-orm'
import { projectId, loadProject } from '../../../utils/projectsAdmin'

export default defineEventHandler((event) => {
  const id = projectId(event)
  loadProject(id)
  const db = useDb()
  db.delete(schema.contentBlock).where(eq(schema.contentBlock.case_study_id, String(id))).run()
  db.update(schema.product).set({ case_study_id: null }).where(eq(schema.product.case_study_id, String(id))).run()
  db.delete(schema.caseStudy).where(eq(schema.caseStudy.id, id)).run()
  return { ok: true }
})
