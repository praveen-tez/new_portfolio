// Every resource definition, so the browser can draw lists and forms without bundling server code.
import { resources } from '../../../admin/resources'

export default defineEventHandler(() => resources)
