// Who is signed in (loaded once from /api/admin/me).
export interface MenuItem {
  key: string; name: string; hint: string; icon: string; to: string; badge: number | ''
  /** Sidebar group title. */
  group?: string
  /** Other URL prefixes that highlight this item. */
  match?: string[]
  /** "New ..." action for the command palette. */
  create?: { label: string; to: string }
}

export function useAdminSession() {
  const user = useState<{ id: number; username: string } | null>('admin-user', () => null)
  const unread = useState<number>('admin-unread', () => 0)
  const menu = useState<MenuItem[]>('admin-menu', () => [])
  const loaded = useState<boolean>('admin-session-loaded', () => false)

  async function refresh() {
    try {
      const me = await $fetch<{ user: typeof user.value; unread: number; menu: MenuItem[] }>('/api/admin/me')
      user.value = me.user
      unread.value = me.unread
      menu.value = me.menu
    } catch {
      user.value = null
    }
    loaded.value = true
  }

  return { user, unread, menu, loaded, refresh }
}
