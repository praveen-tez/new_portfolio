// Where the Edit buttons of the hubs go. The server only says WHAT to open ({ to, resource, id }); this file knows the addresses.
export interface HubLink { to: string; resource?: string; id?: number; query?: string; hash?: string }

export function hubHref(l: HubLink): string {
  const h = hubHrefBase(l)
  return l.hash ? h + '?section=' + l.hash : h
}
function hubHrefBase(l: HubLink): string {
  const q = l.query ? `?${l.query}` : ''
  switch (l.to) {
    case 'home': return '/admin/pages/home/'
    case 'about': return '/admin/pages/about/'
    case 'projects': return '/admin/projects/'
    case 'resume': return '/admin/resume/'
    case 'messages': return '/admin/messages/'
    case 'blog-import': return '/admin/blog-import/'
    case 'analytics': return '/admin/analytics/'
    case 'page-editor': return '/admin/pages/edit/' + l.resource + '/'
    case 'site-settings': return '/admin/settings/site/'
    default:
      if (l.resource === 'casestudy') return '/admin/projects/' + q
      return `/admin/r/${l.resource}/${l.id ? l.id + '/' : ''}${q}`
  }
}
/** The "add" and "edit" addresses of a resource handled by the generic screens. */
export const resourceList = (key: string) => (key === 'casestudy' ? '/admin/projects/' : `/admin/r/${key}/`)
export const resourceAdd = (key: string) => (key === 'casestudy' ? '/admin/projects/new/' : `/admin/r/${key}/new/`)
export const resourceEdit = (key: string, id: number) => (key === 'casestudy' ? `/admin/projects/${id}/` : `/admin/r/${key}/${id}/`)

/** Give every saved block a stable key for the screen (it is not sent to the server as data that matters). */
let counter = 0
export function prepareBlocks(list: any[]) {
  return list.map((b) => ({ ...b, _key: b._key || `b${Date.now()}-${counter++}` }))
}
