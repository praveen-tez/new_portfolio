// Any page made in admin, plus the built-in about / thank-you / coming-soon pages (port of page_detail_view).
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const preview = 'preview' in getQuery(event)
  const builtIn = ['about', 'skills', 'works', 'thank-you', 'coming-soon']
  const cms = getCmsPage(slug)
  const notFound = () => createError({ statusCode: 404, statusMessage: 'Page not found' })
  if (!cms) {
    // Known slugs that may not be created in the database yet show the "coming soon" page.
    if (['blogs', 'terms-and-conditions', 'hackathons'].includes(slug)) return { kind: 'coming-soon' }
    if (!builtIn.includes(slug)) throw notFound()
  }
  if (pageHidden(cms?.page, await visitorIsAdmin(event), preview)) throw notFound()
  if (slug === 'about') return { kind: 'about', page: cms?.page ?? null, ...getAbout() }
  if (slug === 'thank-you') return { kind: 'thank-you' }
  if (slug === 'coming-soon') return { kind: 'coming-soon' }
  return { kind: 'dynamic', page: cms?.page ?? null, blocks: cms?.blocks ?? [] }
})
