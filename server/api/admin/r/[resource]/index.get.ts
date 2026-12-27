import { getDef, listRows } from '../../../../admin/crud'

export default defineEventHandler((event) => listRows(getDef(getRouterParam(event, 'resource')!), getQuery(event)))
