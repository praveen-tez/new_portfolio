import { getDef, toggleField } from '../../../../../admin/crud'

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) ?? {}
  return toggleField(getDef(getRouterParam(event, 'resource')!), Number(getRouterParam(event, 'id')), String(body.field ?? ''), body.value)
})
