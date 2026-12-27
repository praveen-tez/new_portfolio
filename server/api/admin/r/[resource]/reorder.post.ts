import { getDef, reorderRows } from '../../../../admin/crud'

export default defineEventHandler(async (event) => {
  reorderRows(getDef(getRouterParam(event, 'resource')!), ((await readBody(event)) ?? {}).ids)
  return { ok: true }
})
