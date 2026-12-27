// Every picture on the public site gets alt text. An alt written in the admin (or in a template) is always kept;
// only images with no alt at all are filled in: a readable name taken from the file name, or an empty alt
// (meaning "decorative") for icons, shapes and pictures that sit inside a link that already has text.
const WORDS_SKIP = /^(img|image|images|photo|pic|screenshot|final|new|copy|untitled|dsc|\d+)$/i

function humanise(src: string): string {
  const file = decodeURIComponent(src.split('?')[0]!.split('/').pop() || '').replace(/\.[a-z0-9]+$/i, '')
  const words = file.replace(/[_\-+.]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').split(/\s+/).filter((w) => w && !WORDS_SKIP.test(w))
  const text = words.join(' ').trim()
  return text.length >= 3 ? text.charAt(0).toUpperCase() + text.slice(1) : ''
}

function altFor(tag: string, src: string): string {
  if (/\baria-hidden="true"/.test(tag) || /\brole="presentation"/.test(tag)) return ''
  if (/clients?_logos?\//i.test(src)) return 'Client logo'
  if (/\.svg(\?|$)/i.test(src) && /(icon|shape|bg|pattern|divider)/i.test(src)) return ''
  if (/(^|\/)(icons?|shapes?|bg|backgrounds?|patterns?)\//i.test(src)) return ''
  return humanise(src)
}

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('render:response', (response, { event }) => {
    if (typeof response.body !== 'string' || event.path.startsWith('/admin') || event.path.startsWith('/api')) return
    if (!String(response.headers?.['content-type'] ?? '').includes('text/html')) return
    response.body = response.body.replace(/<img\b[^>]*>/gi, (tag) => {
      if (/\salt\s*=/.test(tag)) return tag
      const src = /\ssrc="([^"]*)"/.exec(tag)?.[1] ?? ''
      return tag.replace(/<img\b/i, '<img alt="' + altFor(tag, src).replace(/"/g, '&quot;') + '"')
    })
  })
})
