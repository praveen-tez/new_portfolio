// Add a project.
import { saveProject } from '../../../utils/projectsAdmin'

export default defineEventHandler(async (event) => ({ id: saveProject(null, await readBody(event)) }))
