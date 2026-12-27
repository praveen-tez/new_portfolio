<script setup lang="ts">
// The Cmd/Ctrl+K command palette: jump to any screen or resource, or start something new.
const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{ (e: 'password'): void; (e: 'theme'): void }>()
const session = useAdminSession()
const query = ref('')
const at = ref(0)
const input = ref<HTMLInputElement | null>(null)
let returnTo: HTMLElement | null = null

interface Entry { id: string; label: string; hint: string; icon: string; group: 'Go to' | 'Create' | 'Actions'; run: () => void }
const go = (to: string) => () => { navigateTo(to) }
const entries = computed<Entry[]>(() => {
  const list: Entry[] = []
  for (const m of session.menu.value) list.push({ id: 'go-' + m.key, label: m.name, hint: m.group || '', icon: m.icon, group: 'Go to', run: go(m.to) })
  list.push({ id: 'go-home', label: 'Home page', hint: 'Pages', icon: 'icon-house', group: 'Go to', run: go('/admin/pages/home/') })
  list.push({ id: 'go-site', label: 'Site settings', hint: 'Settings', icon: 'icon-sliders-horizontal', group: 'Go to', run: go('/admin/settings/site/') })
  for (const m of session.menu.value) if (m.create) list.push({ id: 'new-' + m.key, label: m.create.label, hint: m.name, icon: 'icon-plus', group: 'Create', run: go(m.create.to) })
  list.push({ id: 'new-import', label: 'Import from Medium', hint: 'Blog posts', icon: 'icon-download', group: 'Create', run: go('/admin/blog-import/') })
  list.push({ id: 'act-view', label: 'View site', hint: 'Opens in a new tab', icon: 'icon-external-link', group: 'Actions', run: () => { window.open('/', '_blank', 'noopener') } })
  list.push({ id: 'act-theme', label: 'Switch light or dark theme', hint: '', icon: 'icon-moon', group: 'Actions', run: () => emit('theme') })
  list.push({ id: 'act-password', label: 'Change password', hint: 'Account', icon: 'icon-key-round', group: 'Actions', run: () => emit('password') })
  return list
})

function score(e: Entry, q: string): number {
  if (!q) return 1
  const label = e.label.toLowerCase()
  const hay = label + ' ' + e.hint.toLowerCase()
  let total = 0
  for (const word of q.split(/\s+/).filter(Boolean)) {
    const i = label.indexOf(word)
    if (i === 0) total += 100
    else if (i > 0) total += 60 - Math.min(i, 40)
    else if (hay.includes(word)) total += 20
    else {
      let p = 0
      for (const ch of word) { p = hay.indexOf(ch, p); if (p < 0) return 0; p++ }
      total += 5
    }
  }
  return total
}
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  const order = ['Go to', 'Create', 'Actions']
  return entries.value.map((e) => ({ e, s: score(e, q) })).filter((x) => x.s > 0)
    .sort((a, b) => (q ? b.s - a.s : 0) || order.indexOf(a.e.group) - order.indexOf(b.e.group))
    .slice(0, 40).map((x) => x.e)
})
const rows = computed(() => {
  const out: ({ head: string } | { entry: Entry; index: number })[] = []
  let last = ''
  results.value.forEach((entry, index) => {
    if (!query.value.trim() && entry.group !== last) { out.push({ head: entry.group }); last = entry.group }
    out.push({ entry, index })
  })
  return out
})
watch(query, () => { at.value = 0 })

watch(open, async (v) => {
  if (v) {
    returnTo = document.activeElement as HTMLElement | null
    query.value = ''
    at.value = 0
    await nextTick()
    input.value?.focus()
  } else { returnTo?.focus?.(); returnTo = null }
})
function close() { open.value = false }
function choose(e: Entry) { close(); nextTick(() => e.run()) }
function keys(ev: KeyboardEvent) {
  const n = results.value.length
  if (ev.key === 'Escape') { ev.preventDefault(); close() }
  else if (ev.key === 'ArrowDown') { ev.preventDefault(); at.value = n ? (at.value + 1) % n : 0; scrollActive() }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); at.value = n ? (at.value + n - 1) % n : 0; scrollActive() }
  else if (ev.key === 'Enter') { ev.preventDefault(); const e = results.value[at.value]; if (e) choose(e) }
  else if (ev.key === 'Tab') ev.preventDefault() // focus stays in the palette
}
function scrollActive() { nextTick(() => document.getElementById('palette-opt-' + at.value)?.scrollIntoView({ block: 'nearest' })) }
</script>

<template>
  <div v-if="open" class="dialog-backdrop" @mousedown.self="close" @keydown="keys">
    <div class="palette" role="dialog" aria-modal="true" aria-label="Search the studio">
      <div class="palette-top">
        <i class="icon-search" aria-hidden="true"></i>
        <input ref="input" v-model="query" class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list"
          :aria-activedescendant="results.length ? 'palette-opt-' + at : undefined" placeholder="Search screens, resources and actions" autocomplete="off" spellcheck="false" aria-label="Search the studio">
        <span class="kbd">Esc</span>
      </div>
      <div id="palette-list" class="palette-list" role="listbox">
        <template v-for="(r, i) in rows" :key="i">
          <div v-if="'head' in r" class="palette-group" role="presentation">{{ r.head }}</div>
          <button v-else :id="'palette-opt-' + r.index" type="button" role="option" class="palette-item" :class="{ 'is-active': r.index === at }"
            :aria-selected="r.index === at" tabindex="-1" @mousemove="at = r.index" @click="choose(r.entry)">
            <i :class="r.entry.icon" aria-hidden="true"></i>
            <span>{{ r.entry.label }}</span>
            <small v-if="r.entry.hint">{{ r.entry.hint }}</small>
          </button>
        </template>
        <p v-if="!results.length" class="palette-empty">Nothing matches “{{ query }}”.</p>
      </div>
      <div class="palette-foot">
        <span><span class="kbd">↑</span><span class="kbd">↓</span> to move</span>
        <span><span class="kbd">Enter</span> to open</span>
      </div>
    </div>
  </div>
</template>
