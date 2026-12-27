// Project list with the same search and filters as the old admin (Published, Access, Board, Homepage, Works page, Category).
import { and, asc, desc, eq, like, or, sql } from 'drizzle-orm'
import { withCaseHelpers } from '../../../utils/caseStudy'

const DEFAULT_PER_PAGE = 25
const flag = (v: unknown) => (v === '1' || v === 'true' ? true : v === '0' || v === 'false' ? false : null)

export default defineEventHandler((event) => {
  const q = getQuery(event)
  const c = schema.caseStudy
  const where: any[] = []
  for (const name of ['is_published', 'show_on_board', 'show_on_home', 'show_on_works'] as const) {
    const v = flag(q[name])
    if (v !== null) where.push(eq(c[name], v))
  }
  if (q.access === 'public' || q.access === 'password') where.push(eq(c.access, q.access))
  if (typeof q.category === 'string' && q.category) where.push(eq(c.category, q.category))
  const text = typeof q.q === 'string' ? q.q.trim() : ''
  if (text) {
    const like_ = `%${text.replace(/[\\%_]/g, '\\$&')}%`
    where.push(or(sql`${c.title} like ${like_} escape '\\'`, sql`${c.card_description} like ${like_} escape '\\'`)!)
  }
  const db = useDb()
  const cond = where.length ? and(...where) : undefined
  const total = db.select({ n: sql<number>`count(*)` }).from(c).where(cond).get()?.n || 0
  const page = Math.max(1, Number(q.page) || 1)
  const PER_PAGE = [10, 25, 50, 100].includes(Number(q.per_page)) ? Number(q.per_page) : DEFAULT_PER_PAGE
  const rows = db.select().from(c).where(cond).orderBy(asc(c.order), desc(c.id)).limit(PER_PAGE).offset((page - 1) * PER_PAGE).all()
  const categories = db.selectDistinct({ category: c.category }).from(c).orderBy(asc(c.category)).all().map((r) => r.category).filter(Boolean)
  return {
    total, page, per_page: PER_PAGE, categories,
    rows: withCaseHelpers(rows).map((p) => ({
      id: p.id, title: p.title, slug: p.slug, category: p.category, is_published: p.is_published, show_on_board: p.show_on_board, show_on_home: p.show_on_home,
      show_on_works: p.show_on_works, order: p.order, access: p.access, is_protected: p.is_protected, thumb: p.card_image_src, card_link: p.card_link,
    })),
  }
})
