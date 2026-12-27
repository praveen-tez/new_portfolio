// Light or dark for the admin: remembered, defaults to the system setting on the first visit, applied instantly.
export type StudioTheme = 'dark' | 'light'
const KEY = 'studio-theme'

function initial(): StudioTheme {
  if (!import.meta.client) return 'dark'
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* storage blocked */ }
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function useAdminTheme() {
  const theme = useState<StudioTheme>('admin-theme', initial)
  useHead({ htmlAttrs: { 'data-studio': computed(() => theme.value) } })

  function set(next: StudioTheme, remember = true) {
    theme.value = next
    if (!import.meta.client) return
    document.documentElement.setAttribute('data-studio', next) // no waiting for the next render
    if (remember) { try { localStorage.setItem(KEY, next) } catch { /* storage blocked */ } }
  }
  const toggle = () => set(theme.value === 'light' ? 'dark' : 'light')

  onMounted(() => {
    document.documentElement.setAttribute('data-studio', theme.value)
    // follow the system while nothing has been chosen yet
    const mq = matchMedia('(prefers-color-scheme: light)')
    const follow = (e: MediaQueryListEvent) => {
      let saved: string | null = null
      try { saved = localStorage.getItem(KEY) } catch { /* ignore */ }
      if (!saved) set(e.matches ? 'light' : 'dark', false)
    }
    mq.addEventListener('change', follow)
    onBeforeUnmount(() => mq.removeEventListener('change', follow))
  })

  return { theme, set, toggle }
}
