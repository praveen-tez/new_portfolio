// POST /api/admin/blog/import-url { url } -> a draft post made from any public web page (LinkedIn articles, Medium, your own site...).
import { cleanAddress, fetchPage, readArticle, saveDraft, isLinkedIn, isMedium } from '../../../utils/webimport'

export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) || {}) as { url?: string }
  let address
  try { address = cleanAddress(String(body.url || '')) } catch (e: any) { throw adminFail(422, e.message) }
  let page
  try { page = await fetchPage(address) } catch (e: any) { throw adminFail(422, e?.message || 'Could not open that link.') }
  if (page.status >= 400 && !isLinkedIn(page.url)) throw adminFail(422, 'That page could not be opened (error ' + page.status + '). Check the link.')
  const post = readArticle(page.html, page.url.toString())
  if (!post.title || (!post.html && !post.summary)) throw adminFail(422, 'Nothing readable was found at that link. Save the page as HTML and upload it instead.')
  const link = post.link && /^https?:/.test(post.link) ? post.link.split('?')[0]! : page.url.toString()
  const saved = saveDraft(post, {
    source_url: link,
    linkedin_url: isLinkedIn(page.url) ? link : '',
    medium_url: isMedium(page.url) ? link.slice(0, 200) : '',
    origin: isLinkedIn(page.url) ? 'linkedin' : isMedium(page.url) ? 'medium' : 'link',
  })
  return {
    id: saved.id, title: post.title, existing: saved.existing, note: post.note,
    message: saved.existing ? 'That post is already here. Opening it.' : 'Brought in as a draft. Read it through, then publish.',
  }
})
