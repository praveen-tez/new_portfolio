// Data for /blog/<slug>/ (port of blog_detail_view)
import { escapeHtml } from '../../../utils/text'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const ordered = visiblePosts('preview' in getQuery(event) && await isStaff(event)) // a draft opens only from the admin preview
  const i = ordered.findIndex((p) => p.slug === slug)
  if (i < 0) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  const post = ordered[i]
  const safe = (u: string) => (/^https?:\/\//i.test(u) ? escapeHtml(u) : '')
  const here = getRequestURL(event).origin + '/blog/' + slug + '/'
  const share = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(here)
  const me = connectedAccounts()
  const links = [
    safe(post.linkedin_url) ? `<a href="${safe(post.linkedin_url)}" target="_blank" rel="noopener">Discuss on LinkedIn</a>` : '',
    safe(post.medium_url) ? `Also on <a href="${safe(post.medium_url)}" target="_blank" rel="noopener">Medium</a>` : '',
    post.is_published ? `<a href="${escapeHtml(share)}" target="_blank" rel="noopener">Share on LinkedIn</a>` : '',
    !safe(post.linkedin_url) && safe(me.linkedin) ? `<a href="${safe(me.linkedin)}" target="_blank" rel="noopener">Follow on LinkedIn</a>` : '',
    !safe(post.medium_url) && safe(me.medium) ? `<a href="${safe(me.medium)}" target="_blank" rel="noopener">Follow on Medium</a>` : '',
  ].filter(Boolean)
  return {
    post: { ...post, body_html: article(post.body) + (links.length ? `\n      <p class="bl-also">${links.join(' · ')}</p>` : '') },
    newer: i > 0 ? ordered[i - 1] : null,
    older: i + 1 < ordered.length ? ordered[i + 1] : null,
    toc: tocOf(post.body),
  }
})
