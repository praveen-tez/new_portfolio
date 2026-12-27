// Small pure helpers shared by the server and the browser (no Zod, so the browser bundle stays small).
import type { FieldDef } from './resources'

/** Fields the user may write (read-only ones are shown but never saved). */
export const writable = (fields: FieldDef[]) => fields.filter((f) => !f.readonly)

export const labelOf = (f: Pick<FieldDef, 'name' | 'label'>) => {
  const raw = f.label ?? f.name.replace(/_/g, ' ')
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

/** The value a field starts with on the "Add" form. */
export function defaultsFor(fields: FieldDef[]): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const f of writable(fields)) {
    if (f.default !== undefined) out[f.name] = f.default
    else if (f.type === 'bool') out[f.name] = false
    else if (f.type === 'number') out[f.name] = 0
    else if (f.type === 'image' || f.nullable) out[f.name] = null
    else if (f.type === 'date') out[f.name] = new Date().toISOString().slice(0, 10)
    else if (f.type === 'select' && f.choices?.length && f.required) out[f.name] = f.choices[0]![0]
    else out[f.name] = ''
  }
  return out
}

/** Clean one raw value into the type the field stores (trim text, '' to null where allowed, "on" to true...). */
export function normalizeValue(f: FieldDef, raw: unknown): unknown {
  const type = f.type ?? 'text'
  if (type === 'bool') {
    if (typeof raw === 'string') return ['true', 'on', '1', 'yes'].includes(raw.toLowerCase())
    return !!raw
  }
  if (type === 'number') {
    if (typeof raw === 'string') return raw.trim() === '' ? raw : Number(raw)
    return raw
  }
  if (raw === undefined || raw === null) return type === 'image' || f.nullable ? null : ''
  if (typeof raw !== 'string') return raw
  const v = type === 'password' ? raw : raw.trim()
  if (v === '' && (type === 'image' || f.nullable)) return null
  return v
}

/** Fill a row label such as '{value} {label}'. {a|b|id} uses the first one that is not empty. Choice values show their friendly name. */
export function labelFor(template: string, row: Record<string, unknown>, fields: FieldDef[], max?: number): string {
  const text = template.replace(/\{([\w|]+)\}/g, (_m, names: string) => {
    for (const name of names.split('|')) {
      const v = row[name]
      if (v === null || v === undefined || v === '') continue
      const hit = fields.find((x) => x.name === name)?.choices?.find(([val]) => val === v)
      return hit ? hit[1] : String(v)
    }
    return ''
  }).replace(/^[:\s]+/, '').replace(/[:\s]+$/, '')
  return max && text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text
}

/** Same slug rules as the standard slugify (used to auto-fill slug fields while typing). */
export function slugifyText(value: string): string {
  return value.normalize('NFKD').replace(/[^\x00-\x7F]/g, '').toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[-\s]+/g, '-').replace(/^[-_]+|[-_]+$/g, '')
}
