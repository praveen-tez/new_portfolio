// The Pages screen: built-in pages and the pages you made yourself (admin_site.pages_view / pages_list).
import { asc } from 'drizzle-orm'
import { BUILT_IN_PAGES } from '../../../utils/hubs'

export default defineEventHandler(() => ({
  title: 'Pages',
  intro: 'Every page on your website. Open one to change what is on it, or add a new page of your own.',
  built_in: BUILT_IN_PAGES,
  own: useDb().select().from(schema.page).orderBy(asc(schema.page.title)).all()
    .map((p) => ({ id: p.id, title: p.title, path: `/${p.slug}/`, published: p.is_published })),
}))
