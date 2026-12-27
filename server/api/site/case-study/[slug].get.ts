// Data for /case-studies/<slug>/ (port of case_study_detail_view). Returns either the locked card or the full report.
import { and, asc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const staff = await isStaff(event)
  const c = findCase(slug, staff)
  if (!c) throw createError({ statusCode: 404, statusMessage: 'Page not found' })

  const lock = await readLock(event)
  if (c.is_protected && !staff && !lock.unlocked.includes(c.id)) {
    return { locked: true as const, title: c.title }
  }

  const blocks = loadBlocks(c.id)
  const sections = buildSections(c, blocks)
  const dupDecisions = sections.some((x) => (x.label || '').toLowerCase().includes('decision'))
  const dupReflection = sections.some((x) => (x.label || '').toLowerCase().includes('reflect'))
  const stages = buildStages(c, sections, dupDecisions, dupReflection)
  // These reports distinguish proposed evaluation from measured results.
  if (['charantra', 'boss-jobs', 'ascenra', 'sufal-bangla'].includes(slug)) {
    for (const stage of stages) {
      if (stage.key === 'outcomes') stage.name = 'What I’d test next'
      if (stage.key === 'solution') stage.name = 'Design scope and walkthrough'
      if (stage.key === 'report') stage.name = 'Development'
    }
  }
  for (const stage of stages) {
    if (stage.key === 'analysis' && stage.items.some(item => item.b.block_type === 'personas')) {
      stage.name = 'User personas'
    }
  }
  const ordered = useDb().select({ id: schema.caseStudy.id, slug: schema.caseStudy.slug, title: schema.caseStudy.title }).from(schema.caseStudy)
    .where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.show_on_works, true)))
    .orderBy(asc(schema.caseStudy.works_order), asc(schema.caseStudy.id)).all()
  const idx = ordered.findIndex((x) => x.id === c.id)
  const caseNo = idx >= 0 ? idx + 1 : null
  const nextCase = caseNo && ordered.length > 1 ? ordered[caseNo % ordered.length] : null
  const nodes = caseBoard(stages).map((n) => ({ ...n, text: truncateChars(n.text, 110) }))

  return {
    locked: false as const,
    case_study: c,
    stages,
    accessibility_html: rich(c.accessibility_notes),
    reflection_html: rich(c.reflection),
    board_nodes: nodes,
    case_no: caseNo,
    next_case: nextCase,
    preview: !c.is_published,
  }
})
