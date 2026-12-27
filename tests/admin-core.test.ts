import { describe, it, expect } from 'vitest'
import { resources, placeForPath, parentOf } from '../server/admin/resources'
import { buildSchema, cleanInput, defaultsFor, labelFor, slugifyText, normalizeValue } from '../server/admin/validate'
import { previewsFor, address } from '../app/utils/adminPreview'
import { detectImage } from '../server/utils/upload'
import { throttleKey, throttleBlocked, throttleFail, throttleReset } from '../server/utils/admin'
import * as schema from '../server/db/schema'
import { getTableColumns } from 'drizzle-orm'

const tableOf: Record<string, any> = {
  mobilenavigationlink: schema.mobileNavigationLink, navitem: schema.navItem, sociallink: schema.socialLink, sitesection: schema.siteSection,
  stat: schema.stat, tickerline: schema.tickerLine, valuecard: schema.valueCard, clientlogo: schema.clientLogo, testimonial: schema.testimonial,
  boardgroup: schema.boardGroup, product: schema.product, page: schema.page, contentblock: schema.contentBlock, sitetext: schema.siteText,
  mediaasset: schema.mediaAsset, blogpost: schema.blogPost, aboutprofile: schema.aboutProfile, aboutsection: schema.aboutSection,
  aboutactivity: schema.aboutActivity, timelineentry: schema.timelineEntry, user: schema.user,
}

describe('resource definitions', () => {
  it('every field is a real column of its table (or the write-only password)', () => {
    for (const def of Object.values(resources)) {
      const cols = Object.keys(getTableColumns(tableOf[def.key]))
      for (const f of def.fields) expect(cols, def.key + '.' + f.name).toContain(f.name)
      for (const c of def.list.columns) expect([...cols, 'copy_url', 'on_medium', 'on_linkedin'], def.key + ' column ' + c).toContain(c)
    }
  })
  it('fieldset rows only name existing fields', () => {
    for (const def of Object.values(resources)) {
      const names = def.fields.map((f) => f.name)
      for (const s of [...(def.fieldsets ?? []), ...(def.inlineFieldsets ?? [])]) for (const n of s.rows.flat()) expect(names, def.key + '.' + n).toContain(n)
    }
  })
  it('inlines point at real resources and foreign keys', () => {
    for (const def of Object.values(resources)) for (const i of def.inlines ?? []) {
      expect(resources[i.resource]?.inlineOnly).toBe(true)
      expect(Object.keys(getTableColumns(tableOf[i.resource]))).toContain(i.fk)
    }
  })
  it('knows which menu item a URL belongs to', () => {
    expect(placeForPath('/admin/')).toBe('dashboard')
    expect(placeForPath('/admin/r/navitem/3/')).toBe('global')
    expect(placeForPath('/admin/r/page/')).toBe('pages')
    expect(placeForPath('/admin/projects/new/')).toBe('projects')
    expect(parentOf(resources.navitem!)).toEqual({ label: 'Settings', to: '/admin/settings/' })
  })
})

describe('validation', () => {
  const fields = resources.page!.fields
  it('fills defaults for a new row', () => {
    const d = defaultsFor(fields)
    expect(d.is_published).toBe(true)
    expect(d.heading).toBeNull()
    expect(d.menu).toBe('')
  })
  it('requires required fields and trims text', () => {
    const r = cleanInput(fields, { title: '  ', slug: 'ok', content: 'x' })
    expect(r.ok).toBe(false)
    expect((r as any).errors.title).toEqual(['This field is required.'])
    const ok = cleanInput(fields, { title: '  Hi  ', slug: 'hi', content: 'x' })
    expect(ok.ok && ok.data.title).toBe('Hi')
  })
  it('checks length, slug, url and choices with the previous site wording', () => {
    expect((cleanInput(resources.stat!.fields, { value: 'x'.repeat(21), label: 'a' }) as any).errors.value[0]).toBe('Ensure this value has at most 20 characters (it has 21).')
    expect((cleanInput(fields, { title: 't', slug: 'not valid!', content: 'c' }) as any).errors.slug[0]).toContain('slug')
    expect((cleanInput(resources.sociallink!.fields, { name: 'n', url: 'nope' }) as any).errors.url).toEqual(['Enter a valid URL.'])
    expect((cleanInput(fields, { title: 't', slug: 's', content: 'c', menu: 'sideways' }) as any).errors.menu[0]).toContain('Select a valid choice')
  })
  it('partial updates only check the keys sent', () => {
    expect(cleanInput(fields, { is_published: false }, { partial: true })).toEqual({ ok: true, data: { is_published: false } })
    expect(cleanInput(fields, { title: '' }, { partial: true }).ok).toBe(false)
  })
  it('turns empty strings into null where the column allows it, and "on" into true', () => {
    const r = cleanInput(fields, { title: 't', slug: 's', content: 'c', heading: '', quote: '  ' })
    expect(r.ok && r.data.heading).toBeNull()
    expect(r.ok && r.data.quote).toBeNull()
    expect(normalizeValue({ name: 'a', type: 'bool' }, 'on')).toBe(true)
    expect(normalizeValue({ name: 'a', type: 'number' }, '7')).toBe(7)
  })
  it('rejects a non-whole number and ignores unknown keys', () => {
    expect((cleanInput(resources.stat!.fields, { value: 'a', label: 'b', order: 1.5 }) as any).errors.order).toEqual(['Enter a whole number.'])
    const r = cleanInput(resources.stat!.fields, { value: 'a', label: 'b', evil: 'x', id: 99 })
    expect(r.ok && 'evil' in r.data).toBe(false)
    expect(r.ok && 'id' in r.data).toBe(false)
  })
  it('never saves read-only fields', () => {
    const r = cleanInput(resources.sitetext!.fields, { value: 'v', key: 'hacked', label: 'x' })
    expect(r.ok && Object.keys(r.data)).toEqual(['value'])
  })
  it('colour fields need #rrggbb', () => {
    const s = buildSchema([{ name: 'c', type: 'color' }])
    expect(s.safeParse({ c: '#d9b84a' }).success).toBe(true)
    expect(s.safeParse({ c: 'red' }).success).toBe(false)
  })
  it('user passwords need 8 characters when given', () => {
    expect(cleanInput(resources.user!.fields, { username: 'a', password: 'short' }).ok).toBe(false)
    expect(cleanInput(resources.user!.fields, { username: 'a', password: '' }).ok).toBe(true)
  })
})

describe('labels and slugs', () => {
  it('fills label templates and shows choice names', () => {
    expect(labelFor('{value} {label}', { value: '10M+', label: 'Users' }, [])).toBe('10M+ Users')
    expect(labelFor('{location}: {label}', { location: 'footer', label: 'Works' }, resources.navitem!.fields)).toBe('Footer links: Works')
    expect(labelFor('{block_type}: {nav_label|heading|id}', { block_type: 'text', nav_label: '', heading: '', id: 4 }, resources.contentblock!.fields)).toBe('Text section (heading + rich text): 4')
    expect(labelFor('{text}', { text: 'a'.repeat(60) }, [], 40)).toHaveLength(40)
  })
  it('slugifies like the previous site', () => {
    expect(slugifyText('Dark Patterns in UX!')).toBe('dark-patterns-in-ux')
    expect(slugifyText('  Café  au lait ')).toBe('cafe-au-lait')
  })
})

describe('picture previews', () => {
  it('shows an upload, or falls back to the path field', () => {
    expect(previewsFor('photo', 'image', 'about/a.png')).toEqual([{ src: '/media/about/a.png', note: 'Saved upload' }])
    expect(previewsFor('photo', 'image', null, { photo_url: 'assets/x.webp' })[0]!.src).toBe('/assets/x.webp')
    expect(previewsFor('photo', 'image', null, { photo_url: '' })).toEqual([])
  })
  it('shows pictures for path fields and one-per-line lists', () => {
    expect(previewsFor('card_image_url', 'text', '/assets/a.png')).toHaveLength(1)
    expect(previewsFor('title', 'text', 'hello')).toEqual([])
    expect(previewsFor('images', 'textarea', '/a.png | alt\nnot a picture\n/b.jpg')).toHaveLength(2)
    expect(address(' foo/bar.png ')).toBe('/foo/bar.png')
    expect(address('https://x.y/z.png')).toBe('https://x.y/z.png')
  })
})

describe('upload sniffing', () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  it('detects pictures by content', () => {
    expect(detectImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toEqual({ ok: true, ext: 'png' })
    expect(detectImage(bytes(0xff, 0xd8, 0xff))).toEqual({ ok: true, ext: 'jpg' })
    expect(detectImage(bytes(0x47, 0x49, 0x46, 0x38))).toEqual({ ok: true, ext: 'gif' })
  })
  it('accepts plain SVG, refuses scripted SVG and non-pictures', () => {
    const enc = (s: string) => new TextEncoder().encode(s)
    expect(detectImage(enc('<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>')).ok).toBe(true)
    expect(detectImage(enc('<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>')).ok).toBe(false)
    expect(detectImage(enc('<svg onload="x()"></svg>')).ok).toBe(false)
    expect(detectImage(enc('<html><body>hello world</body></html>')).ok).toBe(false)
  })
})

describe('login throttle', () => {
  it('blocks after 8 failures and forgets after the window or a success', () => {
    const k = throttleKey('1.2.3.4', 'Someone')
    const t0 = 1_000_000
    for (let i = 0; i < 7; i++) throttleFail(k, t0)
    expect(throttleBlocked(k, t0)).toBe(false)
    throttleFail(k, t0)
    expect(throttleBlocked(k, t0 + 1000)).toBe(true)
    expect(throttleBlocked(k, t0 + 11 * 60 * 1000)).toBe(false)
    for (let i = 0; i < 8; i++) throttleFail(k, t0)
    throttleReset(k)
    expect(throttleBlocked(k, t0)).toBe(false)
  })
})
