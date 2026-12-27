<script setup lang="ts">
// The list screen for any resource: search, filters, sortable table, switches that save by themselves, drag to reorder, bulk delete.
import type { ResourceDef, FieldDef } from '../../../server/admin/resources'
import { parentOf } from '../../../server/admin/resources'
import { labelOf } from '../../../server/admin/fields'

const props = defineProps<{ resource: string }>()
const route = useRoute()
const api = useAdminApi()
const ui = useAdminUi()
const resources = useAdminResources()

const def = ref<ResourceDef | null>(null)
const data = ref<{ items: any[]; total: number; page: number; pages: number; per_page: number; facets: Record<string, string[]> } | null>(null)
const search = ref('')
const selected = ref<number[]>([])
const { picking, start: pickStart, toggle: pickToggle } = useDragSelect(selected)
const loading = ref(false)
const dragId = ref<number | null>(null)
const NOT_FOUND = ref(false)
const sentence = (s: string) => s.replace(/\s*\(.*\)\s*$/, '').replace(/^./, (c) => c.toUpperCase()).replace(/(?<=.)\b([A-Z])([a-z]+)\b/g, (_m, a, b) => a.toLowerCase() + b)

const q = computed(() => route.query)
const sort = computed(() => String(q.value.sort ?? ''))
const activeFilters = computed(() => Object.keys(q.value).filter((k) => k.startsWith('f.') && q.value[k]))

const syncing = ref(false)
// reload the list; for blog posts also look for new posts on the connected Medium account first
async function refreshList() {
  if (def.value?.key === 'blogpost') {
    syncing.value = true
    try {
      const r: any = await api('/medium/import', { method: 'POST', body: {} })
      if (r?.added) ui.toast(r.message, 'success')
    } catch { /* not connected or Medium unreachable: just reload the list */ } finally { syncing.value = false }
  }
  await load()
}
async function load() {
  const all = await resources.load()
  const d = all[props.resource]
  if (!d || d.inlineOnly) { NOT_FOUND.value = true; return }
  if (def.value && def.value.key !== d.key) data.value = null // show the loading state, not the previous list
  def.value = d
  NOT_FOUND.value = false
  search.value = String(q.value.q ?? '')
  const query: Record<string, any> = { ...q.value }
  loading.value = true
  try { data.value = await api('/r/' + d.key, { query }) } finally { loading.value = false }
  selected.value = []
}
watch(() => [props.resource, route.query], load, { immediate: true })

function go(extra: Record<string, any>) {
  const query: Record<string, any> = { ...route.query, ...extra }
  for (const k of Object.keys(query)) if (query[k] === '' || query[k] === undefined || query[k] === null) delete query[k]
  return navigateTo({ path: route.path, query })
}
const doSearch = () => { clearTimeout(searchTimer); if (search.value.trim() !== String(route.query.q ?? '')) go({ q: search.value.trim(), page: undefined }) }
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(search, () => { clearTimeout(searchTimer); searchTimer = setTimeout(doSearch, 350) })
onBeforeUnmount(() => clearTimeout(searchTimer))
const clearAll = () => { search.value = ''; return navigateTo({ path: route.path }) }
const colField = (name: string): FieldDef | undefined => def.value?.fields.find((f) => f.name === name)
const toolMenu = ref(false)
const ORIGIN_ICON: Record<string, string> = { written: 'icon-pen-line', medium: 'icon-newspaper', linkedin: 'icon-briefcase', file: 'icon-file-text', link: 'icon-link' }
const HEADS: Record<string, string> = { copy_url: 'URL to paste', origin: 'Source', on_medium: 'On Medium', on_linkedin: 'On LinkedIn' }
const head = (name: string) => HEADS[name] ?? (colField(name) ? labelOf(colField(name)!) : name)
const sortable = (name: string) => !!colField(name)
const sortState = (name: string) => (sort.value === name ? 'ascending' : sort.value === '-' + name ? 'descending' : '')
const toggleSort = (name: string) => go({ sort: sort.value === name ? '-' + name : name, page: undefined })
const editable = (name: string) => def.value?.list.editable?.includes(name)
const draggable = computed(() => !!def.value?.list.editable?.includes('order') && (data.value?.items.length ?? 0) > 1 && !sort.value && (data.value?.pages ?? 1) <= 1)
const canAdd = computed(() => !!def.value && !def.value.noAdd && !(def.value.singleton && (data.value?.total ?? 0) > 0))
const labelOfChoice = (f: FieldDef | undefined, v: any) => f?.choices?.find(([x]) => x === v)?.[1] ?? v
const short = (v: any) => (typeof v === 'string' && v.length > 400 ? v.slice(0, 400) : v) // long text is cut to fit by the table cell itself
// picture shown next to the first column (the image field, or its "_url" twin)
const thumbOf = (row: any): string => { for (const n of def.value?.list.thumb ?? []) if (row[n]) return String(row[n]); return '' }
const hasThumb = computed(() => !!def.value?.list.thumb?.length)
const shapeOf = computed(() => def.value?.list.thumbShape ?? 'square')
const initials = (s: string) => String(s || '?').trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')
const quick = ref<any>(null)
const preview = ref<{ url: string; title: string } | null>(null)
// every record opens the page of the portfolio where it appears (the homepage if it has no page of its own)
const previewOf = (row: any) => previewUrlFor(def.value?.key ?? '', row) ?? '/'
// the eye opens the page as visitors see it; records with no page of their own show their details instead
function eye(row: any) { preview.value = { url: previewOf(row), title: row.__label } }
const fmtDate = (v: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  if (m) return new Date(+m[1]!, +m[2]! - 1, +m[3]!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}
const editHref = (row: any) => '/admin/r/' + def.value!.key + '/' + row.id + '/'

// switches and number boxes save as soon as they change
async function change(row: any, name: string, value: any) {
  ui.saved('Saving…')
  try {
    const saved = await api<any>('/r/' + def.value!.key + '/' + row.id, { method: 'PATCH', body: { [name]: value } })
    Object.assign(row, saved)
    ui.saved('Saved. Your website is updated.')
  } catch (e) {
    ui.saved(api.errors(e)[name] || 'Not saved. Reload the page and try again.', true)
  }
}
const onInput = (row: any, name: string, e: Event) => {
  const el = e.target as HTMLInputElement
  const f = colField(name)
  change(row, name, f?.type === 'number' ? Number(el.value) : el.value)
}
async function flip(row: any, name: string) {
  const next = !row[name]
  row[name] = next // shown at once, put back if it does not save
  ui.saved('Saving…')
  try {
    const saved = await api<any>('/r/' + def.value!.key + '/' + row.id, { method: 'PATCH', body: { [name]: next } })
    Object.assign(row, saved)
    ui.saved('Saved. Your website is updated.')
  } catch (e) {
    row[name] = !next
    ui.saved(api.errors(e)[name] || 'Not saved. Reload the page and try again.', true)
  }
}

// drag to reorder
function dragStart(row: any, e: DragEvent) { dragId.value = row.id; e.dataTransfer!.effectAllowed = 'move'; e.dataTransfer!.setData('text/plain', '') }
function dragOver(row: any, e: DragEvent) {
  if (dragId.value === null || dragId.value === row.id || !data.value) return
  e.preventDefault()
  const items = data.value.items
  const from = items.findIndex((r) => r.id === dragId.value)
  const [moved] = items.splice(from, 1)
  let to = items.findIndex((r) => r.id === row.id)
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (e.clientY > rect.top + rect.height / 2) to++
  items.splice(to, 0, moved!)
}
async function dragEnd() {
  if (dragId.value === null || !data.value) return
  dragId.value = null
  ui.saved('Saving…')
  try {
    await api('/r/' + def.value!.key + '/reorder', { method: 'POST', body: { ids: data.value.items.map((r) => r.id) } })
    ui.saved('Saved. Your website is updated.')
    await load()
  } catch { ui.saved('Not saved. Reload the page and try again.', true) }
}

// bulk actions
const allOn = computed(() => !!data.value?.items.length && selected.value.length === data.value.items.length)
const someOn = computed(() => selected.value.length > 0 && !allOn.value)
const toggleAll = () => { selected.value = allOn.value ? [] : data.value!.items.map((r) => r.id) }
async function runAction(key: string, ids: number[] = selected.value, label = '') {
  if (!ids.length) return
  const d = def.value!
  if (key === 'delete') {
    const what = label ? `Delete “${label}”?` : `Delete ${ids.length} ${ids.length === 1 ? d.name.toLowerCase() : sentence(d.plural).toLowerCase()}?`
    const ok = await ui.confirm({ title: what, where: 'This cannot be undone.', yes: 'Delete', no: 'Cancel', danger: true })
    if (!ok) return
  }
  try {
    const r = await api<{ done: number }>('/r/' + d.key + '/bulk', { method: 'POST', body: { action: key, ids } })
    const noun = r.done === 1 ? d.name.toLowerCase() : sentence(d.plural).toLowerCase()
    const done = key === 'delete' ? 'Deleted' : 'Updated'
    ui.toast(label && key === 'delete' ? `Deleted “${label}”.` : `${done} ${r.done} ${noun}.`)
    await load()
  } catch (e) { ui.toast(api.errors(e)._form || 'That did not work.', 'error') }
}

const copied = ref('')
async function copy(url: string) {
  try { await navigator.clipboard.writeText(location.origin + url); copied.value = url; setTimeout(() => (copied.value = ''), 1500) } catch { /* blocked */ }
}

const crumbs = computed(() => { const p = def.value ? parentOf(def.value) : null; return p ? [p] : [] })
const pageNumbers = computed(() => {
  const total = data.value?.pages ?? 1
  const now = data.value?.page ?? 1
  const out: (number | '…')[] = []
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - now) <= 1) out.push(n)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
})
const viewHref = (row: any) => {
  const u = def.value?.viewUrl
  if (!u) return ''
  const href = u.replace(/\{(\w+)\}/g, (_m, n) => String(row[n] ?? ''))
  return href.includes('//') && !href.startsWith('http') ? '' : href
}
const thumbSrc = (v: string) => (/^(https?:)?\/\//.test(v) || v.startsWith('/') ? v : '/media/' + v)
const placeholderCols = computed(() => (def.value?.list.columns.length ?? 0) + 3)
const filterOptions = (name: string): [string, string][] => {
  const f = colField(name)
  if (f?.type === 'bool') return [['true', 'Yes'], ['false', 'No']]
  if (f?.choices) return f.choices.filter(([v]) => v !== '')
  return (data.value?.facets[name] ?? []).map((v) => [v, v])
}
</script>

<template>
  <AdminPage v-if="NOT_FOUND" title="Not found" wide>
    <AdminEmpty art="error" title="This list doesn’t exist"><p>The address may be out of date.</p><NuxtLink class="btn btn-secondary" to="/admin/">Back to the dashboard</NuxtLink></AdminEmpty>
  </AdminPage>
  <div v-else-if="!def || !data" class="page" aria-busy="true" aria-label="Loading">
    <div class="page-head"><div class="page-head-main skel-stack"><span class="skeleton skel-title"></span><span class="skeleton skel-line skel-w40"></span></div></div>
    <div class="skel-stack"><span class="skeleton skel-search"></span><span v-for="n in 6" :key="n" class="skeleton skel-row"></span></div>
  </div>
  <AdminPage v-else :title="sentence(def.plural)" :intro="def.help" :body-class="'model-' + def.key">
    <template #actions>
      <button type="button" class="btn btn-secondary btn-icon" :disabled="loading || syncing" :title="def.key === 'blogpost' ? 'Refresh and check Medium for new posts' : 'Refresh'" aria-label="Refresh" @click="refreshList"><i class="icon-refresh-cw" :class="{ 'is-spinning': loading || syncing }" aria-hidden="true"></i></button>
      <template v-for="t in def.list.tools" :key="t.to">
        <AdminDropdown v-if="t.menu" v-model:open="toolMenu" align="right">
          <template #trigger="{ toggle, open }">
            <button type="button" class="btn btn-secondary" data-trigger aria-haspopup="menu" :aria-expanded="open" @click="toggle"><i v-if="t.icon" :class="t.icon" aria-hidden="true"></i>{{ t.label }}<i class="icon-chevron-down" aria-hidden="true"></i></button>
          </template>
          <button v-for="m in t.menu" :key="m.to" type="button" class="menu-item menu-item-rich" role="menuitem" @click="toolMenu = false; navigateTo(m.to)">
            <i :class="m.icon" aria-hidden="true"></i><span><b>{{ m.label }}</b><small v-if="m.hint">{{ m.hint }}</small></span>
          </button>
        </AdminDropdown>
        <NuxtLink v-else class="btn btn-secondary" :to="t.to"><i v-if="t.icon" :class="t.icon" aria-hidden="true"></i>{{ t.label }}</NuxtLink>
      </template>
      <NuxtLink v-if="canAdd" class="btn btn-primary" :to="'/admin/r/' + def.key + '/new/'"><i class="icon-plus" aria-hidden="true"></i>New {{ def.name.toLowerCase() }}</NuxtLink>
    </template>

    <div v-if="!selected.length" class="toolbar">
      <form v-if="def.list.search?.length" class="toolbar-search" role="search" @submit.prevent="doSearch">
        <i class="icon-search" aria-hidden="true"></i>
        <input v-model="search" class="input" type="search" name="q" :placeholder="'Search ' + sentence(def.plural).toLowerCase()" :aria-label="'Search ' + sentence(def.plural).toLowerCase()">
      </form>
      <div v-if="def.list.filters?.length" class="filters">
        <AdminSelect v-for="name in def.list.filters" :key="name" :aria-label="'Filter by ' + head(name).toLowerCase()" :model-value="String(route.query['f.' + name] ?? '')"
          :options="[['', head(name) + ': all'], ...filterOptions(name)]" @change="(v: string) => go({ ['f.' + name]: v, page: undefined })" />
        <button v-if="activeFilters.length" type="button" class="btn btn-ghost btn-sm" @click="clearAll">Clear filters</button>
      </div>
      <p class="toolbar-count" aria-live="polite">
        <template v-if="draggable">Drag to reorder · </template>{{ data.total }} {{ data.total === 1 ? def.name.toLowerCase() : sentence(def.plural).toLowerCase() }}
      </p>
    </div>
    <div v-else class="bulkbar" role="region" aria-label="Bulk actions">
      <strong>{{ selected.length }} selected</strong>
      <AdminDropdown v-if="def.actions?.length">
        <template #trigger="{ toggle, open }"><button type="button" class="btn btn-secondary btn-sm" data-trigger aria-haspopup="menu" :aria-expanded="open" @click="toggle">Actions<i class="icon-chevron-down" aria-hidden="true"></i></button></template>
        <button v-for="a in def.actions" :key="a.key" type="button" class="menu-item" role="menuitem" @click="runAction(a.key)">{{ a.label.replace(/ selected/i, '').replace(/ \(unpublish\)/i, '') }}</button>
      </AdminDropdown>
      <button v-if="!def.noDelete" type="button" class="btn btn-danger btn-sm" @click="runAction('delete')"><i class="icon-trash-2" aria-hidden="true"></i>Delete</button>
      <span class="spacer"></span>
      <button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Clear selection" title="Clear selection" @click="selected = []"><i class="icon-x" aria-hidden="true"></i></button>
    </div>

    <div v-if="data.items.length" v-fit class="table-wrap" :aria-busy="loading">
      <table class="table table-sticky" :class="{ 'is-picking': picking }">
        <thead>
          <tr>
            <th v-if="draggable" class="cell-grip"><span class="sr-only">Reorder</span></th>
            <th v-if="!def.noDelete" class="cell-check"><label class="check"><input type="checkbox" :checked="allOn" :indeterminate="someOn" aria-label="Select all on this page" @change="toggleAll"></label></th>
            <th v-if="hasThumb" class="cell-thumb" scope="col">{{ shapeOf === 'avatar' ? 'Photo' : shapeOf === 'logo' ? 'Logo' : 'Image' }}</th>
            <th v-for="c in def.list.columns" :key="c" scope="col" :class="{ 'cell-num': colField(c)?.type === 'number' && !editable(c) }" :aria-sort="sortState(c) || undefined">
              <button v-if="sortable(c)" type="button" class="th-sort" :class="{ 'is-sorted': sortState(c) }" @click="toggleSort(c)">{{ head(c) }}<i v-if="sortState(c)" :class="sortState(c) === 'ascending' ? 'icon-arrow-up' : 'icon-arrow-down'" aria-hidden="true"></i></button>
              <template v-else>{{ head(c) }}</template>
            </th>
            <th class="cell-actions"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(row, ri) in data.items" :key="row.id">
            <tr v-if="def.list.groupBy && (ri === 0 || data.items[ri - 1][def.list.groupBy] !== row[def.list.groupBy])" class="group-row">
              <th :colspan="placeholderCols" scope="colgroup">{{ row[def.list.groupBy] }}</th>
            </tr>
            <tr :data-rid="row.id" :draggable="draggable" :class="{ 'is-dragging': dragId === row.id, 'is-selected': selected.includes(row.id) }" @dragstart="dragStart(row, $event)" @dragover="dragOver(row, $event)" @dragend="dragEnd">
              <td v-if="draggable" class="cell-grip" title="Drag to reorder"><i class="icon-grip-vertical" aria-hidden="true"></i></td>
              <td v-if="!def.noDelete" class="cell-check" @pointerdown.prevent="pickStart(row.id, $event)" @mousedown.prevent><label class="check"><input type="checkbox" :checked="selected.includes(row.id)" :aria-label="'Select ' + row.__label" @click.prevent @keydown.space.prevent="pickToggle(row.id)"></label></td>
              <td v-if="hasThumb" class="cell-thumb">
                <a v-if="thumbOf(row)" class="thumb-box" :class="'thumb-' + shapeOf" :href="thumbSrc(thumbOf(row))" target="_blank" rel="noopener" title="Open full size"><img :src="thumbSrc(thumbOf(row))" alt="" loading="lazy"></a>
                <span v-else class="thumb-box thumb-ph" :class="'thumb-' + shapeOf" aria-hidden="true"><template v-if="shapeOf === 'avatar'">{{ initials(row[def.list.columns[0]!]) }}</template><i v-else class="icon-image"></i></span>
              </td>
              <td v-for="(c, ci) in def.list.columns" :key="c" :class="['col-' + c, { 'cell-num': colField(c)?.type === 'number' && !editable(c) }]">
                <template v-if="editable(c) && colField(c)">
                  <button v-if="colField(c)!.type === 'bool'" type="button" class="switch" :class="{ 'switch-on': row[c] }" role="switch" :aria-checked="!!row[c]" :aria-label="head(c) + ': ' + row.__label" @click="flip(row, c)"></button>
                  <input v-else-if="colField(c)!.type === 'number'" type="number" class="input input-sm input-num" :value="row[c]" :aria-label="head(c) + ': ' + row.__label" @change="onInput(row, c, $event)" @keydown.enter.prevent="onInput(row, c, $event)">
                  <AdminSelect v-else-if="colField(c)!.type === 'select'" small :model-value="row[c]" :options="colField(c)!.choices" :aria-label="head(c) + ': ' + row.__label" @change="(v: string) => onInput(row, c, { target: { value: v } } as any)" />
                  <input v-else type="text" class="input input-sm" :value="row[c]" :aria-label="head(c) + ': ' + row.__label" @change="onInput(row, c, $event)">
                </template>
                <template v-else>
                  <NuxtLink v-if="ci === 0 && def.list.sub && row[def.list.sub]" class="cell-lead" :to="editHref(row)">
                    <span class="cell-stack">
                      <span class="cell-title" :title="labelOfChoice(colField(c), row[c])">{{ labelOfChoice(colField(c), row[c]) || '-' }}</span>
                      <span class="cell-sub" :title="row[def.list.sub]">{{ row[def.list.sub] }}</span>
                    </span>
                  </NuxtLink>
                  <NuxtLink v-else-if="ci === 0" class="cell-title" :to="editHref(row)" :title="String(labelOfChoice(colField(c), row[c]) ?? '')">{{ labelOfChoice(colField(c), row[c]) || '-' }}</NuxtLink>
                  <span v-else-if="c === 'origin'" class="cell-muted">{{ labelOfChoice(colField(c), row[c]) }}</span>
                  <span v-else-if="colField(c)?.type === 'bool' || c === 'on_medium' || c === 'on_linkedin'" class="badge" :class="row[c] ? 'badge-ok' : 'badge-muted'">{{ row[c] ? 'Yes' : 'No' }}</span>
                  <span v-else-if="c === 'copy_url'" class="cell-media"><code class="cell-muted">{{ row.copy_url }}</code><button v-if="row.copy_url" type="button" class="btn btn-secondary btn-sm" @click="copy(row.copy_url)">{{ copied === row.copy_url ? 'Copied' : 'Copy' }}</button></span>
                  <a v-else-if="colField(c)?.type === 'image' && row[c]" :href="thumbSrc(row[c])" target="_blank" rel="noopener" :title="row[c]"><img class="thumb" :src="thumbSrc(row[c])" alt="" loading="lazy"></a>
                  <span v-else-if="c === 'uploaded_at' || colField(c)?.type === 'date'" class="cell-muted">{{ row[c] ? fmtDate(row[c]) : '-' }}</span>
                  <span v-else class="cell-muted" :class="colField(c)?.type === 'textarea' ? 'cell-clip' : 'cell-ellip'" :title="String(labelOfChoice(colField(c), row[c]) ?? '')">{{ short(labelOfChoice(colField(c), row[c])) || '-' }}</span>
                </template>
              </td>
              <td class="cell-actions">
                <button type="button" class="btn btn-ghost btn-icon btn-sm" :aria-label="'Quick view: ' + row.__label" title="Quick view" @click="quick = row"><i class="icon-eye" aria-hidden="true"></i></button>
                <AdminDropdown align="right">
                  <template #trigger="{ toggle, open }">
                    <button type="button" class="btn btn-ghost btn-icon btn-sm" data-trigger aria-haspopup="menu" :aria-expanded="open" :aria-label="'Actions for ' + row.__label" @click="toggle"><i class="icon-ellipsis" aria-hidden="true"></i></button>
                  </template>
                  <button type="button" class="menu-item" role="menuitem" @click="eye(row)"><i class="icon-eye" aria-hidden="true"></i>Preview</button>
                  <NuxtLink class="menu-item" role="menuitem" :to="editHref(row)"><i class="icon-pen" aria-hidden="true"></i>Edit</NuxtLink>
                  <a v-if="viewHref(row)" class="menu-item" role="menuitem" :href="viewHref(row)" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View on site</a>
                  <template v-if="!def.noDelete">
                    <div class="menu-sep" role="separator"></div>
                    <button type="button" class="menu-item menu-item-danger" role="menuitem" @click="runAction('delete', [row.id], row.__label)"><i class="icon-trash-2" aria-hidden="true"></i>Delete</button>
                  </template>
                </AdminDropdown>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <AdminEmpty v-else-if="route.query.q || activeFilters.length" art="search" title="No matches">
      <p>Nothing fits that search or filter. Try fewer words or clear the filters.</p>
    </AdminEmpty>
    <AdminEmpty v-else art="list" :title="`No ${sentence(def.plural).toLowerCase()} yet`">
      <p>{{ canAdd ? 'Use “New ' + def.name.toLowerCase() + '” at the top of the page to add the first one.' : 'Nothing has been added so far.' }}</p>
    </AdminEmpty>

    <AdminPager v-if="data" :total="data.total" :page="data.page" :per-page="data.per_page" @page="(n) => go({ page: n })" @size="(n) => go({ per_page: n, page: undefined })" />
    <AdminQuickView v-if="quick && def" :key="quick.id" :def="def" :row="quick" :edit-href="editHref(quick)" :view-href="viewHref(quick)" @close="quick = null" />
    <AdminPreview v-if="preview" :url="preview.url" :title="preview.title" @close="preview = null" />
  </AdminPage>
</template>
