// Which pictures to show under a form field (port of the old admin-previews.js).
// Pure functions, so they can be unit-tested.

const PICTURE = /\.(png|jpe?g|webp|gif|svg|avif|bmp|ico)(\?.*)?$/i
const PATH_FIELD = /(image\d*|photo|icon|logo)_url$/ // card_image_url, image2_url, photo_url, icon_url ...
const LIST_FIELD = /(^|-)(items|images)$/ // one "path | caption" per line

export interface Preview { src: string; note?: string }

/** A path typed without a leading slash is taken from the site root. */
export function address(value: string): string {
  const v = value.trim()
  if (!v) return ''
  return /^(https?:|blob:|data:|\/)/i.test(v) ? v : '/' + v
}

export const isPicture = (v: string) => PICTURE.test(v.trim())

/**
 * @param name   the field name
 * @param type   the field type
 * @param value  the field value
 * @param values all values of the form (to find the matching *_url path of an upload field)
 */
export function previewsFor(name: string, type: string, value: unknown, values: Record<string, unknown> = {}): Preview[] {
  const text = typeof value === 'string' ? value : ''
  if (type === 'image') {
    if (text) return isPicture(text) ? [{ src: '/media/' + text, note: 'Saved upload' }] : []
    const path = values[name + '_url']
    // nothing uploaded: show the picture supplied by the path field instead
    if (typeof path === 'string' && path.trim()) return [{ src: address(path), note: 'In use now, set by the path field' }]
    return []
  }
  if (type === 'textarea') {
    if (!LIST_FIELD.test(name)) return []
    return text.split('\n').map((line) => line.split('|')[0]!.trim()).filter((p) => PICTURE.test(p)).map((p) => ({ src: address(p) }))
  }
  if (type !== 'text' && type !== 'url') return []
  const v = text.trim()
  return v && (PATH_FIELD.test(name) || PICTURE.test(v)) ? [{ src: address(v), note: 'From this address' }] : []
}
