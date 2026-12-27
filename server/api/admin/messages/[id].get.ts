// Open one message. Opening a message counts as reading it.
import { eq } from 'drizzle-orm'

export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const m = schema.contactMessage
  const db = useDb()
  const row = Number.isInteger(id) ? db.select().from(m).where(eq(m.id, id)).get() : undefined
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Message not found' })
  if (!row.is_read) db.update(m).set({ is_read: true }).where(eq(m.id, id)).run()
  const phone = row.phone.replace(/\D/g, '')
  return {
    ...row, is_read: true, was_unread: !row.is_read,
    reply: { email: `mailto:${row.email}`, whatsapp: phone ? `https://wa.me/${phone}` : '' },
  }
})
