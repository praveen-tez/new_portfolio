// Password form on a private case study: POST /case-studies/<slug>/
// Same behaviour as the previous view: right password -> remember it and redirect back (302),
// wrong -> 401, more than 8 wrong tries -> 429. The page itself is drawn by the normal page renderer;
// we only leave the result in event.context.lockResult for it to show.
export default defineEventHandler(async (event) => {
  if (event.method !== 'POST') return
  const m = event.path.split('?')[0].match(/^\/case-studies\/([-\w]+)\/$/)
  if (!m) return
  const staff = await isStaff(event)
  const c = findCase(m[1], staff)
  if (!c) return
  const lock = await readLock(event)
  if (!(c.is_protected && !staff && !lock.unlocked.includes(c.id))) return

  const form = ((await readBody(event).catch(() => ({}))) || {}) as Record<string, any>
  const password = typeof form.password === 'string' ? form.password : ''
  if (lock.tries >= 8) {
    event.context.lockResult = { error: 'Too many tries. Wait a bit, or ask me for the password.', status: 429 }
  } else if (checkCasePassword(c, password)) {
    await writeLock(event, { unlocked: [...lock.unlocked, c.id], tries: 0 })
    return sendRedirect(event, event.path.split('?')[0], 302)
  } else {
    await writeLock(event, { unlocked: lock.unlocked, tries: lock.tries + 1 })
    event.context.lockResult = { error: 'Wrong password. Try again.', status: 401 }
  }
})
