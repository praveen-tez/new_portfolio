// Safe defaults sent with every response.
export default defineEventHandler((event) => {
  setHeaders(event, {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
  })
  if (process.env.NODE_ENV === 'production') setHeader(event, 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  // Admin pages and admin data must never be cached or shown from a shared cache.
  if (event.path.startsWith('/admin') || event.path.startsWith('/api/admin')) setHeader(event, 'Cache-Control', 'no-store')
  // The admin's own style sheets are always re-checked, so a new design never sits behind an old cached copy.
  else if (/^\/css\/admin[^/]*\.css/.test(event.path)) setHeader(event, 'Cache-Control', 'no-cache')
})
