// Products page data. 404 when the "products" page is switched off.
export default defineEventHandler(async (event) => {
  const preview = 'preview' in getQuery(event)
  if (pageHidden(pageBySlug('products'), await visitorIsAdmin(event), preview)) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  return getProducts()
})
