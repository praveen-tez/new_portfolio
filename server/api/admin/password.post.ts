// POST /api/admin/password { current, password } : change the password of the signed-in admin.
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  const body = (await readBody(event)) ?? {}
  const current = typeof body.current === 'string' ? body.current : ''
  const next = typeof body.password === 'string' ? body.password : ''
  const row = useDb().select().from(schema.user).where(eq(schema.user.id, me.id)).get()
  if (!row || !verifyAdminPassword(current, row.password)) throw adminFail(422, 'Your current password is wrong.', { current: ['Your old password was entered incorrectly. Please enter it again.'] })
  if (next.length < 8) throw adminFail(422, 'This password is too short.', { password: ['This password is too short. It must contain at least 8 characters.'] })
  if (next.length > 128) throw adminFail(422, 'This password is too long.', { password: ['Use at most 128 characters.'] })
  useDb().update(schema.user).set({ password: hashAdminPassword(next) }).where(eq(schema.user.id, me.id)).run()
  return { ok: true }
})
