import { getDef, removeRow } from '../../../../admin/crud'

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  removeRow(getDef(getRouterParam(event, 'resource')!), Number(getRouterParam(event, 'id')), me.id)
  return { ok: true }
})
