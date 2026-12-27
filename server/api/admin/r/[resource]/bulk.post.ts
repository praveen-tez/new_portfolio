import { getDef, bulk } from '../../../../admin/crud'

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  const body = (await readBody(event)) ?? {}
  return bulk(getDef(getRouterParam(event, 'resource')!), String(body.action ?? ''), body.ids, me.id)
})
