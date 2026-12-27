// The homepage "investigation board" and the case summaries shown on the home, works and about pages.
// This is a straight port of the Python helpers in the old views.py (_first_text, _case_brief, _wall_cases,
// _group_cases, _crime_board, _exhibits). Same filters, ordering, limits and wording.
import { and, asc, eq, inArray } from 'drizzle-orm'
import { stripTags, itemRows, mediaUrl } from './text'
import { withCaseHelpers, type CaseView } from './caseStudy'

/** The ten stages of an investigation report: [key, label]. Case reports are filed under these headings. */
export const BOARD_STAGES: [string, string][] = [
  ['briefing', 'Case briefing'], ['evidence', 'Research evidence'], ['problem', 'Problem identification'],
  ['analysis', 'Research analysis'], ['findings', 'Key findings'], ['strategy', 'Design decisions'],
  ['solution', 'Design solution'], ['validation', 'Prototyping and validation'],
  ['report', 'Deliverables'], ['outcomes', 'Results and lessons'],
]

/** Whole sentences of real case-study text for the given stages (never cut mid-sentence). */
export function firstText(caseId: number, stages: string[], limit = 230): string {
  const db = useDb()
  for (const st of stages) {
    const blocks = db.select().from(schema.contentBlock)
      .where(and(eq(schema.contentBlock.case_study_id, String(caseId)), eq(schema.contentBlock.enabled, true), eq(schema.contentBlock.stage, st), eq(schema.contentBlock.block_type, 'text')))
      .orderBy(asc(schema.contentBlock.order), asc(schema.contentBlock.id)).all()
    for (const b of blocks) {
      let t = stripTags((b.body || '').replace(/<[^>]+>/g, ' ')).split(/\s+/).filter(Boolean).join(' ')
      t = t.replace(/([a-z)])([.!?])([A-Z])/g, '$1$2 $3')
      if (t.length < 40) continue
      const sentences = (t + ' ').match(/.+?[.!?:](?:\s|$)/g) || [t]
      let out = ''
      for (const sent of sentences) {
        if (out && out.length + sent.length > limit) break
        out = (out + ' ' + sent).trim()
        if (out.length >= 90) break
      }
      if (out.length > limit + 60) out = sentences[0].trim()
      if (out.length > limit + 60) continue
      return out.replace(/:+$/, '').trimEnd()
    }
  }
  return ''
}

export type CaseBrief = { problem: string; evidence: string; solution: string; result: string }

export function caseBrief(c: CaseView): CaseBrief {
  const r = c.metric_rows[0]
  const result = r ? (r[0] + ' ' + r[1]).trim() : ''
  return {
    problem: firstText(c.id, ['problem', 'briefing']),
    evidence: firstText(c.id, ['evidence', 'analysis']),
    solution: firstText(c.id, ['solution', 'strategy']),
    result: result || firstText(c.id, ['outcomes', 'report'], 120),
  }
}

/** Case number (1, 2, 3...) of every case listed on the Works page. */
function caseNumbers(): Map<number, number> {
  const rows = useDb().select({ id: schema.caseStudy.id }).from(schema.caseStudy)
    .where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.show_on_works, true)))
    .orderBy(asc(schema.caseStudy.works_order), asc(schema.caseStudy.id)).all()
  return new Map(rows.map((r, i) => [r.id, i + 1]))
}

/** A case on the board: the case plus its number, short brief, picture and (later) its pin position. */
export type WallCase = CaseView & { no: number; brief: Partial<CaseBrief>; shot: string; x?: number; y?: number; tilt?: number; clue?: string }

/** Every published case ticked "show on board", for the homepage investigation board. */
export function wallCases(): WallCase[] {
  const nums = caseNumbers()
  const rows = useDb().select().from(schema.caseStudy)
    .where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.show_on_board, true)))
    .orderBy(asc(schema.caseStudy.order), asc(schema.caseStudy.id)).all()
  const cases = withCaseHelpers(rows) as WallCase[]
  for (const c of cases) {
    if (!nums.has(c.id)) nums.set(c.id, Math.max(0, ...nums.values()) + 1)
    c.no = nums.get(c.id)!
    c.brief = c.has_page ? caseBrief(c) : {}
    c.shot = c.card_image_src || c.works_image_src || c.cover_src
  }
  cases.sort((a, b) => (Number(!a.has_page) - Number(!b.has_page)) || a.no - b.no)
  return cases
}

// Designed spots on the 1440 x 1180 board: [group position, case positions]. Groups are named in admin.
const BOARD_SPOTS: [[number, number], [number, number][]][] = [
  // left side: columns at x 125 / 345 / 535, right side: 905 / 1110 / 1315; rows every 230 down to 1045. The investigator sits in the middle (720, 500).
  [[535, 355], [[125, 125], [345, 125], [125, 355], [345, 355], [535, 125]]],
  [[905, 355], [[1110, 125], [1315, 125], [1110, 355], [1315, 355], [905, 125]]],
  [[535, 585], [[125, 585], [345, 585]]],
  [[535, 815], [[125, 815], [345, 815]]],
  [[905, 585], [[1110, 585], [1315, 585]]],
  [[905, 815], [[1110, 815], [1315, 815]]],
  [[905, 1045], [[1110, 1045], [1315, 1045]]],
  [[535, 1045], [[345, 1045], [125, 1045]]],
]
const BOARD_HEIGHT = 1180
const BOARD_ROW = 230
const OVERFLOW_COLUMNS = [130, 366, 602, 838, 1074, 1310]

const categorySet = (g: { categories: string }) => new Set(g.categories.split(',').map((c) => c.trim().toLowerCase()).filter(Boolean))
const catKey = (c: WallCase) => (c.category || '').trim().toLowerCase()

function enabledGroups() {
  return useDb().select().from(schema.boardGroup).where(eq(schema.boardGroup.enabled, true))
    .orderBy(asc(schema.boardGroup.order), asc(schema.boardGroup.id)).all()
}

/** [group name, cases] in admin order; unclaimed categories go to the catch-all group. */
function groupCases(wall: WallCase[]): [string, WallCase[]][] {
  const groups = enabledGroups().map((g) => ({ name: g.name, set: categorySet(g) }))
  const claimed = new Set<string>()
  for (const g of groups) g.set.forEach((x) => claimed.add(x))
  const out: [string, WallCase[]][] = []
  let caught = false
  for (const g of groups) {
    let members: WallCase[]
    if (g.set.size) members = wall.filter((c) => g.set.has(catKey(c)))
    else if (!caught) { members = wall.filter((c) => !claimed.has(catKey(c))); caught = true }
    else members = []
    out.push([g.name, members])
  }
  if (!caught) out.push(['Other work', wall.filter((c) => !claimed.has(catKey(c)))])
  return wall.length ? out.filter(([, m]) => m.length) : []
}

function pin(c: WallCase, i: number, x: number, y: number) {
  c.x = x
  c.y = y
  c.tilt = [-2.5, 1.8, -1.2, 2.6, -1.8][(c.no + i) % 5]
  const m = c.metric_rows[0]
  c.clue = m ? (m[0] + ' ' + m[1]).trim() : ''
}

export type BoardLead = { name: string; x: number; y: number; cases: WallCase[] }

/** The first groups use the designed spots. Anything beyond them is pinned in rows added underneath, and the board grows to fit. */
export function crimeBoard(wall: WallCase[]): { leads: BoardLead[]; height: number } {
  const named = groupCases(wall)
  // keep each group at its designed place even when an earlier group is empty
  const order = enabledGroups().map((g) => g.name)
  const leads: BoardLead[] = []
  let spare: WallCase[] = []
  const extraGroups: [string, WallCase[]][] = []
  for (const [name, members] of named) {
    const found = order.indexOf(name)
    const index = found >= 0 ? found : order.length
    if (index < BOARD_SPOTS.length) {
      const [hub, slots] = BOARD_SPOTS[index]
      members.slice(0, slots.length).forEach((c, i) => pin(c, i, slots[i][0], slots[i][1]))
      leads.push({ name, x: hub[0], y: hub[1], cases: members })
      spare = spare.concat(members.slice(slots.length))
    } else extraGroups.push([name, members])
  }

  const rows = (cases: WallCase[], top: number) => {
    cases.forEach((c, i) => {
      const row = Math.floor(i / OVERFLOW_COLUMNS.length)
      const column = i % OVERFLOW_COLUMNS.length
      pin(c, i, OVERFLOW_COLUMNS[column], top + row * BOARD_ROW + Math.floor(BOARD_ROW / 2))
    })
    return top + Math.ceil(cases.length / OVERFLOW_COLUMNS.length) * BOARD_ROW
  }

  let height = rows(spare, BOARD_HEIGHT)
  for (const [name, members] of extraGroups) {
    leads.push({ name, x: 720, y: height + 40, cases: members })
    height = rows(members, height + 80)
  }
  return { leads, height }
}

/** Real pictures filed in a case, to pin beside it as supporting evidence. */
export function exhibits(caseId: number, n = 2): { src: string; stage: string }[] {
  const labels = new Map(BOARD_STAGES)
  const blocks = useDb().select().from(schema.contentBlock)
    .where(and(eq(schema.contentBlock.case_study_id, String(caseId)), eq(schema.contentBlock.enabled, true),
      inArray(schema.contentBlock.stage, ['evidence', 'problem', 'strategy', 'solution'])))
    .orderBy(asc(schema.contentBlock.order), asc(schema.contentBlock.id)).all()
  const out: { src: string; stage: string }[] = []
  for (const b of blocks) {
    const image = b.image ? mediaUrl(b.image) : b.image_url
    const srcs = image ? [image]
      : b.block_type === 'gallery' ? itemRows(b.items).filter((r) => r[0] && /^(\/|http)/.test(r[0])).map((r) => r[0]) : []
    for (const s of srcs) {
      if (s && out.length < n) { out.push({ src: s, stage: labels.get(b.stage) || '' }); break }
    }
    if (out.length >= n) break
  }
  return out
}
