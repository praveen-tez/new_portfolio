// Helpers for admin API routes: who is logged in, error shapes, same-origin check, login throttling.
import type { H3Event } from 'h3'

export interface AdminUser { id: number; username: string }

/** An error in the shape the admin UI understands: { statusCode, message, data: { errors: { field: ['message'] } } } */
export function adminFail(statusCode: number, message: string, errors?: Record<string, string[]>) {
  return createError({ statusCode, statusMessage: message, message, data: errors ? { errors } : undefined })
}

/** The signed-in admin, or a 401 error. Every /api/admin route (except login) is also guarded by server/middleware/10-admin-guard.ts. */
export async function requireAdmin(event: H3Event): Promise<AdminUser> {
  const session = await getUserSession(event)
  const user = session?.user as AdminUser | undefined
  if (!user || typeof user.id !== 'number') throw adminFail(401, 'Please sign in.')
  return user
}

/**
 * Refuse a browser request that comes from another website (CSRF protection on top of the SameSite=Lax cookie).
 * Requests with no Origin header (curl, scripts) are allowed: they cannot use a visitor's cookie.
 */
export function assertSameOrigin(event: H3Event) {
  const origin = getRequestHeader(event, 'origin')
  if (origin) {
    let host = ''
    try { host = new URL(origin).host } catch { /* bad header */ }
    const own = getRequestHost(event, { xForwardedHost: true })
    if (!host || host !== own) throw adminFail(403, 'Cross-site request refused.')
  }
  const site = getRequestHeader(event, 'sec-fetch-site')
  if (site && !['same-origin', 'none'].includes(site) && !origin) throw adminFail(403, 'Cross-site request refused.')
}

// ---- login throttle: 8 failed tries per IP + username in 10 minutes, kept in memory
const WINDOW_MS = 10 * 60 * 1000
const MAX_TRIES = 8
const tries = new Map<string, { count: number; first: number }>()

export const throttleKey = (ip: string, username: string) => `${ip}|${username.toLowerCase()}`

export function throttleBlocked(key: string, now = Date.now()): boolean {
  const t = tries.get(key)
  if (!t) return false
  if (now - t.first > WINDOW_MS) { tries.delete(key); return false }
  return t.count >= MAX_TRIES
}
export function throttleFail(key: string, now = Date.now()) {
  const t = tries.get(key)
  if (!t || now - t.first > WINDOW_MS) tries.set(key, { count: 1, first: now })
  else t.count++
  if (tries.size > 5000) for (const [k, v] of tries) if (now - v.first > WINDOW_MS) tries.delete(k)
}
export const throttleReset = (key: string) => { tries.delete(key) }
