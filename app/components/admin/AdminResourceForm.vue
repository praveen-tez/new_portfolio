<script setup lang="ts">
// The add / edit screen for any resource, built from its definition (sections, settings, inline block editors).
import type { FieldDef, Fieldset, ResourceDef } from '../../../server/admin/resources'
import { parentOf } from '../../../server/admin/resources'
import { defaultsFor, slugifyText, labelFor, writable } from '../../../server/admin/fields'

const props = defineProps<{ resource: string; id?: number | string }>()
const api = useAdminApi()
const ui = useAdminUi()
const resources = useAdminResources()

const def = ref<ResourceDef | null>(null)
const values = reactive<Record<string, any>>({})
const inlineRows = reactive<Record<string, any[]>>({})
const errors = ref<Record<string, string>>({})
const loaded = ref(false)
const ready = ref(false) // true after the first load, so saving does not flash the loading state
const notFound = ref(false)
const baseline = ref('')
const busy = ref(false)
const slugTouched = ref(false)
const folded = reactive<Record<string, boolean>>({})
const innerFold = reactive<Record<string, boolean>>({})
const moreOpen = ref(false)
let uid = 0

const adding = computed(() => props.id === undefined || props.id === 'new')
const rowId = computed(() => Number(props.id))
// Where "back", "save and close" and "delete" lead: the page you came from (?next=/admin/...), else this list.
const route = useRoute()
const nextPath = computed(() => { const n = String(route.query.next ?? ''); return n.startsWith('/admin/') && !n.startsWith('//') ? n : '' })
const backTo = computed(() => nextPath.value || '/admin/r/' + (def.value?.key ?? props.resource) + '/')
const kind = computed(() => def.value?.name.toLowerCase() ?? '')
const SETTINGS = ['is_published', 'enabled', 'is_active', 'order', 'location', 'open_in_new_tab', 'featured', 'status', 'is_read']
const STATE_FIELDS = ['is_published', 'enabled', 'is_active']

const fieldOf = (name: string): FieldDef => def.value!.fields.find((f) => f.name === name)!
const railNames = computed(() => def.value ? def.value.fields.filter((f) => SETTINGS.includes(f.name) && f.type !== 'textarea' && !f.readonly).map((f) => f.name) : [])
const sets = computed<Fieldset[]>(() => {
  const d = def.value
  if (!d) return []
  const base = d.fieldsets ?? [{ rows: d.fields.map((f) => [f.name]) }]
  return base.map((s) => ({ ...s, rows: s.rows.map((r) => r.filter((n) => !railNames.value.includes(n))).filter((r) => r.length) })).filter((s) => s.rows.length)
})
const PAREN = /\s*\((.*)\)\s*$/
const sectionTitle = (s: Fieldset, i: number) => (s.title ? s.title.replace(PAREN, '') : i === 0 ? 'Details' : 'More details')
const sectionHelp = (s: Fieldset) => s.description || (s.title?.match(PAREN)?.[1] ? s.title.match(PAREN)![1]! + '.' : '')
const colFor = (n: number) => (n === 2 ? 'col-6' : n === 3 ? 'col-4' : n === 4 ? 'col-3' : n > 4 ? 'col-4' : 'col-12')
const jump = computed(() => [
  ...sets.value.map((s, i) => ({ key: 'set' + i, name: sectionTitle(s, i) })),
  ...(railNames.value.length ? [{ key: 'settings', name: 'Settings' }] : []),
  ...(def.value?.inlines ?? []).map((i) => ({ key: 'inline-' + i.key, name: i.plural })),
])

function childOf(key: string) { return resources.defs.value![def.value!.inlines!.find((i) => i.key === key)!.resource]! }
function childField(key: string, name: string) { return childOf(key).fields.find((f) => f.name === name)! }

async function load() {
  loaded.value = false
  notFound.value = false
  const all = await resources.load()
  const d = all[props.resource]
  if (!d || d.inlineOnly) { notFound.value = true; loaded.value = true; return }
  def.value = d
  let row: Record<string, any> = defaultsFor(d.fields)
  for (const inl of d.inlines ?? []) inlineRows[inl.key] = []
  if (!adding.value) {
    try { row = await api('/r/' + d.key + '/' + rowId.value) } catch { notFound.value = true; loaded.value = true; return }
  }
  for (const k of Object.keys(values)) delete values[k]
  for (const f of writable(d.fields)) values[f.name] = row[f.name] ?? (f.type === 'bool' ? false : f.nullable || f.type === 'image' ? null : '')
  for (const f of d.fields.filter((x) => x.readonly)) values[f.name] = row[f.name] ?? ''
  for (const inl of d.inlines ?? []) inlineRows[inl.key] = (row[inl.key] ?? []).map((r: any) => ({ ...r, _delete: false, _closed: true, _k: 'r' + uid++ }))
  values.__label = row.__label ?? ''
  slugTouched.value = !adding.value
  loaded.value = true
  await nextTick()
  baseline.value = snapshot()
  ready.value = true
}
watch(() => [props.resource, props.id], load, { immediate: true })

// slug follows the title until you edit it yourself
watch(() => def.value?.fields.filter((f) => f.slugFrom).map((f) => values[f.slugFrom!]), () => {
  if (!adding.value || slugTouched.value || !def.value) return
  for (const f of def.value.fields.filter((x) => x.slugFrom)) values[f.name] = slugifyText(String(values[f.slugFrom!] ?? '')).slice(0, f.max ?? 200)
})
watch(() => def.value?.fields.filter((f) => f.slugFrom).map((f) => values[f.name]), (now, before) => {
  if (adding.value && before && JSON.stringify(now) !== JSON.stringify(before) && def.value) {
    // typed by hand when it differs from what the title would give
    const f = def.value.fields.find((x) => x.slugFrom)
    if (f && values[f.name] !== slugifyText(String(values[f.slugFrom!] ?? '')).slice(0, f.max ?? 200)) slugTouched.value = true
  }
})

function addInline(key: string) {
  const inl = def.value!.inlines!.find((i) => i.key === key)!
  const child = resources.defs.value![inl.resource]!
  const row: Record<string, any> = { ...defaultsFor(child.fields), _delete: false, _closed: false, _k: 'r' + uid++ }
  if (child.fields.some((f) => f.name === 'order')) row.order = Math.max(0, ...inlineRows[key]!.map((r) => Number(r.order) || 0)) + 1
  inlineRows[key]!.push(row)
}
function removeNew(key: string, i: number) { inlineRows[key]!.splice(i, 1) }
function inlineLabel(key: string, row: any) {
  const inl = def.value!.inlines!.find((x) => x.key === key)!
  const child = resources.defs.value![inl.resource]!
  return row.id ? labelFor(child.labelTemplate, row, child.fields) : 'New ' + inl.name.toLowerCase()
}
function typeLabel(key: string, row: any) {
  const inl = def.value!.inlines!.find((x) => x.key === key)!
  const f = childOf(key).fields.find((x) => x.name === 'block_type' || x.name === 'type')
  return f?.choices?.find(([v]) => v === row[f.name])?.[1] ?? inl.name
}
const stateName = (key: string) => STATE_FIELDS.find((n) => childOf(key).fields.some((f) => f.name === n))
const allClosed = (key: string) => inlineRows[key]!.every((r) => r._closed)
function toggleAll(key: string) {
  const open = allClosed(key)
  inlineRows[key]!.forEach((r) => { r._closed = !open })
}
function move(key: string, from: number, to: number) {
  const rows = inlineRows[key]!
  if (to < 0 || to >= rows.length || from === to) return
  const hasOrder = childOf(key).fields.some((f) => f.name === 'order')
  const orders = rows.map((r) => Number(r.order) || 0).sort((a, b) => a - b)
  const [r] = rows.splice(from, 1)
  rows.splice(to, 0, r!)
  if (hasOrder) {
    const distinct = new Set(orders).size === orders.length
    rows.forEach((x, i) => { x.order = distinct ? orders[i] : i + 1 })
  }
}
const drag = reactive<{ key: string; from: number; over: number }>({ key: '', from: -1, over: -1 })
function dragStart(key: string, i: number, e: DragEvent) {
  drag.key = key; drag.from = i; drag.over = -1
  e.dataTransfer!.effectAllowed = 'move'
  e.dataTransfer!.setData('text/plain', '')
  const row = (e.target as HTMLElement).closest('.block-row')
  if (row) e.dataTransfer!.setDragImage(row, 16, 24)
}
function dragOverRow(key: string, i: number, e: DragEvent) { if (drag.key === key) { e.preventDefault(); drag.over = i } }
function dragDrop(key: string, i: number) { if (drag.key === key) move(key, drag.from, i); dragEnd() }
function dragEnd() { drag.key = ''; drag.from = -1; drag.over = -1 }

function payload() {
  const body: Record<string, any> = {}
  for (const f of writable(def.value!.fields)) {
    if (f.type === 'password' && !values[f.name]) continue
    body[f.name] = values[f.name]
  }
  for (const inl of def.value!.inlines ?? []) {
    const child = resources.defs.value![inl.resource]!
    body[inl.key] = inlineRows[inl.key]!.map((r) => {
      const out: Record<string, any> = r.id ? { id: r.id } : {}
      if (r._delete) { out._delete = true; return out }
      for (const f of writable(child.fields)) out[f.name] = r[f.name]
      return out
    })
  }
  return body
}
const snapshot = () => (def.value ? JSON.stringify(payload()) : '')
const dirty = computed(() => loaded.value && !!def.value && baseline.value !== '' && snapshot() !== baseline.value)

/** Port of the old "Save your changes?" question. */
async function ask(): Promise<boolean> {
  const d = def.value!
  if (d.noConfirm) return true
  const named = values.title || values.name || values.label || values.heading || values.text || ''
  const shownField = STATE_FIELDS.find((n) => n in values)
  const hidden = shownField ? !values[shownField] : false
  return ui.confirm({
    title: adding.value ? 'Add this ' + kind.value + '?' : 'Save your changes?',
    what: String(named).slice(0, 80),
    where: hidden ? 'It will be saved but stay hidden on your website until you switch it on.'
      : adding.value ? 'It will appear on your website as soon as you confirm.' : 'The changes go live on your website as soon as you confirm.',
    yes: hidden ? 'Save as hidden' : adding.value ? 'Add ' + kind.value : 'Save changes',
    no: 'Cancel',
    danger: false,
  })
}

async function save(then: 'stay' | 'close' | 'another' = 'stay') {
  if (busy.value || !def.value) return
  moreOpen.value = false
  if (!(await ask())) return
  busy.value = true
  errors.value = {}
  try {
    const d = def.value
    const row: Record<string, any> = adding.value
      ? await api('/r/' + d.key, { method: 'POST', body: payload() })
      : await api('/r/' + d.key + '/' + rowId.value, { method: 'PATCH', body: payload() })
    baseline.value = snapshot()
    ui.toast(adding.value ? 'Added “' + row.__label + '”.' : 'Saved “' + row.__label + '”.')
    await nextTick()
    if (then === 'close') return navigateTo(backTo.value)
    if (then === 'another') {
      if (adding.value) { await load(); return }
      return navigateTo('/admin/r/' + d.key + '/new/')
    }
    if (adding.value) return navigateTo({ path: '/admin/r/' + d.key + '/' + row.id + '/', query: nextPath.value ? { next: nextPath.value } : {} })
    await load()
  } catch (e) {
    errors.value = api.errors(e)
    for (const k of Object.keys(errors.value)) {
      const m = k.match(/^(\w+)\.(\d+)\./)
      if (m) inlineRows[m[1]!]![Number(m[2])]!._closed = false
      for (const [i, s] of sets.value.entries()) if (s.collapse && s.rows.flat().includes(k)) folded['set' + i] = false
    }
    await nextTick()
    document.querySelector('.field-error, .alert-bad')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  } finally { busy.value = false }
}

async function discard() {
  if (!dirty.value) return
  const ok = await ui.confirm({ title: 'Discard your changes?', where: 'The form goes back to how it was last saved.', yes: 'Discard changes', no: 'Keep editing', danger: true })
  if (ok) { errors.value = {}; await load() }
}

async function remove() {
  const d = def.value!
  const ok = await ui.confirm({ title: 'Delete “' + values.__label + '”?', where: 'This ' + d.name.toLowerCase() + ' is removed from your website. This cannot be undone.', yes: 'Delete', no: 'Cancel', danger: true })
  if (!ok) return
  try {
    await api('/r/' + d.key + '/' + rowId.value, { method: 'DELETE' })
    baseline.value = snapshot()
    ui.toast('Deleted “' + values.__label + '”.')
    await navigateTo(backTo.value)
  } catch (e) { ui.toast(api.errors(e)._form || 'Could not delete.', 'error') }
}

const viewHref = computed(() => def.value?.viewUrl ? def.value.viewUrl.replace(/\{(\w+)\}/g, (_m, n) => String(values[n] ?? '')) : '')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const listTitle = computed(() => cap((def.value?.plural ?? '').replace(PAREN, '').toLowerCase()))
const heading = computed(() => (adding.value ? 'New ' + kind.value : values.__label || cap(kind.value)))
// "Skill details", "Product details", "Page details"... (or "New skill") for the breadcrumb and the small label above the title
const detailLabel = computed(() => (adding.value ? 'New ' + kind.value : cap(kind.value) + ' details'))
const crumbs = computed(() => {
  const d = def.value
  if (!d) return []
  const p = parentOf(d)
  return [...(p ? [p] : []), { label: listTitle.value, to: '/admin/r/' + d.key + '/' }]
})
const stateField = computed(() => (def.value ? STATE_FIELDS.find((n) => def.value!.fields.some((f) => f.name === n)) : undefined))

// unsaved changes + Cmd/Ctrl+S
function beforeUnload(e: BeforeUnloadEvent) { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
function keys(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save('stay') } }
onMounted(() => { window.addEventListener('beforeunload', beforeUnload); document.addEventListener('keydown', keys) })
onBeforeUnmount(() => { window.removeEventListener('beforeunload', beforeUnload); document.removeEventListener('keydown', keys) })
onBeforeRouteLeave(() => {
  if (!dirty.value) return true
  return ui.confirm({ title: 'Leave without saving?', where: 'Your changes will be lost.', yes: 'Leave', no: 'Keep editing', danger: true })
})
const spy = useScrollSpy(() => jump.value.map((j) => j.key))
const scrollTo = (key: string) => spy.go(key, () => { folded[key] = false })
const err = (name: string) => errors.value[name]
const hasErrors = computed(() => Object.keys(errors.value).some((k) => k !== '_form'))
const fold = (k: string) => innerFold[k] !== false
</script>

<template>
  <AdminPage v-if="notFound" title="Not found" wide>
    <AdminEmpty art="search" title="We couldn’t find that"><p>It may have been deleted, or the address is out of date.</p><NuxtLink class="btn btn-secondary" to="/admin/">Back to the dashboard</NuxtLink></AdminEmpty>
  </AdminPage>
  <div v-else-if="!def || !ready" class="page page-narrow" aria-busy="true" aria-label="Loading">
    <div class="page-head"><div class="page-head-main skel-stack"><span class="skeleton skel-title"></span><span class="skeleton skel-line skel-w40"></span></div></div>
    <div class="skel-stack"><span class="skeleton skel-block"></span><span class="skeleton skel-block"></span><span class="skeleton skel-block"></span></div>
  </div>
  <AdminPage v-else :title="heading" :crumb="detailLabel" :intro="def.help" :crumbs="crumbs" wide :body-class="'model-' + def.key">
    <form :id="def.key + '_form'" class="df-form" novalidate @submit.prevent="save('stay')">
      <header class="df-head">
        <NuxtLink class="df-back" :to="backTo" :aria-label="nextPath ? 'Back' : 'Back to ' + listTitle" :title="nextPath ? 'Back' : 'Back to ' + listTitle"><i class="icon-arrow-left" aria-hidden="true"></i></NuxtLink>
        <div class="df-titles">
          <h1 class="df-title">
            <span class="df-name">{{ heading }}</span>
            <span v-if="adding" class="badge badge-info">New</span>
            <span v-else-if="stateField" class="badge badge-dot" :class="values[stateField] ? 'badge-ok' : 'badge-muted'">{{ stateField === 'is_published' ? (values[stateField] ? 'Published' : 'Draft') : (values[stateField] ? 'Visible' : 'Hidden') }}</span>
          </h1>
          <p class="df-sub">
            <span class="form-state" :class="{ 'is-dirty': dirty }" role="status">{{ dirty ? 'Unsaved changes' : adding ? 'Not added yet' : 'All changes saved' }}</span>
            <span v-if="def.help" class="df-help">{{ def.help }}</span>
          </p>
        </div>
        <div class="df-actions">
          <a v-if="viewHref && !adding" :href="viewHref" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="icon-external-link" aria-hidden="true"></i>View on site</a>
          <button type="button" class="btn btn-ghost btn-sm" :disabled="!dirty || busy" @click="discard">Discard</button>
          <AdminDropdown v-model:open="moreOpen" align="right">
            <template #trigger="{ toggle, open }">
              <button type="button" class="btn btn-secondary btn-icon btn-sm" data-trigger aria-haspopup="menu" :aria-expanded="open" aria-label="More ways to save" @click="toggle"><i class="icon-ellipsis" aria-hidden="true"></i></button>
            </template>
            <button type="button" class="menu-item" role="menuitem" @click="save('close')"><i class="icon-check" aria-hidden="true"></i>Save and close</button>
            <button v-if="!def.singleton" type="button" class="menu-item" role="menuitem" @click="save('another')"><i class="icon-plus" aria-hidden="true"></i>Save and add another</button>
          </AdminDropdown>
          <button type="submit" class="btn btn-primary btn-sm" :disabled="busy">{{ busy ? 'Saving…' : adding ? 'Add ' + kind : 'Save changes' }}</button>
        </div>
      </header>

      <div v-if="hasErrors || errors._form" class="alert alert-bad" role="alert">
        <i class="icon-circle-alert" aria-hidden="true"></i>
        <p>{{ hasErrors ? 'Some fields need your attention. They are marked below.' : errors._form }}</p>
      </div>
      <nav v-if="jump.length >= 3" class="form-jump" aria-label="Sections of this form">
        <button v-for="j in jump" :key="j.key" type="button" class="chip" :class="{ 'chip-on': spy.active.value === j.key }" :aria-current="spy.active.value === j.key ? 'true' : undefined" @click="scrollTo(j.key)">{{ j.name }}</button>
      </nav>

      <div class="df-layout" :class="{ 'has-rail': railNames.length || (!adding && !def.noDelete) }">
        <div class="df-main">
      <section v-for="(s, si) in sets" :id="'set' + si" :key="si" class="form-section">
        <div class="form-section-head">
          <h2>{{ sectionTitle(s, si) }}</h2>
          <p v-if="sectionHelp(s)" v-html="sectionHelp(s)"></p>
          <button v-if="s.collapse" type="button" class="collapse-toggle" :aria-expanded="folded['set' + si] === false" @click="folded['set' + si] = folded['set' + si] === false">
            <i :class="folded['set' + si] === false ? 'icon-chevron-up' : 'icon-chevron-down'" aria-hidden="true"></i>{{ folded['set' + si] === false ? 'Hide fields' : 'Show fields' }}
          </button>
        </div>
        <div v-show="!s.collapse || folded['set' + si] === false" class="form-section-body">
          <div class="field-grid">
            <template v-for="(row, ri) in s.rows" :key="ri">
              <AdminField v-for="n in row" :key="n" v-model="values[n]" :class="colFor(row.length)" :field="fieldOf(n)" :error="err(n)" :values="values" />
            </template>
          </div>
        </div>
      </section>

      <section v-for="inl in def.inlines" :id="'inline-' + inl.key" :key="inl.key" class="form-section">
        <div class="form-section-head">
          <h2>{{ inl.plural }}</h2>
          <p>{{ inlineRows[inl.key]!.length }} {{ inlineRows[inl.key]!.length === 1 ? inl.name.toLowerCase() : inl.plural.toLowerCase() }}. Drag to reorder, or use the arrows.</p>
          <button v-if="inlineRows[inl.key]!.length" type="button" class="collapse-toggle" @click="toggleAll(inl.key)"><i :class="allClosed(inl.key) ? 'icon-chevrons-up-down' : 'icon-chevrons-down-up'" aria-hidden="true"></i>{{ allClosed(inl.key) ? 'Open all' : 'Close all' }}</button>
        </div>
        <div class="form-section-body">
          <p v-if="err(inl.key)" class="field-error">{{ err(inl.key) }}</p>
          <div v-if="inlineRows[inl.key]!.length" class="block-list">
            <div v-for="(r, i) in inlineRows[inl.key]" :key="r._k" class="block-row"
              :class="{ 'is-open': !r._closed, 'is-deleted': r._delete, 'is-over': drag.key === inl.key && drag.over === i && drag.from !== i }"
              @dragover="dragOverRow(inl.key, i, $event)" @drop.prevent="dragDrop(inl.key, i)">
              <div class="block-head">
                <span class="drag-handle" draggable="true" title="Drag to reorder" @dragstart="dragStart(inl.key, i, $event)" @dragend="dragEnd"><i class="icon-grip-vertical" aria-hidden="true"></i></span>
                <button type="button" class="block-toggle" :aria-expanded="!r._closed" @click="r._closed = !r._closed">
                  <i class="icon-chevron-right chev" aria-hidden="true"></i>
                  <span class="badge badge-muted">{{ typeLabel(inl.key, r) }}</span>
                  <span class="block-summary">{{ r._delete ? 'Will be deleted when you save' : inlineLabel(inl.key, r) }}</span>
                </button>
                <button v-if="stateName(inl.key) && !r._delete" type="button" class="switch" :class="{ 'switch-on': r[stateName(inl.key)!] }" role="switch" :aria-checked="!!r[stateName(inl.key)!]"
                  :aria-label="childField(inl.key, stateName(inl.key)!).label || 'Visible'" @click="r[stateName(inl.key)!] = !r[stateName(inl.key)!]"></button>
                <button type="button" class="btn btn-ghost btn-icon btn-sm" :disabled="i === 0" aria-label="Move up" @click="move(inl.key, i, i - 1)"><i class="icon-arrow-up" aria-hidden="true"></i></button>
                <button type="button" class="btn btn-ghost btn-icon btn-sm" :disabled="i === inlineRows[inl.key]!.length - 1" aria-label="Move down" @click="move(inl.key, i, i + 1)"><i class="icon-arrow-down" aria-hidden="true"></i></button>
                <button v-if="r.id" type="button" class="btn btn-ghost btn-sm" :class="{ 'btn-icon': !r._delete }" :aria-label="r._delete ? 'Keep this ' + inl.name.toLowerCase() : 'Delete this ' + inl.name.toLowerCase()" @click="r._delete = !r._delete"><i :class="r._delete ? 'icon-undo-2' : 'icon-trash-2'" aria-hidden="true"></i><template v-if="r._delete">Undo</template></button>
                <button v-else type="button" class="btn btn-ghost btn-icon btn-sm" :aria-label="'Remove this ' + inl.name.toLowerCase()" @click="removeNew(inl.key, i)"><i class="icon-x" aria-hidden="true"></i></button>
              </div>
              <div v-if="!r._closed && !r._delete" class="block-body">
                <section v-for="(s, si) in childOf(inl.key).inlineFieldsets" :key="si" class="form-section">
                  <div v-if="s.title || s.description" class="form-section-head">
                    <h2 v-if="s.title">{{ s.title }}</h2>
                    <p v-if="s.description" v-html="s.description"></p>
                    <button v-if="s.collapse" type="button" class="collapse-toggle" @click="innerFold[r._k + si] = fold(r._k + si)"><i :class="fold(r._k + si) ? 'icon-chevron-down' : 'icon-chevron-up'" aria-hidden="true"></i>{{ fold(r._k + si) ? 'Show fields' : 'Hide fields' }}</button>
                  </div>
                  <div v-show="!s.collapse || !fold(r._k + si)" class="field-grid">
                    <template v-for="(row, ri) in s.rows" :key="ri">
                      <AdminField v-for="n in row" :key="n" v-model="r[n]" :class="colFor(row.length)" :field="childField(inl.key, n)"
                        :id="'id_' + inl.key + '-' + i + '-' + n" :error="err(inl.key + '.' + i + '.' + n)" :values="r" />
                    </template>
                  </div>
                </section>
              </div>
            </div>
          </div>
          <p v-else class="field-help">Nothing here yet.</p>
          <button type="button" class="btn btn-secondary btn-sm block-add" @click="addInline(inl.key)"><i class="icon-plus" aria-hidden="true"></i>Add {{ inl.name.toLowerCase() }}</button>
        </div>
      </section>

        </div>
        <aside class="df-rail">
      <section v-if="railNames.length" id="settings" class="form-section">
        <div class="form-section-head"><h2>Settings</h2><p>Visibility, order and other options.</p></div>
        <div class="form-section-body">
          <div class="field-grid">
            <AdminField v-for="n in railNames" :key="n" v-model="values[n]" class="col-6" :field="fieldOf(n)" :error="err(n)" :values="values" />
          </div>
        </div>
      </section>

      <section v-if="!adding && !def.noDelete" class="form-section danger-zone">
        <div class="danger-row">
          <div class="danger-text"><b>Delete this {{ kind }}</b><span>“{{ values.__label }}” is removed from your website. This cannot be undone.</span></div>
          <button type="button" class="btn btn-danger" @click="remove"><i class="icon-trash-2" aria-hidden="true"></i>Delete</button>
        </div>
      </section>
        </aside>
      </div>
    </form>
  </AdminPage>
</template>
