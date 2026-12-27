// Builds the data for a case-study page (port of build_sections, build_stages, case_board and the
// locked / unlocked logic in the previous views.py).
import { and, asc, eq } from 'drizzle-orm'
import { mediaUrl, slugify, stripTags, itemRows, rich, escapeHtml } from './text'

import { BOARD_STAGES as STAGES } from './board'
const LEGACY_FIELDS: [string, string][] = [
  ['overview', 'Overview'], ['role_and_timeline', 'Role & Timeline'], ['problem_statement', 'Problem Statement'],
  ['challenges', 'Challenges'], ['goals', 'Goals'], ['research', 'Research'], ['approach_and_ia', 'Approach & IA'],
  ['wireframes', 'Wireframes'], ['visual_design', 'Visual Design'], ['testing_and_impact', 'Testing & Impact'],
  ['conclusion_and_learnings', 'Conclusion & Learnings'],
]
const LEGACY_STAGE: Record<string, string> = {
  overview: 'briefing', role_and_timeline: 'briefing', problem_statement: 'problem', challenges: 'problem', goals: 'problem',
  research: 'evidence', approach_and_ia: 'strategy', wireframes: 'solution', visual_design: 'solution',
  testing_and_impact: 'validation', conclusion_and_learnings: 'outcomes',
}

type BlockRow = typeof schema.contentBlock.$inferSelect
/** A content block plus the helpers the old model had (rows, image_src, image2_src). */
export type Block = BlockRow & { rows: string[][]; rows_rich: string[][]; body_rich: string; quote_html: string; image_src: string; image2_src: string }

function decorate(b: BlockRow): Block {
  const rows = itemRows(b.items)
  return { ...b, rows, rows_rich: rows.map((r) => r.map((c) => rich(c))), body_rich: rich(b.body)
    // Older case studies stored design steps as disclosures.
    .replace(/<details class="study-step"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g, '<div class="study-step"><h4>$1</h4>$2</div>'),
    quote_html: rich(b.body) + (b.caption ? `<cite>${escapeHtml(b.caption)}</cite>` : ''), image_src: b.image ? mediaUrl(b.image) : b.image_url, image2_src: b.image2 ? mediaUrl(b.image2) : b.image2_url }
}

export function loadBlocks(caseId: number): Block[] {
  return useDb().select().from(schema.contentBlock)
    .where(and(eq(schema.contentBlock.case_study_id, String(caseId)), eq(schema.contentBlock.enabled, true)))
    .orderBy(asc(schema.contentBlock.order), asc(schema.contentBlock.id)).all().map(decorate)
}

function anyBlocks(caseId: number) {
  return !!useDb().select({ id: schema.contentBlock.id }).from(schema.contentBlock).where(eq(schema.contentBlock.case_study_id, String(caseId))).get()
}

export const anchorFor = (b: BlockRow) => b.anchor || slugify(b.nav_label || b.heading || `section-${b.id}`)

type Section = { anchor: string; label: string; blocks: Block[]; raw: boolean }

/** Group enabled blocks into sections. A block with a nav_label (or any raw-HTML block) starts a new section. */
export function buildSections(c: Record<string, any>, blocks: Block[]): Section[] {
  if (!blocks.length) { // older records: fall back to the plain text fields
    for (const [field, label] of LEGACY_FIELDS) {
      const text = c[field]
      if (text && String(text).trim()) {
        blocks.push(decorate({ id: 0, order: 0, enabled: true, block_type: 'text', nav_label: label, heading: label, body: text, image: null, image_url: '', image2: null, image2_url: '', caption: '', items: '', link_label: '', link_url: '', case_study_id: null, page_id: null, anchor: '', stage: '' }))
      }
    }
  }
  const sections: Section[] = []
  for (const b of blocks) {
    const starts = !sections.length || !!b.nav_label || b.block_type === 'html' || sections[sections.length - 1].raw
    if (starts) sections.push({ anchor: anchorFor(b), label: b.nav_label, blocks: [b], raw: b.block_type === 'html' })
    else sections[sections.length - 1].blocks.push(b)
  }
  return sections
}

export type StageItem = { b: Block; raw: boolean; exhibit: number }
export type Stage = { key: string; name: string; items: StageItem[]; extras: string[]; n: number; id: string }

/** Group the sections' blocks into the ten investigation stages. Only stages that have content are returned. */
export function buildStages(c: Record<string, any>, sections: Section[], dupDecisions: boolean, dupReflection: boolean): Stage[] {
  const groups: Record<string, Stage> = {}
  for (const [k, name] of STAGES) groups[k] = { key: k, name, items: [], extras: [], n: 0, id: '' }
  const noBlocksAtAll = !anyBlocks(c.id)
  let current = 'briefing'
  let exhibit = 0
  for (const sec of sections) {
    for (const b of sec.blocks) {
      let st = b.stage in groups ? b.stage : ''
      if (!st && noBlocksAtAll) {
        const f = LEGACY_FIELDS.find(([, l]) => l === b.nav_label)
        st = LEGACY_STAGE[f ? f[0] : ''] || ''
      }
      current = st || current
      let n = 0
      if ((b.block_type === 'image' || b.block_type === 'compare') && b.caption) { exhibit += 1; n = exhibit }
      groups[current].items.push({ b, raw: b.block_type === 'html', exhibit: n })
    }
  }
  if (c.decision_rows.length && !dupDecisions) groups.strategy.extras.push('decisions')
  if (c.accessibility_notes) groups.solution.extras.push('accessibility')
  if (c.reflection && !dupReflection) groups.outcomes.extras.push('reflection')
  const out: Stage[] = []
  for (const [k] of STAGES) {
    const g = groups[k]
    if (g.items.length || g.extras.length) { g.n = out.length + 1; g.id = 'stage-' + k; out.push(g) }
  }
  return out
}

/** One node per stage of the report: a line of its text and the pictures filed under it. */
export function caseBoard(stages: Stage[]) {
  return stages.map((g) => {
    let text = ''
    let shots: string[] = []
    for (const it of g.items) {
      const b = it.b
      const body = b.body || ''
      if (it.raw) shots.push(...[...body.matchAll(/<img[^>]+src=["']([^"']+)/g)].map((m) => m[1]))
      else {
        shots.push(...[b.image_src, b.image2_src].filter(Boolean))
        if (b.block_type === 'gallery') shots.push(...b.rows.filter((r) => r[0]).map((r) => r[0]))
      }
      if (!text) {
        const html = it.raw ? [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]).join(' ') : body
        const plain = stripTags(html.replace(/<[^>]+>/g, ' ')).split(/\s+/).filter(Boolean).join(' ')
        if (plain.length >= 30) text = plain
        else if (b.heading) text = b.heading
      }
    }
    shots = [...new Set(shots)]
    return { id: g.id, n: g.n, name: g.name, text, shots: shots.slice(0, 3), more: Math.max(0, shots.length - 3) }
  })
}

// ---- password lock: unlocked case ids and the failed-try counter live in a signed cookie ----
export type LockState = { unlocked: number[]; tries: number }

function lockSession(event: any) {
  return useSession<LockState>(event, {
    name: 'portfolio-unlock',
    password: useRuntimeConfig(event).session.password as string,
    maxAge: 60 * 60 * 24 * 14,
    cookie: { httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/' },
  })
}

export async function readLock(event: any): Promise<LockState> {
  try {
    const s = await lockSession(event)
    return { unlocked: s.data.unlocked || [], tries: s.data.tries || 0 }
  } catch { return { unlocked: [], tries: 0 } }
}

export async function writeLock(event: any, state: LockState) {
  const s = await lockSession(event)
  await s.update(state)
}

/** The logged-in admin (staff) can preview unpublished and private cases. */
export async function isStaff(event: any) {
  try { return !!(await getUserSession(event)).user } catch { return false }
}

export function findCase(slug: string, staff: boolean) {
  const row = useDb().select().from(schema.caseStudy).where(eq(schema.caseStudy.slug, slug)).get()
  if (!row || (!staff && !row.is_published)) return null
  return withCaseHelpers([row])[0]
}

/** standard truncatechars (ellipsis counts towards the length). */
export function truncateChars(text: string, n: number) {
  const chars = [...text]
  return chars.length > n ? chars.slice(0, n - 1).join('') + '…' : text
}
