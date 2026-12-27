// The generic create / read / update / delete engine behind /api/admin/r/<resource>.
// Everything is driven by the definitions in ./resources.ts, so adding a table is a few lines there, not new code.
import { and, asc, count, desc, eq, inArray, like, or, sql } from 'drizzle-orm'
import { useDb } from '../utils/db'
import { adminFail } from '../utils/admin'
import { resources, type ResourceDef, type FieldDef } from './resources'
import { tables, hooks, optionSources } from './registry'
import { cleanInput, labelFor, labelOf, type Errors } from './validate'

type Row = Record<string, any>
export const PER_PAGE = 25
/** rows per page: only 10, 25, 50 or 100 are accepted, anything else falls back to the default */
export const pageSize = (v: unknown, fallback: number) => ([10, 25, 50, 100].includes(Number(v)) ? Number(v) : fallback)

export function getDef(key: string): ResourceDef {
  const def = Object.prototype.hasOwnProperty.call(resources, key) ? resources[key] : undefined
  if (!def || !tables[key]) throw adminFail(404, 'Unknown resource.')
  return def
}
export const getTable = (key: string) => tables[key]
const hookFor = (key: string) => hooks[key] ?? {}
const col = (key: string, name: string) => {
  const c = tables[key][name]
  if (!c) throw adminFail(400, `Unknown column ${name}.`)
  return c
}

/** Turn a stored row into what the browser gets: no hidden columns, plus display values and __label. */
export function present(def: ResourceDef, row: Row): Row {
  const h = hookFor(def.key)
  const out: Row = { ...row }
  for (const name of h.hide ?? []) delete out[name]
  const decorated = h.decorate ? h.decorate(out) : out
  decorated.__label = labelFor(def.labelTemplate, row, def.fields, def.labelMax)
  return decorated
}

const toBool = (v: string) => ['true', '1', 'on', 'yes'].includes(v.toLowerCase())

function filterValue(def: ResourceDef, name: string, raw: string): unknown {
  const f = def.fields.find((x) => x.name === name)
  return f?.type === 'bool' ? toBool(raw) : raw
}

/** Sort order from "?sort=-order,name" (only known columns), or the resource's default. */
function orderBy(def: ResourceDef, sort?: string) {
  const wanted = (sort ? sort.split(',') : def.list.ordering ?? ['id']).map((s) => s.trim()).filter(Boolean)
  const out: any[] = []
  for (const item of wanted) {
    const desc_ = item.startsWith('-')
    const name = desc_ ? item.slice(1) : item
    const column = tables[def.key][name]
    if (column) out.push(desc_ ? desc(column) : asc(column))
  }
  if (!out.length) out.push(asc(tables[def.key].id))
  return out
}

export function listRows(def: ResourceDef, query: Record<string, any>) {
  const db = useDb()
  const table = tables[def.key]
  const conds: any[] = []
  const q = String(query.q ?? '').trim()
  if (q && def.list.search?.length) {
    // % and _ are searched literally, like the standard icontains
    const pattern = '%' + q.replace(/[\\%_]/g, (m) => '\\' + m) + '%'
    conds.push(or(...def.list.search.map((name) => sql`${col(def.key, name)} LIKE ${pattern} ESCAPE '\\'`)))
  }
  for (const name of def.list.filters ?? []) {
    const raw = query['f.' + name]
    if (raw !== undefined && raw !== '') conds.push(eq(col(def.key, name), filterValue(def, name, String(raw)) as any))
  }
  const where = conds.length ? and(...conds) : undefined
  const total = db.select({ n: count() }).from(table).where(where).get()?.n ?? 0
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1)
  const per = pageSize(query.per_page, PER_PAGE)
  const all = query.all === '1' || query.all === 'true'
  let rows = db.select().from(table).where(where).orderBy(...orderBy(def, query.sort)).$dynamic()
  if (!all) rows = rows.limit(per).offset((page - 1) * per)
  const items = (rows.all() as Row[]).map((r) => present(def, r))
  // values for filters that have no fixed choices (e.g. the "group" of a site text)
  const facets: Record<string, string[]> = {}
  for (const name of def.list.filters ?? []) {
    const f = def.fields.find((x) => x.name === name)
    if (!f || f.choices || f.type === 'bool') continue
    facets[name] = db.selectDistinct({ v: col(def.key, name) }).from(table).orderBy(col(def.key, name)).all().map((r: any) => String(r.v))
  }
  return { items, total, page, pages: all ? 1 : Math.max(1, Math.ceil(total / per)), per_page: all ? Math.max(total, 1) : per, facets }
}

export function findRow(def: ResourceDef, id: number): Row | undefined {
  if (!Number.isInteger(id)) return undefined
  return useDb().select().from(tables[def.key]).where(eq(tables[def.key].id, id)).get() as Row | undefined
}

/** A row with its inline children under their keys (e.g. page.blocks). */
export function getRow(def: ResourceDef, id: number): Row {
  const row = findRow(def, id)
  if (!row) throw adminFail(404, 'Not found.')
  const out = present(def, row)
  for (const inline of def.inlines ?? []) {
    const child = getDef(inline.resource)
    out[inline.key] = (useDb().select().from(tables[child.key]).where(eq(col(child.key, inline.fk), String(id)))
      .orderBy(...orderBy(child)).all() as Row[]).map((r) => present(child, r))
  }
  return out
}

/** Does another row already use this value of a unique field? */
function uniqueErrors(def: ResourceDef, data: Row, ownId?: number): Errors {
  const errors: Errors = {}
  for (const f of def.fields.filter((x) => x.unique && data[x.name] !== undefined)) {
    const rows = useDb().select({ id: tables[def.key].id }).from(tables[def.key]).where(eq(col(def.key, f.name), data[f.name])).all() as Row[]
    if (rows.some((r) => r.id !== ownId)) errors[f.name] = [`${def.name} with this ${labelOf(f)} already exists.`]
  }
  return errors
}

const fail = (errors: Errors, message = 'Please correct the errors below.') => adminFail(422, message, errors)

interface InlineItem { id?: number; _delete?: boolean; data?: Row }

/** Validate the inline arrays in a body (before anything is written). */
function checkInlines(def: ResourceDef, body: Row, parentId?: number): { items: Record<string, InlineItem[]>; errors: Errors } {
  const items: Record<string, InlineItem[]> = {}
  const errors: Errors = {}
  for (const inline of def.inlines ?? []) {
    const list = body[inline.key]
    if (list === undefined) continue
    if (!Array.isArray(list) || list.length > 500) { errors[inline.key] = ['Send a list of rows.']; continue }
    const child = getDef(inline.resource)
    items[inline.key] = []
    list.forEach((raw: Row, i: number) => {
      if (!raw || typeof raw !== 'object') return
      const id = raw.id === undefined || raw.id === null ? undefined : Number(raw.id)
      if (raw._delete) {
        if (id !== undefined) items[inline.key]!.push({ id, _delete: true })
        return
      }
      // an existing row may be edited partially, a new one needs everything
      const res = cleanInput(child.fields, raw, { partial: id !== undefined })
      if (!res.ok) {
        for (const [name, msgs] of Object.entries(res.errors)) errors[`${inline.key}.${i}.${name}`] = msgs
        return
      }
      if (id !== undefined) {
        const current = findRow(child, id)
        if (!current || String(current[inline.fk]) !== String(parentId)) { errors[`${inline.key}.${i}._form`] = ['This row does not belong here.']; return }
      }
      items[inline.key]!.push({ id, data: res.data })
    })
  }
  return { items, errors }
}

export function createRow(def: ResourceDef, body: Row): Row {
  if (def.noAdd) throw adminFail(403, 'Adding is not allowed here.')
  const db = useDb()
  const h = hookFor(def.key)
  if (def.singleton && db.select({ n: count() }).from(tables[def.key]).get()!.n > 0) throw adminFail(403, 'There can be only one.')
  const res = cleanInput(def.fields, body)
  const inl = checkInlines(def, body)
  const errors: Errors = { ...(res.ok ? {} : res.errors), ...inl.errors }
  if (res.ok) Object.assign(errors, uniqueErrors(def, res.data))
  if (Object.keys(errors).length) throw fail(errors)
  const data = (res as { ok: true; data: Row }).data
  h.beforeCreate?.(data)
  if (tables[def.key].uploaded_at && !data.uploaded_at) data.uploaded_at = new Date().toISOString()
  if (h.fixedId) data.id = h.fixedId
  let id = 0
  db.transaction((tx: any) => {
    const r = tx.insert(tables[def.key]).values(data).run()
    id = h.fixedId ?? Number(r.lastInsertRowid)
    writeInlinesWith(tx, def, id, inl.items)
  })
  return getRow(def, id)
}

// Save the inline rows (add / edit / delete) inside the same transaction as the parent.
function writeInlinesWith(tx: any, def: ResourceDef, parentId: number, items: Record<string, InlineItem[]>) {
  for (const inline of def.inlines ?? []) {
    const child = getDef(inline.resource)
    for (const it of items[inline.key] ?? []) {
      if (it._delete) {
        const current = findRow(child, it.id!)
        if (current && String(current[inline.fk]) === String(parentId)) tx.delete(tables[child.key]).where(eq(tables[child.key].id, it.id!)).run()
      } else if (it.id !== undefined) {
        if (Object.keys(it.data!).length) tx.update(tables[child.key]).set(it.data!).where(eq(tables[child.key].id, it.id)).run()
      } else {
        tx.insert(tables[child.key]).values({ ...it.data!, [inline.fk]: String(parentId) }).run()
      }
    }
  }
}

export function updateRow(def: ResourceDef, id: number, body: Row, userId = 0): Row {
  const current = findRow(def, id)
  if (!current) throw adminFail(404, 'Not found.')
  const res = cleanInput(def.fields, body, { partial: true })
  const inl = checkInlines(def, body, id)
  const errors: Errors = { ...(res.ok ? {} : res.errors), ...inl.errors }
  if (res.ok) Object.assign(errors, uniqueErrors(def, res.data, id))
  if (Object.keys(errors).length) throw fail(errors)
  const data = (res as { ok: true; data: Row }).data
  hookFor(def.key).beforeUpdate?.(data, current, { userId })
  useDb().transaction((tx: any) => {
    if (Object.keys(data).length) tx.update(tables[def.key]).set(data).where(eq(tables[def.key].id, id)).run()
    writeInlinesWith(tx, def, id, inl.items)
  })
  return getRow(def, id)
}

/** Delete one row (and its inline children). Guards in registry.ts can refuse. */
export function removeRow(def: ResourceDef, id: number, userId = 0) {
  if (def.noDelete) throw adminFail(403, 'Deleting is not allowed here.')
  const row = findRow(def, id)
  if (!row) throw adminFail(404, 'Not found.')
  const total = useDb().select({ n: count() }).from(tables[def.key]).get()!.n
  hookFor(def.key).beforeDelete?.(row, { userId, count: total })
  useDb().transaction((tx: any) => {
    for (const inline of def.inlines ?? []) {
      const child = getDef(inline.resource)
      tx.delete(tables[child.key]).where(eq(col(child.key, inline.fk), String(id))).run()
    }
    tx.delete(tables[def.key]).where(eq(tables[def.key].id, id)).run()
  })
}

/** Save a drag-and-drop order: the ids in their new sequence get order 10, 20, 30... */
export function reorderRows(def: ResourceDef, ids: unknown) {
  if (!def.fields.some((f) => f.name === 'order')) throw adminFail(400, 'This list has no order.')
  if (!Array.isArray(ids) || ids.length > 1000 || !ids.every((i) => Number.isInteger(i))) throw adminFail(400, 'Send { ids: [..] }.')
  useDb().transaction((tx: any) => {
    ids.forEach((id: number, i: number) => tx.update(tables[def.key]).set({ order: i + 1 }).where(eq(tables[def.key].id, id)).run())
  })
}

/** Flip (or set) a yes/no field. */
export function toggleField(def: ResourceDef, id: number, field: string, value?: unknown): Row {
  const f = def.fields.find((x) => x.name === field)
  if (!f || f.type !== 'bool' || f.readonly) throw adminFail(400, 'That field cannot be switched.')
  const current = findRow(def, id)
  if (!current) throw adminFail(404, 'Not found.')
  const next = typeof value === 'boolean' ? value : !current[field]
  return updateRow(def, id, { [field]: next })
}

/** standard bulk actions: delete the selected rows, or set fields on them. */
export function bulk(def: ResourceDef, action: string, ids: unknown, userId = 0): { done: number } {
  if (!Array.isArray(ids) || !ids.length || ids.length > 1000 || !ids.every((i) => Number.isInteger(i))) throw adminFail(400, 'Select at least one row.')
  if (action === 'delete') {
    if (def.noDelete) throw adminFail(403, 'Deleting is not allowed here.')
    for (const id of ids as number[]) removeRow(def, id, userId)
    return { done: ids.length }
  }
  const act = def.actions?.find((a) => a.key === action)
  if (!act) throw adminFail(400, 'Unknown action.')
  const res = cleanInput(def.fields, act.set, { partial: true })
  if (!res.ok) throw adminFail(400, 'Bad action.')
  useDb().update(tables[def.key]).set(res.data).where(inArray(tables[def.key].id, ids as number[])).run()
  return { done: ids.length }
}

export function optionsFor(key: string): { value: string; label: string }[] {
  const src = optionSources[key]
  if (!src) throw adminFail(404, 'Unknown options.')
  return (useDb().select({ id: src.table.id, label: src.table[src.label] }).from(src.table).orderBy(asc(src.table[src.order]), asc(src.table.id)).all() as Row[])
    .map((r) => ({ value: String(r.id), label: String(r.label ?? '') }))
}
