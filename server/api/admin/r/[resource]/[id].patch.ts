import { getDef, updateRow } from '../../../../admin/crud'

// Partial update: only the keys in the body are checked and saved.
export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  return updateRow(getDef(getRouterParam(event, 'resource')!), Number(getRouterParam(event, 'id')), (await readBody(event)) ?? {}, me.id)
})
