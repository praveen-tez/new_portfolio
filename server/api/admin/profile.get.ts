// The signed-in admin's own profile.
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  const row = useDb().select().from(schema.user).where(eq(schema.user.id, me.id)).get()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  return { username: row.username, first_name: row.first_name, last_name: row.last_name, email: row.email, last_login: row.last_login, date_joined: row.date_joined }
})
