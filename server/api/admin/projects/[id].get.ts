import { projectForEditor, projectId } from '../../../utils/projectsAdmin'

export default defineEventHandler((event) => projectForEditor(projectId(event)))
