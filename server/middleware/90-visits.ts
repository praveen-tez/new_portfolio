// Counts visits to the public site without cookies or personal data (day, page, source site, device type only).
// Port of portfolio/analytics.py. Counting must never break a page, so every step is wrapped in try/catch.
import { sql } from 'drizzle-orm'

const SKIP_PREFIXES = ['/admin', '/static', '/media', '/assets', '/css', '/js', '/favicon', '/robots', '/sitemap', '/fixtures', '/api', '/_nuxt', '/__nuxt']
const BOTS = /bot|crawl|spider|slurp|preview|monitor|curl|wget|python-requests|headless|lighthouse/i
const PHONE = /mobile|android|iphone|ipod/i
const TABLET = /ipad|tablet/i

function sourceOf(referer: string | undefined, ownHost: string) {
  let host = ''
  try { host = referer ? new URL(referer).hostname.toLowerCase() : '' } catch { host = '' }
  if (host.startsWith('www.')) host = host.slice(4)
  return !host || host === ownHost.split(':')[0].toLowerCase() ? '' : host.slice(0, 120)
}

export default defineEventHandler((event) => {
  try {
    const path = event.path.split('?')[0]
    const agent = getRequestHeader(event, 'user-agent') || ''
    if (event.method !== 'GET' || !agent || BOTS.test(agent) || SKIP_PREFIXES.some((p) => path.startsWith(p)) || (path.split('/').pop() || '').includes('.')) return
    const host = getRequestHeader(event, 'host') || ''
    const referer = getRequestHeader(event, 'referer')
    event.node.res.once('finish', async () => {
      try {
        const res = event.node.res
        if (res.statusCode !== 200 || !String(res.getHeader('content-type') || '').includes('text/html')) return
        if (await isStaff(event)) return
        const date = new Date().toISOString().slice(0, 10)
        const device = TABLET.test(agent) ? 'tablet' : PHONE.test(agent) ? 'mobile' : 'desktop'
        useDb().insert(schema.pageView).values({ date, path: path.slice(0, 300), source: sourceOf(referer, host), device, views: 1 })
          .onConflictDoUpdate({ target: [schema.pageView.date, schema.pageView.path, schema.pageView.source, schema.pageView.device], set: { views: sql`views + 1` } }).run()
      } catch { /* counting must never break a page */ }
    })
  } catch { /* ignore */ }
})
