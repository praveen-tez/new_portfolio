// One page's editable wording, grouped into the sections defined in utils/pageEditors.ts.
import { asc, inArray } from 'drizzle-orm'
import { PAGE_EDITORS } from '../../../utils/pageEditors'

const nice = (k: string) => k.replace(/^ui\./, '').replace(/[._]/g, ' ').replace(/^./, (c) => c.toUpperCase())

export default defineEventHandler((event) => {
  const page = PAGE_EDITORS[String(getRouterParam(event, 'slug'))]
  if (!page) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  const keys = page.sections.flatMap((s) => s.keys)
  const rows = useDb().select().from(schema.siteText).where(inArray(schema.siteText.key, keys)).all()
  const byKey = new Map(rows.map((r) => [r.key, r]))
  const settingsRow = page.settings ? useDb().select().from(schema.siteSettings).orderBy(asc(schema.siteSettings.id)).get() as Record<string, any> | undefined : undefined
  return {
    settingsTitle: page.settingsTitle || 'Settings',
    settings: (page.settings || []).map((f) => ({ ...f, value: String(settingsRow?.[f.name] ?? '') })),
    title: page.title, path: page.path, intro: page.intro, links: page.links,
    sections: page.sections.map((s) => ({
      title: s.title, hint: s.hint || '',
      items: s.keys.filter((k) => byKey.has(k)).map((k) => { const r = byKey.get(k)!; return { key: k, label: r.label && r.label !== k ? r.label : nice(k), value: r.value } }),
    })).filter((s) => s.items.length),
  }
})
