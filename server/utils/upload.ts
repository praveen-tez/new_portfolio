// Works out what kind of picture some bytes are, without trusting the file name or the browser's claim.

export type Detected = { ok: true; ext: 'png' | 'jpg' | 'webp' | 'gif' | 'svg' } | { ok: false; error: string }

const startsWith = (b: Uint8Array, bytes: number[], at = 0) => bytes.every((v, i) => b[at + i] === v)

// anything in an SVG that could run code or load other things
const UNSAFE_SVG = /<script|<foreignObject|<iframe|<embed|<object|<!ENTITY|<!DOCTYPE[^>]*\[|javascript:|data:text\/html|\son[a-z]+\s*=|<\w+[^>]*\s(?:xlink:)?href\s*=\s*["']?\s*(?!#|data:image\/)[a-z]+:/i

export function detectImage(data: Uint8Array): Detected {
  if (data.length < 12) return { ok: false, error: 'That file is empty or too small to be a picture.' }
  if (startsWith(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ok: true, ext: 'png' }
  if (startsWith(data, [0xff, 0xd8, 0xff])) return { ok: true, ext: 'jpg' }
  if (startsWith(data, [0x47, 0x49, 0x46, 0x38])) return { ok: true, ext: 'gif' }
  if (startsWith(data, [0x52, 0x49, 0x46, 0x46]) && startsWith(data, [0x57, 0x45, 0x42, 0x50], 8)) return { ok: true, ext: 'webp' }
  const head = new TextDecoder('utf-8', { fatal: false }).decode(data.subarray(0, 2048)).replace(/^\u{feff}/u, '').trimStart()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(head)) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data)
    if (UNSAFE_SVG.test(text)) return { ok: false, error: 'That SVG contains scripts or links that are not allowed. Export it again as a plain picture.' }
    return { ok: true, ext: 'svg' }
  }
  return { ok: false, error: 'Only pictures are allowed: PNG, JPG, WebP, GIF or SVG.' }
}
