// Import blog posts from a Medium account as drafts. Posts already here (same link or address) are skipped, never doubled.
// With an account in the request only that one is read; without one, every Medium account saved under Social links is read.
import { feedCandidates, fetchFeed, readFeed, importPosts } from '../../../utils/medium'
import { connectedAccounts } from '../../../utils/connections'

async function readOne(account: string) {
  let unreachable = false
  for (const address of feedCandidates(account)) {
    try { return { posts: readFeed(await fetchFeed(address)), unreachable } } catch (e: any) {
      if (!/404|not available|Not a feed/i.test(String(e?.message))) unreachable = true
    }
  }
  return { posts: null, unreachable }
}

export default defineEventHandler(async (event) => {
  const body = (await readBody(event)) || {}
  const given = String(body.account || '').trim()
  const accounts = given ? [given] : connectedAccounts().mediums
  if (!accounts.length) throw createError({ statusCode: 422, statusMessage: 'Connect a Medium account first.' })
  let added = 0, skipped = 0, ok = 0, unreachable = false
  for (const a of accounts) {
    const r = await readOne(a)
    unreachable ||= r.unreachable
    if (!r.posts) continue
    ok++
    const [n, s] = importPosts(r.posts)
    added += n; skipped += s
  }
  if (!ok) throw createError({ statusCode: 422, statusMessage: unreachable
    ? 'Could not reach Medium right now. Try again in a minute.'
    : 'Medium has no account with that link. Open your Medium profile and copy its address, it looks like medium.com/@yourname.' })
  return { added, skipped, message: added
    ? `${added} new post${added !== 1 ? 's' : ''} brought in as drafts.${skipped ? ' ' + skipped + ' already here, left as they are.' : ''}`
    : `Nothing new. All ${skipped} post${skipped !== 1 ? 's are' : ' is'} already here.` }
})
