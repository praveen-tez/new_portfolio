// Keeps the blog up to date: new posts on the Medium account saved under "Social links" arrive here by themselves as drafts.
// It checks a little after the site starts and then every 6 hours. Posts already here are never added twice.
import { feedCandidates, fetchFeed, readFeed, importPosts } from '../utils/medium'
import { connectedAccounts } from '../utils/connections'

const EVERY = 6 * 60 * 60 * 1000

async function sync() {
  try {
    for (const account of connectedAccounts().mediums) {
      for (const address of feedCandidates(account)) {
        try {
          const [added] = importPosts(readFeed(await fetchFeed(address)))
          if (added) console.log(`[medium-sync] ${added} new post${added === 1 ? '' : 's'} added as drafts`)
          break
        } catch { /* try the next form of the address */ }
      }
    }
  } catch { /* the site must never fail because of this */ }
}

export default defineNitroPlugin(() => {
  if (process.env.NODE_ENV === 'test') return
  setTimeout(sync, 30_000).unref?.()
  setInterval(sync, EVERY).unref?.()
})
