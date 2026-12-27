// Which page of the portfolio shows a given admin record. null = nothing to preview.
const HOME = '/'
const ABOUT = '/about/'
const MAP: Record<string, string | ((row: any) => string | null)> = {
  blogpost: (r) => (r.slug ? '/blog/' + r.slug + '/' + (r.is_published ? '' : '?preview=1') : null),
  product: '/products/',
  testimonial: HOME + '#witness',
  stat: HOME, tickerline: HOME, valuecard: HOME, clientlogo: HOME, sitesection: HOME, boardgroup: HOME,
  navitem: HOME, mobilenavigationlink: HOME, sociallink: HOME,
  aboutprofile: ABOUT, aboutsection: ABOUT, aboutactivity: ABOUT, timelineentry: ABOUT,
  page: (r) => (r.slug ? '/' + String(r.slug).replace(/^\/|\/$/g, '') + '/' : null),
}
export function previewUrlFor(key: string, row: any): string | null {
  const m = MAP[key]
  return typeof m === 'function' ? m(row) : m ?? null
}
