// /robots.txt: the sitemap address comes from the site settings
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'content-type', 'text/plain')
  const s = await getSettings()
  return 'User-agent: *\nAllow: /\nDisallow: /admin/\n' + (s.site_url ? 'Sitemap: ' + s.site_url.replace(/\/$/, '') + '/sitemap.xml\n' : '')
})
