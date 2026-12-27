// Save the signed-in admin's name and email. The username and the sign-in rights cannot be changed here.
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event)
  const b = (await readBody(event)) ?? {}
  const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)
  const email = clean(b.email, 254)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw adminFail(422, 'Enter a valid email address.', { email: ['Enter a valid email address.'] })
  useDb().update(schema.user).set({ first_name: clean(b.first_name, 150), last_name: clean(b.last_name, 150), email }).where(eq(schema.user.id, me.id)).run()
  return { ok: true }
})
