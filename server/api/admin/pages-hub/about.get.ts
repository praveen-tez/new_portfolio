// The About page screen: its blocks, top to bottom (admin_site.about_view).
import { asc, sql } from 'drizzle-orm'

export default defineEventHandler(() => {
  const db = useDb()
  const profile = db.select({ id: schema.aboutProfile.id }).from(schema.aboutProfile).get()
  return {
    title: 'About page',
    intro: 'The sections of your About page, top to bottom. Drag to reorder, edit or remove them, or add a new one.',
    view_url: '/about/',
    profile_id: profile?.id ?? null,
    timeline_count: db.select({ n: sql<number>`count(*)` }).from(schema.timelineEntry).get()?.n || 0,
    sections: db.select().from(schema.aboutSection).orderBy(asc(schema.aboutSection.order)).all()
      .map((x) => ({ id: x.id, name: x.heading, what: x.subtitle || 'A block on the About page.', on: x.enabled })),
  }
})
