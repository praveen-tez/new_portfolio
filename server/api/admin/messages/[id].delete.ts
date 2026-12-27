import { eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404, statusMessage: 'Message not found' })
  useDb().delete(schema.contactMessage).where(eq(schema.contactMessage.id, id)).run()
  return { ok: true }
})
