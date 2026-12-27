// Visit statistics for the Analytics screen and the dashboard.
// Port of StudioAdminSite.traffic() / chart() from the previous admin_site.py.
// The calculating parts are plain functions (easy to test); only getTraffic() touches the database.
import { and, gte, lt, sql } from 'drizzle-orm'

/** Python's round(): halves go to the nearest EVEN number (the previous site showed numbers this way). */
export function pyRound(x: number): number {
  const f = Math.floor(x)
  const diff = x - f
  if (diff < 0.5) return f
  if (diff > 0.5) return f + 1
  return f % 2 === 0 ? f : f + 1
}

/** A date as YYYY-MM-DD using the server's local day (what timezone.localdate() gave). */
export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** "5 Dec": the day labels under the chart (the standard "j M"). */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const shortDay = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

export interface Chart { line: string; area: string; max: number; width: number; height: number; last: [number, number] }

/** Turn a list of numbers into SVG path text for a line with an area under it. */
export function trafficChart(series: number[], width = 720, height = 200, pad = 8): Chart {
  const top = Math.max(Math.max(...(series.length ? series : [0])), 1)
  const step = (width - 2 * pad) / Math.max(series.length - 1, 1)
  const pts = series.map((v, i) => [pad + i * step, height - pad - (v / top) * (height - 2 * pad)] as [number, number])
  const line = pts.map(([x, y], i) => (i === 0 ? 'M' : 'L') + `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = pts.length
    ? `${line} L${pts[pts.length - 1]![0].toFixed(1)},${height - pad} L${pts[0]![0].toFixed(1)},${height - pad} Z`
    : ''
  return { line, area, max: top, width, height, last: pts.length ? pts[pts.length - 1]! : [0, 0] }
}

export interface Bar { label: [string, string]; n: number; pct: number; share: number }

/** Horizontal bars: width is relative to the biggest item, share is the percent of all visits. */
export function trafficBars(items: { n: number }[], label: (i: any) => [string, string], total: number): Bar[] {
  const top = Math.max(...(items.length ? items.map((i) => i.n) : [1]))
  return items.map((i) => ({ label: label(i), n: i.n, pct: pyRound((i.n * 100) / top), share: total ? pyRound((i.n * 100) / total) : 0 }))
}

export interface TrafficInput {
  days: number
  today: Date
  /** Visits per ISO day inside the range. */
  perDay: Record<string, number>
  /** Total visits in the equally long range before this one. */
  previousTotal: number
  pages: { path: string; n: number }[]
  sources: { source: string; n: number }[]
  /** Visits per device ('desktop' | 'mobile' | 'tablet'). */
  devices: Record<string, number>
  titles: Record<string, string>
  messages: number
}

/** Everything the Analytics screen and the dashboard show about visits in the last N days. */
export function buildTraffic(input: TrafficInput) {
  const { days, today, perDay, previousTotal, titles } = input
  const start = addDays(today, -(days - 1))
  const series = Array.from({ length: days }, (_, i) => perDay[isoDay(addDays(start, i))] || 0)
  const total = series.reduce((a, b) => a + b, 0)
  const change = previousTotal ? pyRound(((total - previousTotal) * 100) / previousTotal) : null
  return {
    days,
    total,
    change,
    series,
    chart: trafficChart(series),
    labels: [shortDay(start), shortDay(addDays(start, Math.floor(days / 2))), shortDay(today)],
    pages: trafficBars(input.pages, (i) => [titles[i.path] ?? i.path, i.path], total),
    sources: trafficBars(input.sources, (i) => [i.source || 'Direct', ''], total),
    devices: ([['desktop', 'Desktop'], ['mobile', 'Mobile'], ['tablet', 'Tablet']] as const).map(([key, name]) => {
      const n = input.devices[key] || 0
      return { name, n, pct: total ? pyRound((n * 100) / total) : 0 }
    }),
    messages: input.messages,
    best_day: series.length ? Math.max(...series) : 0,
    /** "Average per day" on the Analytics screen (the standard widthratio). */
    average: days ? pyRound(total / days) : 0,
    start: isoDay(start),
  }
}
export type Traffic = ReturnType<typeof buildTraffic>

export const RANGES = [7, 30, 90]
/** Only 7, 30 or 90 are allowed; anything else means 30. */
export const cleanDays = (raw: unknown) => (RANGES.map(String).includes(String(raw)) ? Number(raw) : 30)

/** Read the stored visits and build the numbers. */
export function getTraffic(days: number): Traffic {
  const db = useDb()
  const pv = schema.pageView
  const today = new Date()
  const start = isoDay(addDays(today, -(days - 1)))
  const before = isoDay(addDays(today, -(2 * days - 1)))
  const inRange = gte(pv.date, start)
  const views = sql<number>`sum(${pv.views})`

  const perDay: Record<string, number> = {}
  for (const r of db.select({ date: pv.date, n: views }).from(pv).where(inRange).groupBy(pv.date).all()) perDay[r.date] = r.n
  const previousTotal = db.select({ n: views }).from(pv).where(and(gte(pv.date, before), lt(pv.date, start))).get()?.n || 0
  const pages = db.select({ path: pv.path, n: views }).from(pv).where(inRange).groupBy(pv.path).orderBy(sql`sum(${pv.views}) desc`).limit(8).all()
  const sources = db.select({ source: pv.source, n: views }).from(pv).where(inRange).groupBy(pv.source).orderBy(sql`sum(${pv.views}) desc`).limit(6).all()
  const devices: Record<string, number> = {}
  for (const r of db.select({ device: pv.device, n: views }).from(pv).where(inRange).groupBy(pv.device).all()) devices[r.device] = r.n

  // Readable names for the paths that are not plain pages
  const titles: Record<string, string> = { '/': 'Home', '/works/': 'Works', '/about/': 'About', '/products/': 'Products', '/contact/': 'Contact' }
  for (const c of db.select({ slug: schema.caseStudy.slug, title: schema.caseStudy.title }).from(schema.caseStudy).all()) titles[`/case-studies/${c.slug}/`] = c.title
  for (const p of db.select({ slug: schema.page.slug, title: schema.page.title }).from(schema.page).all()) titles[`/${p.slug}/`] = p.title

  // Messages received in the range (the previous site compared the UTC date of created_at)
  const messages = db.select({ n: sql<number>`count(*)` }).from(schema.contactMessage).where(sql`substr(${schema.contactMessage.created_at}, 1, 10) >= ${start}`).get()?.n || 0

  return buildTraffic({ days, today, perDay, previousTotal: Number(previousTotal), pages, sources, devices, titles, messages })
}
