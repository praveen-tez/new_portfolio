// Data for /blog/ (port of blog_list_view). Query: ?tag=...&page=N
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const chosen = typeof q.tag === 'string' ? q.tag : ''
  const everything = visiblePosts(false) // drafts never show on the public blog, even to you while signed in
  const tags: string[] = []
  for (const p of everything) for (const t of p.tag_list) if (!tags.includes(t)) tags.push(t)
  const posts = chosen ? everything.filter((p) => p.tag_list.includes(chosen)) : everything
  let featured = chosen ? [] : posts.slice(0, 1)
  const rest = chosen ? posts : posts.slice(1)
  // the standard Paginator.get_page: not a number -> first page, out of range -> last page
  const per = 6
  const numPages = Math.max(1, Math.ceil(rest.length / per))
  const raw = typeof q.page === 'string' ? q.page.trim() : ''
  let number = /^[+-]?\d+$/.test(raw) ? parseInt(raw, 10) : 1
  if (number < 1 || number > numPages) number = numPages
  if (number > 1) featured = [] // the big card belongs to the first page only
  return {
    featured, posts: rest.slice((number - 1) * per, number * per), chosen, tags,
    page: { number, num_pages: numPages, has_other: numPages > 1, has_previous: number > 1, has_next: number < numPages },
    hero_stats: [[everything.length, 'Posts'], [tags.length, 'Topics'], [everything.reduce((a, p) => a + p.minutes, 0), 'Minutes to read it all']],
  }
})
