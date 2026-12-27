<script setup lang="ts">
// The admin shell: grouped sidebar, top bar with breadcrumbs, command palette, account menu and toasts.
const route = useRoute()
const session = useAdminSession()
const ui = useAdminUi()
const api = useAdminApi()
const { theme, toggle: toggleTheme } = useAdminTheme()
const crumbs = useState<{ label: string; to?: string }[]>('admin-crumbs', () => [])
const navOpen = ref(false)
const isMobile = ref(false)
const paletteOpen = ref(false)
const accountOpen = ref(false)
const mod = ref('Ctrl')

// the whole sidebar can fold into a slim icon rail; the choice is remembered
const collapsed = ref(false)
try { collapsed.value = localStorage.getItem('studio-nav-collapsed') === '1' } catch { /* storage blocked */ }
function toggleCollapsed() {
  collapsed.value = !collapsed.value
  try { localStorage.setItem('studio-nav-collapsed', collapsed.value ? '1' : '0') } catch { /* storage blocked */ }
}

// the site's logo, fonts and the colours saved in Settings, so the admin looks like the portfolio
const { data: look } = useFetch<{ logo_url: string; fonts_url: string; look_css: string }>('/api/admin/login-info', { server: false })
const stylesheet = (href: string) => ({ rel: 'stylesheet', href })
useHead({
  title: 'Portfolio studio',
  style: computed(() => (look.value?.look_css ? [{ innerHTML: look.value.look_css }] : [])),
  meta: [{ name: 'robots', content: 'NONE,NOARCHIVE' }],
  link: computed(() => [
    stylesheet('https://unpkg.com/lucide-static@1.91.0/font/lucide.css'),
    // the icon fonts the public site uses, so the icon fields can preview them
    stylesheet('https://cdn.boxicons.com/fonts/basic/boxicons.min.css'),
    stylesheet('https://cdn.boxicons.com/fonts/brands/boxicons-brands.min.css'),
    stylesheet('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'),
    stylesheet('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap'),
    ...(look.value?.fonts_url ? [stylesheet(look.value.fonts_url)] : []),
  ]),
})

// sidebar groups: rarely used ones start closed unless one of their links is open; the choice is remembered
const RARE = ['Search and Google', 'Site']
const groups = computed(() => {
  const map = new Map<string, MenuItem[]>()
  for (const m of session.menu.value) {
    if (m.key === 'messages') continue // Messages is the envelope icon in the top bar; Analytics stays in the sidebar
    const g = m.group || 'Menu'
    if (!map.has(g)) map.set(g, [])
    map.get(g)!.push(m)
  }
  return [...map].map(([title, items]) => ({ title, items }))
})
type MenuItem = (typeof session.menu.value)[number]
// The bell: newest contact-form messages. Checked every 30 seconds, and a toast says when a new one arrives.
const bellOpen = ref(false)
const bell = ref<{ unread: number; items: { id: number; name: string; email: string; created_at: string; is_read: boolean; snippet: string }[] }>({ unread: 0, items: [] })
let bellSeen = -1
async function loadBell() {
  try {
    const d: any = await api('/notifications')
    if (bellSeen >= 0 && d.items[0] && d.items[0].id > bellSeen) ui.toast('New message from ' + d.items[0].name, 'success')
    bellSeen = d.items[0]?.id ?? 0
    bell.value = d
  } catch { /* signed out or offline: the bell stays as it was */ }
}
let bellTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => { loadBell(); bellTimer = setInterval(loadBell, 30000) })
onBeforeUnmount(() => { if (bellTimer) clearInterval(bellTimer) })
watch(bellOpen, (v) => { if (v) loadBell() })
function ago(iso: string) {
  const t = new Date(iso.includes('T') || iso.endsWith('Z') ? iso : iso.replace(' ', 'T') + 'Z').getTime()
  const s = Math.max(0, (Date.now() - t) / 1000)
  if (isNaN(s)) return ''
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + ' min ago'
  if (s < 86400) return Math.floor(s / 3600) + ' h ago'
  return Math.floor(s / 86400) + ' d ago'
}
const unread = computed(() => Number(session.menu.value.find((m) => m.key === 'messages')?.badge || 0))
const withSlash = (p: string) => (p.endsWith('/') ? p : p + '/')
const activeKey = computed(() => {
  const path = withSlash(route.path)
  let best = ''
  let len = -1
  for (const m of session.menu.value) {
    for (const prefix of [m.to, ...(m.match ?? [])]) {
      const hit = prefix === '/admin/' ? path === '/admin/' : prefix.includes('?') ? route.fullPath.startsWith(prefix) : path.startsWith(prefix)
      if (hit && prefix.length > len) { best = m.key; len = prefix.length }
    }
  }
  return best
})
const activeGroup = computed(() => groups.value.find((g) => g.items.some((i) => i.key === activeKey.value))?.title ?? '')
const chosen = ref<Record<string, boolean>>({})
try { chosen.value = JSON.parse(localStorage.getItem('studio-nav-groups') || '{}') } catch { /* storage blocked */ }
const isOpen = (title: string) => chosen.value[title] ?? !(RARE.includes(title) && activeGroup.value !== title)
function toggleGroup(title: string) { setGroup(title, !isOpen(title)) }
function setGroup(title: string, open: boolean) {
  chosen.value = { ...chosen.value, [title]: open }
  try { localStorage.setItem('studio-nav-groups', JSON.stringify(chosen.value)) } catch { /* storage blocked */ }
}
watch(activeGroup, (g) => { if (g && !isOpen(g)) setGroup(g, true) })

// phone drawer
watch(() => route.fullPath, () => { navOpen.value = false })
// keep the page you are on visible in the sidebar menu
function showActiveLink() { nextTick(() => document.querySelector('.side-nav .nav-link.is-active')?.scrollIntoView({ block: 'nearest' })) }
watch(() => route.fullPath, showActiveLink)
onMounted(showActiveLink)
const drawerLocked = computed(() => isMobile.value && !navOpen.value)
function keys(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); paletteOpen.value = !paletteOpen.value }
  else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b' && !isMobile.value) { e.preventDefault(); toggleCollapsed() }
  else if (e.key === 'Escape' && navOpen.value) navOpen.value = false
}
let mq: MediaQueryList | undefined
const onMq = () => { isMobile.value = !!mq?.matches; if (!isMobile.value) navOpen.value = false }
onMounted(() => {
  mod.value = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl '
  mq = matchMedia('(max-width: 899px)')
  onMq()
  mq.addEventListener('change', onMq)
  document.addEventListener('keydown', keys)
})
onBeforeUnmount(() => { mq?.removeEventListener('change', onMq); document.removeEventListener('keydown', keys) })

const toastIcon = { success: 'icon-circle-check', error: 'icon-circle-alert', warning: 'icon-triangle-alert', info: 'icon-info' } as const
const toastClass = { success: 'toast-ok', error: 'toast-bad', warning: 'toast-warn', info: 'toast-info' } as const

async function logout() {
  try { await api('/logout', { method: 'POST' }) } catch { /* already signed out */ }
  window.location.href = '/admin/login/'
}
</script>

<template>
  <div class="app" :class="{ 'nav-open': navOpen, 'is-collapsed': collapsed }">
    <a class="skip" href="#content-start">Skip to content</a>
    <aside id="studio-nav" class="app-side" :inert="drawerLocked" aria-label="Studio">
      <div class="side-head">
        <NuxtLink class="side-brand" to="/admin/" aria-label="Studio dashboard">
          <img :src="look?.logo_url || '/assets/logos/TA Logo_White.webp'" alt="" height="26">
          <span class="side-brand-name">Studio</span>
        </NuxtLink>
        <button type="button" class="side-collapse" :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'" :title="(collapsed ? 'Expand' : 'Collapse') + ' sidebar (' + mod + 'B)'" :aria-pressed="collapsed" @click="toggleCollapsed"><i :class="collapsed ? 'icon-panel-left-open' : 'icon-panel-left-close'" aria-hidden="true"></i></button>
      </div>
      <nav class="side-nav" aria-label="Admin menu">
        <div v-for="g in groups" :key="g.title" class="nav-group" :data-group="g.title" :class="{ 'is-collapsed': !isOpen(g.title) }">
          <button type="button" class="nav-group-btn" :aria-expanded="isOpen(g.title)" :aria-controls="'nav-' + g.title" @click="toggleGroup(g.title)">
            <span>{{ g.title }}</span><i class="icon-chevron-down" aria-hidden="true"></i>
          </button>
          <div :id="'nav-' + g.title" class="nav-items">
            <NuxtLink v-for="m in g.items" :key="m.key" class="nav-link" :class="{ 'is-active': activeKey === m.key }" :to="m.to"
              :aria-current="activeKey === m.key ? 'page' : undefined" :title="m.name">
              <i :class="m.icon" aria-hidden="true"></i><span>{{ m.name }}</span>
              <em v-if="m.badge" class="nav-badge" :aria-label="m.badge + ' unread'">{{ m.badge }}</em>
            </NuxtLink>
          </div>
        </div>
      </nav>
      <div class="side-foot">
        <a class="nav-link" href="/" target="_blank" rel="noopener" title="View site"><i class="icon-external-link" aria-hidden="true"></i><span>View site</span></a>
      </div>
    </aside>
    <div class="scrim" @click="navOpen = false"></div>
    <button type="button" class="menu-fab" aria-label="Open menu" aria-controls="studio-nav" :aria-expanded="navOpen" @click="navOpen = !navOpen"><i :class="navOpen ? 'icon-x' : 'icon-menu'" aria-hidden="true"></i></button>

    <div class="app-main">
      <header class="app-top">
        <span class="top-spacer"></span>
        <button type="button" class="top-search" aria-haspopup="dialog" aria-label="Search the studio" @click="paletteOpen = true">
          <i class="icon-search" aria-hidden="true"></i><span>Search or jump to…</span><kbd class="kbd">{{ mod }}K</kbd>
        </button>
        <NuxtLink class="btn btn-ghost btn-icon top-ic" to="/admin/messages/" :aria-label="unread ? 'Messages, ' + unread + ' unread' : 'Messages'" title="Messages">
          <i class="icon-mail" aria-hidden="true"></i><em v-if="unread" class="top-badge">{{ unread > 99 ? '99+' : unread }}</em>
        </NuxtLink>
        <AdminDropdown v-model:open="bellOpen" align="right">
          <template #trigger="{ toggle, open }">
            <button type="button" class="btn btn-ghost btn-icon top-ic" data-trigger aria-haspopup="menu" :aria-expanded="open" :aria-label="bell.unread ? 'Notifications, ' + bell.unread + ' new' : 'Notifications'" title="Notifications" @click="toggle">
              <i class="icon-bell" aria-hidden="true"></i><em v-if="bell.unread" class="top-badge">{{ bell.unread > 99 ? '99+' : bell.unread }}</em>
            </button>
          </template>
          <div class="nt">
            <div class="nt-head"><b>Notifications</b><span v-if="bell.unread">{{ bell.unread }} new</span></div>
            <ul v-if="bell.items.length" class="nt-list">
              <li v-for="n in bell.items" :key="n.id">
                <NuxtLink class="nt-item" :class="{ 'nt-new': !n.is_read }" :to="'/admin/messages/' + n.id + '/'" @click="bellOpen = false">
                  <span class="nt-av" aria-hidden="true">{{ (n.name || '?').slice(0, 1).toUpperCase() }}</span>
                  <span class="nt-body">
                    <span class="nt-top"><b>{{ n.name }}</b><small>{{ ago(n.created_at) }}</small></span>
                    <span class="nt-text">{{ n.snippet }}</span>
                    <small class="nt-mail">{{ n.email }}</small>
                  </span>
                  <i v-if="!n.is_read" class="nt-dot" aria-label="Unread"></i>
                </NuxtLink>
              </li>
            </ul>
            <p v-else class="nt-empty">No messages yet. New ones appear here.</p>
            <NuxtLink class="nt-all" to="/admin/messages/" @click="bellOpen = false">Open all messages</NuxtLink>
          </div>
        </AdminDropdown>
        <button type="button" class="btn btn-ghost btn-icon" :aria-label="theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'" :title="theme === 'light' ? 'Dark theme' : 'Light theme'" @click="toggleTheme">
          <i :class="theme === 'light' ? 'icon-moon' : 'icon-sun'" aria-hidden="true"></i>
        </button>
        <AdminDropdown v-model:open="accountOpen" align="right">
          <template #trigger="{ toggle, open }">
            <button type="button" class="acct-btn" data-trigger aria-haspopup="menu" :aria-expanded="open" aria-label="Account" @click="toggle">
              <span class="avatar" aria-hidden="true">{{ session.user.value?.username?.slice(0, 1) }}</span>
              <i class="icon-chevron-down" aria-hidden="true"></i>
            </button>
          </template>
          <div class="menu-label">Signed in as {{ session.user.value?.username }}</div>
          <button type="button" class="menu-item" role="menuitem" @click="accountOpen = false; navigateTo('/admin/profile/')"><i class="icon-user" aria-hidden="true"></i>My profile</button>
          <div class="menu-sep" role="separator"></div>
          <button type="button" class="menu-item menu-item-danger" role="menuitem" @click="logout"><i class="icon-log-out" aria-hidden="true"></i>Log out</button>
        </AdminDropdown>
      </header>
      <main id="content-start" class="app-content" tabindex="-1">
        <slot />
      </main>
    </div>

    <AdminPalette v-model="paletteOpen" @password="navigateTo('/admin/profile/')" @theme="toggleTheme" />
    <AdminConfirm />
    <div class="toast-stack" role="status" aria-live="polite">
      <div v-for="t in ui.toasts.value" :key="t.id" class="toast" :class="toastClass[t.kind]">
        <i :class="toastIcon[t.kind]" aria-hidden="true"></i>
        <p>{{ t.text }}</p>
        <button type="button" class="toast-close" aria-label="Dismiss" @click="ui.dismiss(t.id)"><i class="icon-x" aria-hidden="true"></i></button>
      </div>
    </div>
    <p class="saved-note" :class="{ 'is-shown': ui.savedNote.value.shown, 'is-bad': ui.savedNote.value.bad }" role="status">{{ ui.savedNote.value.text }}</p>
  </div>
</template>

<!-- The admin's styles are part of the app build, so a new design always arrives with the new code (no stale cached stylesheet). -->
<style src="../assets/css/admin.css"></style>
<style src="../assets/css/admin-screens.css"></style>
