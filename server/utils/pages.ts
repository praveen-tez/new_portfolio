// Data for the Works, Products, About and CMS pages (port of works_view, products_view, page_detail_view,
// _hidden, method_steps and _about_dossier_context from the old views.py).
import { and, asc, eq, like } from 'drizzle-orm'
import { withCaseHelpers } from './caseStudy'
import { caseBrief, BOARD_STAGES } from './board'
import { itemRows, mediaUrl, rich, escapeHtml, slugify } from './text'

const METHOD_STEPS: Record<string, string> = {
  briefing: 'Understand the request, the people and the stakes.',
  evidence: 'Gather research, data and what users actually do.',
  problem: 'Name the real problem, not the first symptom.',
  analysis: 'Look for patterns across the evidence.',
  findings: 'State what the evidence proves.',
  strategy: 'Form a hypothesis and a design direction.',
  solution: 'Design the flows, screens and system.',
  validation: 'Prototype and test it with users.',
  report: 'Hand over the final, documented solution.',
  outcomes: 'Measure results and record what I learned.',
}

/** The five questions shown on the home and about pages (text can be edited in Site texts as "method.<stage>"). */
export function methodSteps() {
  const edited = new Map(useDb().select().from(schema.siteText).where(like(schema.siteText.key, 'method.%')).all().map((t) => [t.key, t.value]))
  return BOARD_STAGES.filter(([key]) => ['briefing', 'evidence', 'solution', 'validation', 'outcomes'].includes(key)).map(([k, label], i) => ({ n: i + 1, label, text: edited.get('method.' + k) || METHOD_STEPS[k] || '' }))
}

/** Signed-in admin? (the owner may preview pages that are switched off) */
export async function visitorIsAdmin(event: any): Promise<boolean> {
  const session = await getUserSession(event)
  return !!session?.user
}

/** A page switched off in admin is gone for everyone. The owner can still look with ?preview. */
export const pageHidden = (page: { is_published: boolean } | undefined, staff: boolean, preview: boolean) =>
  !!page && !page.is_published && !(staff && preview)

export const pageBySlug = (slug: string) => useDb().select().from(schema.page).where(eq(schema.page.slug, slug)).get()

export function getWorks() {
  const rows = useDb().select().from(schema.caseStudy)
    .where(and(eq(schema.caseStudy.is_published, true), eq(schema.caseStudy.show_on_works, true)))
    .orderBy(asc(schema.caseStudy.works_order), asc(schema.caseStudy.id)).all()
  const projects = withCaseHelpers(rows).map((p, i) => {
    const outcome = p.metric_rows[0] || null // (value, label, how) only when the admin filled it in
    return { ...p, case_no: String(i + 1).padStart(3, '0'), brief: p.has_page ? caseBrief(p) : {}, outcome }
  })
  const counts: Record<string, number> = {}
  const order: [string, string][] = []
  for (const p of projects) {
    if (p.filter_group) {
      counts[p.filter_group] = (counts[p.filter_group] || 0) + 1
      if (!order.some((f) => f[0] === p.filter_group)) order.push([p.filter_group, p.category || p.filter_group.replace(/(^|[^A-Za-z])([a-z])/g, (_m, a, b) => a + b.toUpperCase())])
    }
  }
  const filters = order.map(([k, label]) => [k, label, counts[k]] as [string, string, number])
  return {
    projects, filters, total: projects.length,
    hero_stats: [[projects.length, 'Case files'], [projects.filter((p) => p.external_url).length, 'Live links'], [filters.length, 'Industries']] as [number, string][],
  }
}

const STATUS_LABELS: Record<string, string> = { live: 'Live', beta: 'Beta', building: 'In development', archived: 'Archived' }
const KIND_LABELS: Record<string, string> = { web: 'Web app', mobile: 'Mobile app', tool: 'Tool / Plugin', other: 'Other' }

export function getProducts() {
  const db = useDb()
  const rows = db.select().from(schema.product).where(eq(schema.product.enabled, true)).orderBy(asc(schema.product.order), asc(schema.product.name)).all()
  const products = rows.map((p) => {
    const cs = p.case_study_id ? db.select({ slug: schema.caseStudy.slug }).from(schema.caseStudy).where(eq(schema.caseStudy.id, Number(p.case_study_id))).get() : undefined
    return {
      ...p,
      kind_label: KIND_LABELS[p.kind] ?? p.kind,
      status_label: STATUS_LABELS[p.status] ?? p.status,
      tech_list: p.tech.split(',').map((t) => t.trim()).filter(Boolean),
      case_study_slug: cs?.slug || '',
    }
  })
  const live = products.filter((p) => p.status === 'live').length
  const building = products.filter((p) => p.status === 'building' || p.status === 'beta').length
  return { products, hero_stats: [[products.length, 'Products'], [live, 'Live now'], [building, 'Beta or in development']] as [number, string][] }
}

/** Python's str.title(): a letter after a non-letter is capitalised, every other letter lowercased. */
function pyTitle(s: string) {
  let prev = false
  let out = ''
  for (const ch of s) {
    const cased = ch.toLowerCase() !== ch.toUpperCase()
    out += cased ? (prev ? ch.toLowerCase() : ch.toUpperCase()) : ch
    prev = cased
  }
  return out
}

const withRich = <T extends { description: string }>(e: T) => ({ ...e, description_rich: rich(e.description) })

/** Everything the About dossier shows, built from real admin data. */
function aboutDossier() {
  const db = useDb()
  const practice: string[] = []
  const seen = new Set<string>()
  for (const line of db.select().from(schema.tickerLine).where(and(eq(schema.tickerLine.enabled, true), eq(schema.tickerLine.style, 'secondary'))).orderBy(asc(schema.tickerLine.order)).all()) {
    for (const part of line.text.split('|')) {
      const item = pyTitle(part.trim()).replaceAll('Ux ', 'UX ').replaceAll('Ui ', 'UI ')
      if (item && !seen.has(item.toLowerCase())) { seen.add(item.toLowerCase()); practice.push(item) }
    }
  }
  const industries: string[] = []
  const seenInd = new Set<string>()
  const cases = withCaseHelpers(db.select().from(schema.caseStudy).where(eq(schema.caseStudy.is_published, true)).orderBy(asc(schema.caseStudy.works_order), asc(schema.caseStudy.id)).all())
  for (const c of cases) {
    for (const part of (c.category || '').split('/')) {
      const item = part.trim()
      if (item && !seenInd.has(item.toLowerCase()) && item.toLowerCase() !== 'freelance') { seenInd.add(item.toLowerCase()); industries.push(item) }
    }
  }
  const entries = db.select().from(schema.timelineEntry).where(eq(schema.timelineEntry.enabled, true)).orderBy(asc(schema.timelineEntry.kind), asc(schema.timelineEntry.order), asc(schema.timelineEntry.id)).all()
  return {
    method_steps: methodSteps(),
    about_practice: practice,
    about_industries: industries,
    about_cases: cases.filter((c) => c.has_page && c.show_on_works).slice(0, 6),
    about_experience: entries.filter((e) => e.kind === 'experience').map(withRich),
    about_education: entries.filter((e) => e.kind === 'education').map(withRich),
    about_certifications: entries.filter((e) => e.kind === 'certification').map(withRich),
  }
}

/** Data for the About page: profile, sections with their activities, and the dossier lists. */
export function getAbout() {
  const db = useDb()
  const profile = db.select().from(schema.aboutProfile).orderBy(asc(schema.aboutProfile.id)).get()
  const about = {
    heading: profile?.heading ?? 'Hello 👋 <br> I am Teja Praveen Alamanda',
    body: profile?.body ?? '',
    quote: profile?.quote ?? '',
    photo_src: profile?.photo ? mediaUrl(profile.photo) : profile?.photo_url ?? '/assets/mine/raw.webp',
  }
  const acts = db.select().from(schema.aboutActivity).where(eq(schema.aboutActivity.enabled, true)).orderBy(asc(schema.aboutActivity.order)).all()
  const about_sections = db.select().from(schema.aboutSection).where(eq(schema.aboutSection.enabled, true)).orderBy(asc(schema.aboutSection.order)).all().map((s) => ({
    ...s,
    live_activities: acts.filter((a) => a.section_id === String(s.id)).map((a) => ({
      ...a,
      body_rich: rich(a.body),
      image_list: (a.images || '').split(/\r?\n/).filter((l) => l.trim()).map((l) => {
        const i = l.indexOf('|')
        return (i < 0 ? [l.trim(), ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]) as [string, string]
      }),
    })),
  }))
  return { about, about_body_rich: rich(about.body), about_quote_rich: rich(about.quote), about_sections, ...aboutDossier() }
}

/** A CMS page and its enabled content blocks (with image sources and table rows ready). */
export function getCmsPage(slug: string) {
  const db = useDb()
  const page = pageBySlug(slug)
  if (!page) return null
  const blocks = db.select().from(schema.contentBlock).where(eq(schema.contentBlock.page_id, String(page.id)))
    .orderBy(asc(schema.contentBlock.order), asc(schema.contentBlock.id)).all()
    .filter((b) => b.enabled)
    .map((b) => {
      const rows = itemRows(b.items)
      return {
        ...b,
        anchor_id: b.anchor || slugify(b.nav_label || b.heading || `section-${b.id}`),
        image_src: b.image ? mediaUrl(b.image) : b.image_url,
        image2_src: b.image2 ? mediaUrl(b.image2) : b.image2_url,
        rows,
        rows_rich: rows.map((r) => r.map((c) => rich(c))),
        body_rich: rich(b.body),
        quote_html: rich(b.body) + (b.caption ? `<cite>${escapeHtml(b.caption)}</cite>` : ''),
      }
    })
  return { page: { ...page, content_rich: rich(page.content) }, blocks }
}
