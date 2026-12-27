// POST /api/admin/login { username, password, next? } -> sets the session cookie.
import { eq } from 'drizzle-orm'

// A password hash to compare against when the username does not exist, so both cases take the same time.
const DUMMY_HASH = hashAdminPassword('not-a-real-password')

/** Only ever send the person to a page inside the admin. */
const safeNext = (raw: unknown) => {
  const n = typeof raw === 'string' ? raw : ''
  return n.startsWith('/admin/') && !n.startsWith('//') && !n.includes('\\') && !n.includes('://') ? n : '/admin/'
}

export default defineEventHandler(async (event) => {
  assertSameOrigin(event)
  const body = (await readBody(event)) ?? {}
  const username = typeof body.username === 'string' ? body.username.trim().slice(0, 150) : ''
  const password = typeof body.password === 'string' ? body.password.slice(0, 256) : ''
  const key = throttleKey(getRequestIP(event) || 'unknown', username)
  if (throttleBlocked(key)) throw adminFail(429, 'Too many tries. Please wait a few minutes and try again.')

  const db = useDb()
  const user = username ? db.select().from(schema.user).where(eq(schema.user.username, username)).get() : undefined
  const ok = verifyAdminPassword(password, user?.password || DUMMY_HASH) && !!user && user.is_active && user.is_staff
  if (!ok || !user) {
    throttleFail(key)
    throw adminFail(401, 'Incorrect username or password. Please try again.')
  }
  throttleReset(key)
  const patch: Record<string, unknown> = { last_login: new Date().toISOString() }
  if (needsUpgrade(user.password)) patch.password = hashAdminPassword(password) // previous hash -> scrypt
  db.update(schema.user).set(patch).where(eq(schema.user.id, user.id)).run()
  await setUserSession(event, { user: { id: user.id, username: user.username } })
  return { ok: true, next: safeNext(body.next) }
})
