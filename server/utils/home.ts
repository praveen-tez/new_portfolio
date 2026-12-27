// Data for the home page (port of home_view and _split_cols from the old views.py).
import { and, asc, eq } from 'drizzle-orm'
import { mediaUrl } from './text'
import { wallCases, crimeBoard, exhibits } from './board'
import { methodSteps } from './pages'
import { withCaseHelpers } from './caseStudy'

export function getHome() {
  const db = useDb()
  const caseStudies = withCaseHelpers(
    db.select().from(schema.caseStudy).where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.show_on_home, true)))
      .orderBy(asc(schema.caseStudy.works_order), asc(schema.caseStudy.id)).all(),
  )
  const case_studies = caseStudies.filter(c => c.has_page)

  const wall = wallCases()
  const half = Math.floor((wall.length + 1) / 2)
  const sectors: string[] = []
  for (const c of wall) if (c.category && !sectors.includes(c.category)) sectors.push(c.category)
  const { leads, height } = crimeBoard(wall)
  const main = wall[0]
  const spots: [number, number][] = [[700, 200], [330, 515]]
  const ex = (main ? exhibits(main.id) : []).map((e, i) => ({ ...e, x: spots[i][0], y: spots[i][1], case: main.id }))

  const profile = db.select().from(schema.aboutProfile).orderBy(asc(schema.aboutProfile.id)).get()
  const on = <T extends { enabled: boolean; order: number }>(t: any) => db.select().from(t).where(eq(t.enabled, true)).orderBy(asc(t.order)).all() as any[]
  const logos = on(schema.clientLogo).map((l) => ({ ...l, src: l.image ? mediaUrl(l.image) : l.image_url }))
  const cols: any[][] = [0, 1, 2, 3].map((n) => logos.filter((_l, i) => i % 4 === n))

  return {
    leads, exhibits: ex, board_height: height,
    wall, wall_left: wall.slice(0, half), wall_right: wall.slice(half), wall_sectors: sectors,
    wall_closed: wall.filter((c) => c.has_page).length,
    about_photo: profile ? (profile.photo ? mediaUrl(profile.photo) : profile.photo_url) : '',
    case_studies,
    method_steps: methodSteps(),
    stats: on(schema.stat),
    ticker_lines: on(schema.tickerLine),
    value_cards: on(schema.valueCard).map((v) => ({ ...v, front_src: v.front_image ? mediaUrl(v.front_image) : v.front_image_url, back_src: v.back_image ? mediaUrl(v.back_image) : v.back_image_url })),
    testimonials: on(schema.testimonial).map((t) => ({ ...t, photo_src: t.photo ? mediaUrl(t.photo) : t.photo_url })),
    logo_cols: cols,
  }
}
