// Reading and saving projects (case studies) for the admin. Uses the rules in projectForm.ts.
import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { PROJECT_FIELDS, BLOCK_FIELDS, checkFields, nextOrders, fillFilterGroup, passwordProblem, pageStatus, type Errors } from './projectForm'
import { withCaseHelpers } from './caseStudy'

const cs = () => schema.caseStudy
const cb = () => schema.contentBlock

/** Columns that hold nothing as NULL (not as empty text) in the old database. */
const NULLABLE = new Set(['card_image', 'cover_image', 'works_image', 'card_image_url', 'cover_image_url', 'prototype_link', 'website_link', 'overview', 'role_and_timeline',
  'problem_statement', 'challenges', 'goals', 'research', 'approach_and_ia', 'wireframes', 'visual_design', 'testing_and_impact', 'conclusion_and_learnings'])
const IMAGE_COLUMNS = new Set(['card_image', 'cover_image', 'works_image'])

export function badRequest(errors: Errors, message = 'Please correct the errors below.'): never {
  throw createError({ statusCode: 422, statusMessage: message, data: { errors } })
}

export function projectId(event: any): number {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id < 1) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return id
}

export function loadProject(id: number) {
  const row = useDb().select().from(cs()).where(eq(cs().id, id)).get()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  return row
}

/** A project as the editor needs it: all editable fields, no password hash, the content blocks, and the status line. */
export function projectForEditor(id: number) {
  const row = loadProject(id)
  const blocks = useDb().select().from(cb()).where(eq(cb().case_study_id, String(id))).orderBy(asc(cb().order), asc(cb().id)).all()
  const values: Record<string, any> = {}
  for (const f of PROJECT_FIELDS) if (!f.readonly && f.name in row) values[f.name] = (row as any)[f.name] ?? ''
  values.new_password = ''
  values.clear_password = false
  const [view] = withCaseHelpers([row])
  const enabled = blocks.filter((b) => b.enabled).length
  return {
    id, values, blocks, has_password: !!row.password_hash, card_link: view!.card_link,
    page_status: pageStatus(enabled, row), card_image_src: view!.card_image_src, title: row.title,
  }
}

/** Turn the values typed in the form into what the table stores. */
function toColumns(values: Record<string, any>, fields = PROJECT_FIELDS) {
  const out: Record<string, any> = {}
  for (const f of fields) {
    if (f.readonly || f.type === 'password' || f.name === 'clear_password' || !(f.name in values)) continue
    let v = values[f.name]
    if (f.type === 'bool') v = !!v
    else if (f.type === 'number') v = Math.trunc(Number(v) || 0)
    else {
      v = v == null ? '' : String(v)
      if (f.type !== 'textarea') v = v.trim()
      if (v === '' && NULLABLE.has(f.name)) v = null
    }
    out[f.name] = v
  }
  return out
}

/** Validate a block coming from the editor and return the columns to store. */
function blockColumns(raw: Record<string, any>, index: number, errors: Errors) {
  checkFields(BLOCK_FIELDS, raw, errors, `blocks.${index}.`)
  const out = toColumns(raw, BLOCK_FIELDS)
  for (const name of ['image', 'image2']) if (out[name] === '') out[name] = null
  return out
}

/** Save a project: add (id null) or change. Returns the id. */
export function saveProject(id: number | null, body: Record<string, any>): number {
  const db = useDb()
  const values = body.values || {}
  const errors: Errors = {}
  checkFields(PROJECT_FIELDS, values, errors)
  const existing = id ? loadProject(id) : null

  // The slug must be unique
  const slug = String(values.slug || '').trim()
  if (slug) {
    const clash = db.select({ id: cs().id }).from(cs()).where(eq(cs().slug, slug)).get()
    if (clash && clash.id !== id) (errors.slug ||= []).push('Project with this Slug already exists.')
  }
  const pw = passwordProblem({ access: values.access, new_password: values.new_password, clear_password: values.clear_password }, existing?.password_hash || '')
  if (pw) (errors.new_password ||= []).push(pw)

  const blocks: Record<string, any>[] = Array.isArray(body.blocks) ? body.blocks : []
  const blockRows = blocks.map((b, i) => ({ id: Number.isInteger(b.id) ? (b.id as number) : null, cols: blockColumns(b, i, errors) }))
  if (Object.keys(errors).length) badRequest(errors)

  const cols = toColumns(values)
  const others = db.select({ category: cs().category, filter_group: cs().filter_group, order: cs().order }).from(cs()).all()

  // Password: set, change or remove
  if (values.clear_password) { cols.password_hash = ''; cols.access = 'public' }
  else if (values.new_password) cols.password_hash = hashAdminPassword(String(values.new_password))

  if (!id) {
    const top = db.select({ order: sql<number | null>`max(${cs().order})`, works_order: sql<number | null>`max(${cs().works_order})` }).from(cs()).get()
    Object.assign(cols, nextOrders(cols, { order: top?.order ?? null, works_order: top?.works_order ?? null }))
  }
  cols.filter_group = fillFilterGroup(cols.category ?? existing?.category ?? '', cols.filter_group ?? existing?.filter_group ?? '', others)

  for (const name of IMAGE_COLUMNS) if (name in cols && cols[name] === '') cols[name] = null

  let savedId = id
  if (id) db.update(cs()).set(cols).where(eq(cs().id, id)).run()
  else savedId = Number(db.insert(cs()).values(cols as any).returning({ id: cs().id }).get().id)

  // Content blocks: the list sent is the full list; anything missing is deleted
  const owner = String(savedId)
  const keep = new Set(blockRows.filter((b) => b.id).map((b) => b.id!))
  const have = db.select({ id: cb().id }).from(cb()).where(eq(cb().case_study_id, owner)).all()
  for (const b of have) if (!keep.has(b.id)) db.delete(cb()).where(eq(cb().id, b.id)).run()
  for (const b of blockRows) {
    if (b.id && have.some((h) => h.id === b.id)) db.update(cb()).set(b.cols).where(and(eq(cb().id, b.id), eq(cb().case_study_id, owner))).run()
    else db.insert(cb()).values({ ...b.cols, case_study_id: owner, page_id: null } as any).run()
  }
  return savedId!
}

