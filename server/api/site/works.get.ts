// Works page data. 404 when the "works" page is switched off (the owner can look with ?preview).
export default defineEventHandler(async (event) => {
  const preview = 'preview' in getQuery(event)
  if (pageHidden(pageBySlug('works'), await visitorIsAdmin(event), preview)) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return getWorks()
})
