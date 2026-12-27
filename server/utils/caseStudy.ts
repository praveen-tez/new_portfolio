// Derived fields of a case study (port of the @property helpers on the previous CaseStudy model).
import { eq, sql } from 'drizzle-orm'
import { mediaUrl, pipeRows, slugify } from './text'

type CaseRow = typeof schema.caseStudy.$inferSelect

const pad = (cells: string[], n: number) => [...cells, ...Array(n).fill('')].slice(0, n)

/** Adds card_image_src, works_image_src, cover_src, card_link, has_page, is_protected, facts, metric_rows,
 *  decision_rows, is_full_study, category_slug to case-study rows. Pass the rows you already loaded. */
export function withCaseHelpers(rows: CaseRow[]) {
  const db = useDb()
  const counts = new Map<number, number>()
  for (const r of db.select({ id: schema.contentBlock.case_study_id, n: sql<number>`count(*)` }).from(schema.contentBlock)
    .where(eq(schema.contentBlock.enabled, true)).groupBy(schema.contentBlock.case_study_id).all()) {
    if (r.id != null) counts.set(Number(r.id), r.n)
  }
  return rows.map((c) => {
    const blocks = counts.get(c.id) || 0
    const card_image_src = c.card_image ? mediaUrl(c.card_image) : c.card_image_url || ''
    const facts = ([['Role', c.my_role], ['Team', c.team], ['Timeline', c.timeline], ['Platform', c.platform], ['Tools', c.tools]] as [string, string][]).filter(([, v]) => v)
    return {
      ...c,
      file_type: c.slug === 'zora' ? 'Concept' : c.slug === 'zenny-ai' ? 'Live product' : (c.metrics && blocks) || blocks >= 6 ? 'Case study' : 'Project overview',
      card_image_src,
      works_image_src: c.works_image ? mediaUrl(c.works_image) : c.works_image_url || card_image_src,
      cover_src: c.cover_image ? mediaUrl(c.cover_image) : c.cover_image_url || '',
      card_link: c.use_legacy_page && c.legacy_url ? c.legacy_url : `/case-studies/${c.slug}/`,
      has_page: (c.use_legacy_page && !!c.legacy_url) || !!c.overview || blocks > 0,
      is_protected: c.access === 'password' && !!c.password_hash,
      facts,
      metric_rows: pipeRows(c.metrics).map((r) => pad(r, 3)),
      decision_rows: pipeRows(c.decisions).map((r) => pad(r, 4)),
      is_full_study: blocks >= 3,
      category_slug: c.category ? slugify(c.category) : '',
    }
  })
}
export type CaseView = ReturnType<typeof withCaseHelpers>[number]

/** Check a password typed on the locked case-study page (supports previous hashes). */
export const checkCasePassword = (c: Pick<CaseRow, 'password_hash'>, raw: string) => !!c.password_hash && verifyAdminPassword(raw || '', c.password_hash)
