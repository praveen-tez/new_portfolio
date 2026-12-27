// the previous site added the closing slash for you (/works -> /works/). Keep that behaviour.
export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  const [path, query] = event.path.split('?')
  const last = path.split('/').pop() || ''
  if (path.endsWith('/') || last.includes('.') || path.startsWith('/api/') || path.startsWith('/_') || path.startsWith('/__')) return
  return sendRedirect(event, path + '/' + (query ? '?' + query : ''), 301)
})
