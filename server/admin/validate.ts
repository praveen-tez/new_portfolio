// Turns field definitions into Zod validation, the same on the server and (if wanted) in the browser.
// Messages copy the standard wording so the admin reads the same as before.
import { z } from 'zod'
import type { FieldDef } from './resources'
import { writable, normalizeValue, defaultsFor } from './fields'

export * from './fields'

const URL_RE = /^(https?|ftp):\/\/[^\s/$.?#][^\s]*$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_RE = /^[-a-zA-Z0-9_]+$/
const COLOR_RE = /^#[0-9a-fA-F]{6}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const REQUIRED = 'This field is required.'

function fieldSchema(f: FieldDef): z.ZodType {
  const type = f.type ?? 'text'
  const nullable = f.nullable || type === 'image'
  if (type === 'bool') return z.boolean({ message: 'Enter true or false.' })
  if (type === 'number') {
    return z.number({ message: 'Enter a whole number.' }).int('Enter a whole number.').superRefine((n, ctx) => {
      if (f.max !== undefined && n > f.max) ctx.addIssue({ code: 'custom', message: `Ensure this value is less than or equal to ${f.max}.` })
      if (f.min !== undefined && n < f.min) ctx.addIssue({ code: 'custom', message: `Ensure this value is greater than or equal to ${f.min}.` })
    })
  }
  const base = z.string({ message: 'Enter text.' }).superRefine((s, ctx) => {
    const bad = (message: string) => ctx.addIssue({ code: 'custom', message })
    if (s === '') {
      if (f.required) bad(REQUIRED)
      return
    }
    if (f.max !== undefined && s.length > f.max) return bad(`Ensure this value has at most ${f.max} characters (it has ${s.length}).`)
    if (type === 'url' && !URL_RE.test(s)) return bad('Enter a valid URL.')
    if (type === 'email' && !EMAIL_RE.test(s)) return bad('Enter a valid email address.')
    if (type === 'slug' && !SLUG_RE.test(s)) return bad('Enter a valid “slug” consisting of letters, numbers, underscores or hyphens.')
    if (type === 'color' && !COLOR_RE.test(s)) return bad('Pick a color with the color box.')
    if (type === 'date' && (!DATE_RE.test(s) || Number.isNaN(Date.parse(s)))) return bad('Enter a valid date.')
    if (type === 'select' && f.choices && !f.choices.some(([v]) => v === s)) return bad(`Select a valid choice. ${s} is not one of the available choices.`)
    if (type === 'password' && s.length < 8) return bad('This password is too short. It must contain at least 8 characters.')
  })
  return nullable ? base.nullable() : base
}

/** A Zod object for the writable fields. `partial` = only the keys that are present get checked (used for PATCH). */
export function buildSchema(fields: FieldDef[], opts: { partial?: boolean } = {}) {
  const shape: Record<string, z.ZodType> = {}
  for (const f of writable(fields)) shape[f.name] = opts.partial ? fieldSchema(f).optional() : fieldSchema(f)
  return z.object(shape)
}

export type Errors = Record<string, string[]>

/**
 * Normalise and validate a request body.
 * On create, missing fields take their defaults. On partial updates, only the keys sent are checked.
 */
export function cleanInput(fields: FieldDef[], body: Record<string, unknown>, opts: { partial?: boolean } = {}):
  { ok: true; data: Record<string, unknown> } | { ok: false; errors: Errors } {
  const src: Record<string, unknown> = {}
  const base = opts.partial ? {} : defaultsFor(fields)
  for (const f of writable(fields)) {
    if (Object.prototype.hasOwnProperty.call(body, f.name)) src[f.name] = normalizeValue(f, body[f.name])
    else if (!opts.partial) src[f.name] = base[f.name]
  }
  const parsed = buildSchema(fields, opts).safeParse(src)
  if (parsed.success) return { ok: true, data: parsed.data as Record<string, unknown> }
  const errors: Errors = {}
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? '_form')
    ;(errors[key] ??= []).push(issue.message)
  }
  return { ok: false, errors }
}

