// The About page editor: the top of the page, the page's own wording, and counts for the lists that have their own screens.
import { asc, eq, inArray, sql } from 'drizzle-orm'

const GROUPS = ['About page', 'About']
const nice = (k: string) => k.replace(/^ui\./, '').replace(/[._]/g, ' ').replace(/^./, (c) => c.toUpperCase())

export default defineEventHandler(() => {
  const db = useDb()
  const profile = db.select().from(schema.aboutProfile).orderBy(asc(schema.aboutProfile.id)).get() || null
  const texts = db.select().from(schema.siteText).where(inArray(schema.siteText.group, GROUPS)).all()
    .map((r) => ({ key: r.key, group: r.group, label: r.label && r.label !== r.key ? r.label : nice(r.key), value: r.value }))
  const kind = (k: string) => db.select({ n: sql<number>`count(*)` }).from(schema.timelineEntry).where(eq(schema.timelineEntry.kind, k)).get()?.n || 0
  return {
    profile: profile ? { id: profile.id, heading: profile.heading, body: profile.body, quote: profile.quote, photo_url: profile.photo ? '/media/' + String(profile.photo).replace(/^\/+/, '') : profile.photo_url } : null,
    texts,
    counts: {
      sections: db.select({ n: sql<number>`count(*)` }).from(schema.aboutSection).get()?.n || 0,
      experience: kind('experience'), education: kind('education'), certification: kind('certification'),
    },
  }
})
