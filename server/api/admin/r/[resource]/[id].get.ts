import { getDef, getRow } from '../../../../admin/crud'

export default defineEventHandler((event) => getRow(getDef(getRouterParam(event, 'resource')!), Number(getRouterParam(event, 'id'))))
