// Save changes to a project and its content blocks.
import { projectId, saveProject, loadProject } from '../../../utils/projectsAdmin'

export default defineEventHandler(async (event) => {
  const id = projectId(event)
  loadProject(id)
  return { id: saveProject(id, await readBody(event)) }
})
