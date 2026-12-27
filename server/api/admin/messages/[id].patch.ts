// Mark a message read or unread (the only thing that can be edited).
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = (await readBody(event)) || {}
  const m = schema.contactMessage
  const db = useDb()
  if (!Number.isInteger(id) || !db.select({ id: m.id }).from(m).where(eq(m.id, id)).get()) throw createError({ statusCode: 404, statusMessage: 'Message not found' })
  db.update(m).set({ is_read: !!body.is_read }).where(eq(m.id, id)).run()
  return { ok: true }
})
