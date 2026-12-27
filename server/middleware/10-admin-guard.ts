// Protects the whole admin API: every /api/admin/* request needs a login session, except the few public ones below.
// Browser requests that come from another website are refused (CSRF), on top of the SameSite=Lax cookie.
const OPEN = new Set(['/api/admin/login', '/api/admin/login-info', '/api/admin/me', '/api/admin/logout'])

export default defineEventHandler(async (event) => {
  const path = event.path.split('?')[0]!.replace(/\/+$/, '')
  if (!path.startsWith('/api/admin')) return
  if (!['GET', 'HEAD', 'OPTIONS'].includes(event.method)) assertSameOrigin(event)
  if (OPEN.has(path)) return
  await requireAdmin(event)
})
