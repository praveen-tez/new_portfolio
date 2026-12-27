import { optionsFor } from '../../../../admin/crud'

export default defineEventHandler((event) => optionsFor(getRouterParam(event, 'resource')!))
