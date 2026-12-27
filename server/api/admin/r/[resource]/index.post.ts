import { getDef, createRow } from '../../../../admin/crud'

export default defineEventHandler(async (event) => {
  const row = createRow(getDef(getRouterParam(event, 'resource')!), (await readBody(event)) ?? {})
  setResponseStatus(event, 201)
  return row
})
