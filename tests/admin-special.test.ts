import { describe, it, expect } from 'vitest'
import { buildTraffic, trafficChart, pyRound, cleanDays, isoDay, addDays } from '../server/utils/analyticsData'
import { nextOrders, fillFilterGroup, passwordProblem, pageStatus, checkField, checkFields, PROJECT_FIELDS } from '../server/utils/projectForm'
import { checkSettings, whatsappTestProblem, digitsOnly } from '../server/utils/settingsForm'
import { feedAddress, feedCandidates, tidy, niceTag, readFeed, freeSlug } from '../server/utils/medium'

describe('analytics', () => {
  it('rounds halves to even like Python', () => {
    expect([0.5, 1.5, 2.5, -0.5, 2.4, 2.6].map(pyRound)).toEqual([0, 2, 2, 0, 2, 3])
  })
  it('only allows 7, 30 or 90 days', () => {
    expect([cleanDays('7'), cleanDays('90'), cleanDays('5'), cleanDays(undefined)]).toEqual([7, 90, 30, 30])
  })
  it('draws the chart path', () => {
    const c = trafficChart([0, 10, 5], 720, 200, 8)
    expect(c.max).toBe(10)
    expect(c.line).toBe('M8.0,192.0 L364.0,8.0 L720.0,100.0'.replace('720.0', '712.0').replace('364.0', '360.0'))
    expect(c.area.endsWith('Z')).toBe(true)
    expect(trafficChart([]).line).toBe('')
    expect(trafficChart([0, 0]).max).toBe(1)
  })
  it('builds the numbers', () => {
    const today = new Date(2026, 11, 20)
    const perDay: Record<string, number> = { [isoDay(today)]: 6, [isoDay(addDays(today, -1))]: 4 }
    const t = buildTraffic({ days: 7, today, perDay, previousTotal: 8, pages: [{ path: '/', n: 6 }, { path: '/x/', n: 3 }], sources: [{ source: '', n: 5 }],
      devices: { desktop: 8, mobile: 2 }, titles: { '/': 'Home' }, messages: 2 })
    expect(t.total).toBe(10)
    expect(t.change).toBe(25)
    expect(t.best_day).toBe(6)
    expect(t.average).toBe(1)
    expect(t.labels).toEqual(['14 Dec', '17 Dec', '20 Dec'])
    expect(t.pages[0]).toEqual({ label: ['Home', '/'], n: 6, pct: 100, share: 60 })
    expect(t.pages[1]!.label).toEqual(['/x/', '/x/'])
    expect(t.sources[0]!.label[0]).toBe('Direct')
    expect(t.devices.map((d) => d.pct)).toEqual([80, 20, 0])
    expect(t.series).toHaveLength(7)
  })
  it('has no change when nothing came before', () => {
    const t = buildTraffic({ days: 7, today: new Date(2026, 0, 7), perDay: {}, previousTotal: 0, pages: [], sources: [], devices: {}, titles: {}, messages: 0 })
    expect(t.change).toBeNull()
    expect(t.total).toBe(0)
  })
})

describe('project rules', () => {
  it('puts a new project after the existing ones', () => {
    expect(nextOrders({}, { order: 127, works_order: 12 })).toEqual({ order: 128, works_order: 13 })
    expect(nextOrders({ order: 5 }, { order: 127, works_order: null })).toEqual({ order: 5, works_order: 0 })
    expect(nextOrders({}, { order: null, works_order: null })).toEqual({ order: 0, works_order: 0 })
  })
  it('fills filter_group from the category', () => {
    const others = [{ category: 'AgriTech', filter_group: 'agritech', order: 3 }, { category: 'Other', filter_group: '', order: 1 }]
    expect(fillFilterGroup('agritech', '', others)).toBe('agritech')
    expect(fillFilterGroup('Smart City', '', others)).toBe('smart-city')
    expect(fillFilterGroup('Other', '', others)).toBe('other')
    expect(fillFilterGroup('GovTech', 'mine', others)).toBe('mine')
    expect(fillFilterGroup('', '', others)).toBe('')
  })
  it('asks for a password when access is password', () => {
    expect(passwordProblem({ access: 'password' }, '')).not.toBe('')
    expect(passwordProblem({ access: 'password', new_password: 'x' }, '')).toBe('')
    expect(passwordProblem({ access: 'password' }, 'hash')).toBe('')
    expect(passwordProblem({ access: 'public' }, '')).toBe('')
  })
  it('reports page status', () => {
    const full = { tagline: 'a', my_role: 'b', metrics: 'c', decisions: 'd' }
    expect(pageStatus(3, full)).toBe('Ready to publish.')
    expect(pageStatus(1, { ...full, metrics: '' })).toBe('Not ready: only 1 content block(s), no metrics.')
  })
  it('validates fields', () => {
    const slug = PROJECT_FIELDS.find((x) => x.name === 'slug')!
    expect(checkField(slug, 'good-slug_1')).toBe('')
    expect(checkField(slug, 'bad slug')).not.toBe('')
    expect(checkField(slug, '')).toBe('This field is required.')
    const url = PROJECT_FIELDS.find((x) => x.name === 'external_url')!
    expect(checkField(url, '')).toBe('')
    expect(checkField(url, 'nope')).not.toBe('')
    expect(checkField(url, 'https://a.com/x')).toBe('')
    const errors = checkFields(PROJECT_FIELDS, { title: '', slug: 'a', card_description: 'x', access: 'weird' })
    expect(Object.keys(errors).sort()).toEqual(['access', 'title'])
  })
})

describe('settings rules', () => {
  const ok: Record<string, any> = {}
  it('accepts only #rrggbb colours', () => {
    const base = { site_name: 'a', job_title: 'b', logo_url: 'c', favicon_url: 'd', site_url: 'e', font_heading: 'Inter', font_body: 'Inter', font_serif: 'Lora', font_label: 'DM Mono',
      color_accent: '#d9b84a', color_background: '#0b0c0e', color_text: '#ebe7dc', color_paper: '#e9e1cf', hero_title: 'a', hero_subtitle: 'a', hero_description: 'a',
      stat_1_number: '1', stat_1_label: 'a', stat_2_number: '1', stat_2_label: 'a', stat_3_number: '1', stat_3_label: 'a', stat_4_number: '1', stat_4_label: 'a',
      resume_url: '/r.pdf', linkedin_url: 'https://l.com', instagram_url: 'https://i.com', behance_url: 'https://b.com', featured_projects_title: 'a', featured_projects_description: 'a',
      footer_text: 'a', contact_email: 'a@b.co', seo_title: 'a', seo_description: 'a', share_image_url: '/s.png' }
    expect(checkSettings({ ...base, ...ok })).toEqual({})
    expect(Object.keys(checkSettings({ ...base, color_accent: 'red', font_body: 'Comic Sans', contact_email: 'nope' })).sort()).toEqual(['color_accent', 'contact_email', 'font_body'])
  })
  it('decides what the WhatsApp test does', () => {
    expect(whatsappTestProblem('', 'k')).toContain('not configured')
    expect(whatsappTestProblem('+91 98', ' ')).toContain('API Key is missing')
    expect(whatsappTestProblem('+91 98', 'k')).toBeNull()
    expect(digitsOnly('+91 98-76')).toBe('919876')
  })
})

describe('medium import', () => {
  it('builds the feed address', () => {
    expect(feedAddress('@me')).toBe('https://medium.com/feed/@me')
    expect(feedAddress('me')).toBe('https://medium.com/feed/@me')
    expect(feedAddress('https://medium.com/@me/')).toBe('https://medium.com/feed/@me')
    expect(feedAddress('https://medium.com/feed/x')).toBe('https://medium.com/feed/x')
    expect(feedAddress(' ')).toBe('')
    expect(feedAddress('https://medium.com/@me?source=user_profile---------0-------')).toBe('https://medium.com/feed/@me')
    expect(feedAddress('https://medium.com/@me/about')).toBe('https://medium.com/feed/@me')
    expect(feedCandidates('https://me.medium.com/')).toEqual(['https://me.medium.com/feed', 'https://medium.com/feed/@me'])
    expect(feedCandidates('my-publication')).toEqual(['https://medium.com/feed/@my-publication', 'https://medium.com/feed/my-publication'])
  })
  it('tidies markup and tags', () => {
    expect(tidy('<h3>Hi</h3><p><strong>Big idea:</strong></p>')).toBe('<h2>Hi</h2><h2>Big idea</h2>')
    expect(tidy('<figure><img src="a.png"/></figure><p>x</p>', 'a.png')).toBe('<p>x</p>')
    expect(niceTag('ux-design')).toBe('UX design')
  })
  it('reads a feed', () => {
    const xml = '<rss><channel><item><title>Hello &amp; bye</title><link>https://medium.com/p/1?source=rss</link><pubDate>Mon, 02 Mar 2026 10:00:00 GMT</pubDate>'
      + '<category>ux-design</category><content:encoded><![CDATA[<p>Body text</p><img src="https://cdn/x.png"><img src="https://medium.com/_/stat?x=1">]]></content:encoded></item></channel></rss>'
    const [p] = readFeed(xml)
    expect(p).toMatchObject({ title: 'Hello & bye', link: 'https://medium.com/p/1', image: 'https://cdn/x.png', tags: 'UX design', date: '2026-03-02', summary: 'Body text' })
    expect(p!.html).not.toContain('_/stat')
    expect(() => readFeed('<html></html>')).toThrow()
  })
  it('finds a free slug', () => {
    expect(freeSlug('My Post', new Set())).toBe('my-post')
    expect(freeSlug('My Post', new Set(['my-post', 'my-post-2']))).toBe('my-post-3')
    expect(freeSlug('!!!', new Set())).toBe('post')
  })
})
