<script setup lang="ts">
// Projects list (port of the previous site changelist for CaseStudy): search, filters, switches that save by themselves,
// drag to reorder, bulk actions, "view on site".
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const route = useRoute()
const router = useRouter()

const FILTERS = ['is_published', 'access', 'show_on_board', 'show_on_home', 'show_on_works', 'category']
const query = computed(() => Object.fromEntries(Object.entries(route.query).filter(([k, v]) => (k === 'q' || k === 'page' || k === 'per_page' || FILTERS.includes(k)) && v)))
const { data, refresh, status } = useAsyncData('admin-projects', () => api('/projects', { query: query.value }) as Promise<any>, { watch: [query] })
const { data: schema } = useAsyncData('admin-project-schema', () => api('/projects/schema') as Promise<any>)

const preview = ref<{ url: string; title: string } | null>(null)
const rows = ref<any[]>([])
watch(data, (d) => { rows.value = d ? d.rows.map((r: any) => ({ ...r })) : [] }, { immediate: true })

const search = ref(String(route.query.q || ''))
function go(extra: Record<string, any>) { router.push({ path: '/admin/projects/', query: { ...query.value, page: undefined, ...extra } }) }
const activeFilters = computed(() => FILTERS.some((k) => route.query[k]))
const pick = (k: string) => String(route.query[k] || '')
function toggleChip(k: string) { go({ [k]: pick(k) === '1' ? undefined : '1' }) }
const WHERE: [string, string, string][] = [['show_on_board', 'Board', 'icon-layout-grid'], ['show_on_home', 'Home', 'icon-house'], ['show_on_works', 'Works', 'icon-briefcase']]
// one "Status" menu covers published / hidden and where a project is shown
const STATUS_OPTIONS: [string, string][] = [['', 'All statuses'], ['pub', 'Published'], ['hid', 'Hidden'], ['show_on_board', 'On board'], ['show_on_home', 'On homepage'], ['show_on_works', 'On works page']]
const statusValue = computed(() => pick('show_on_board') === '1' ? 'show_on_board' : pick('show_on_home') === '1' ? 'show_on_home' : pick('show_on_works') === '1' ? 'show_on_works' : pick('is_published') === '1' ? 'pub' : pick('is_published') === '0' ? 'hid' : '')
function setStatus(v: string) {
  go({ is_published: v === 'pub' ? '1' : v === 'hid' ? '0' : undefined, show_on_board: v === 'show_on_board' ? '1' : undefined, show_on_home: v === 'show_on_home' ? '1' : undefined, show_on_works: v === 'show_on_works' ? '1' : undefined })
}
function clearAll() { router.push({ path: '/admin/projects/', query: {} }); search.value = '' }

// Switches and the order number save the moment they change
async function quick(r: any, field: string) {
  try {
    await api(`/projects/${r.id}/quick`, { method: 'PATCH', body: { [field]: r[field] } })
    ui.saved('Saved. Your website is updated.')
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not save that change.', 'error')
    await refresh()
  }
}

function flip(r: any, field: string) { r[field] = !r[field]; quick(r, field) }

// Drag a row by its handle
const armed = ref(false)
const dragging = ref<number | null>(null)
function over(e: DragEvent, i: number) {
  if (dragging.value === null || dragging.value === i) return
  e.preventDefault()
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const target = e.clientY < r.top + r.height / 2 ? i : i + 1
  const [moved] = rows.value.splice(dragging.value, 1)
  const at = target > dragging.value ? target - 1 : target
  rows.value.splice(at, 0, moved)
  dragging.value = at
}
async function drop() {
  if (dragging.value === null) return
  dragging.value = null
  armed.value = false
  rows.value.forEach((r, i) => { r.order = i + 1 })
  await api('/projects/reorder', { method: 'POST', body: { ids: rows.value.map((r) => r.id) } })
  ui.saved('Saved. Your website is updated.')
}

// Bulk actions
const selected = ref<number[]>([])
const { picking, start: pickStart, toggle: pickToggle } = useDragSelect(selected)
const allChecked = computed({
  get: () => rows.value.length > 0 && selected.value.length === rows.value.length,
  set: (v) => { selected.value = v ? rows.value.map((r) => r.id) : [] },
})
async function runAction(key: string) {
  if (!selected.value.length) { ui.toast('Select at least one project first.', 'warning'); return }
  const label = schema.value.bulk_actions.find((a: any) => a.key === key)?.label
  await api('/projects/bulk', { method: 'POST', body: { action: key, ids: selected.value } })
  ui.toast(`${label}: ${selected.value.length} project${selected.value.length === 1 ? '' : 's'} changed.`, 'success')
  selected.value = []
  await refresh()
}
const pages = computed(() => (data.value ? Math.max(1, Math.ceil(data.value.total / data.value.per_page)) : 1))
</script>

<template>
  <AdminPage title="Projects" place="projects" wide>
    <div class="s-page">
      <AdminSpecialHead title="Projects" sub="Your case studies.">
        <NuxtLink class="btn btn-primary" to="/admin/projects/new/"><i class="icon-plus" aria-hidden="true"></i>New project</NuxtLink>
      </AdminSpecialHead>

      <template v-if="data">
        <div v-if="selected.length" class="bulkbar" role="region" aria-label="Bulk actions">
          <strong>{{ selected.length }} selected</strong>
          <AdminDropdown>
            <template #trigger="{ toggle, open }"><button type="button" class="btn btn-secondary btn-sm" data-trigger aria-haspopup="menu" :aria-expanded="open" @click="toggle">Actions<i class="icon-chevron-down" aria-hidden="true"></i></button></template>
            <button v-for="a in schema?.bulk_actions" :key="a.key" type="button" class="menu-item" role="menuitem" @click="runAction(a.key)">{{ a.label.replace(/ selected/i, '').replace(/ \(unpublish\)/i, '') }}</button>
          </AdminDropdown>
          <span class="spacer"></span>
          <button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Clear selection" title="Clear selection" @click="selected = []"><i class="icon-x" aria-hidden="true"></i></button>
        </div>
        <div v-else class="toolbar">
          <form class="toolbar-search" role="search" @submit.prevent="go({ q: search || undefined })">
            <i class="icon-search" aria-hidden="true"></i>
            <input v-model="search" class="input" type="search" name="q" placeholder="Search projects" aria-label="Search projects" />
          </form>
          <div class="filters">
            <AdminSelect :model-value="statusValue" aria-label="Status" :options="STATUS_OPTIONS" @change="setStatus" />
            <AdminSelect :model-value="pick('access')" aria-label="Access" :options="[['', 'Any access'], ['public', 'Public'], ['password', 'Password protected']]" @change="(v: string) => go({ access: v || undefined })" />
            <AdminSelect v-if="data.categories?.length" :model-value="pick('category')" aria-label="Category" :options="[['', 'All categories'], ...data.categories.map((c: string) => [c, c] as [string, string])]" @change="(v: string) => go({ category: v || undefined })" />
            <button v-if="activeFilters || query.q" type="button" class="btn btn-ghost btn-sm" @click="clearAll">Clear filters</button>
          </div>
          <span class="s-count">{{ data.total }} project{{ data.total === 1 ? '' : 's' }}</span>
        </div>

        <div v-fit class="table-wrap table-sticky">
          <table v-if="rows.length" class="table" :class="{ 'is-picking': picking }">
            <thead>
              <tr>
                <th class="cell-grip"></th>
                <th class="cell-check"><input v-model="allChecked" class="check" type="checkbox" aria-label="Select all" /></th>
                <th>Project</th><th>Category</th><th class="cell-flag">Published</th><th class="cell-flag">Board</th><th class="cell-flag">Home</th><th class="cell-flag">Works</th>
                <th class="cell-actions"><span class="s-sr">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in rows" :key="r.id" :data-rid="r.id" :draggable="armed" :class="{ 's-dragging': dragging === i }"
                  @dragstart="dragging = i; ($event.dataTransfer as DataTransfer).effectAllowed = 'move'; ($event.dataTransfer as DataTransfer).setData('text/plain', '')"
                  @dragover="over($event, i)" @dragend="drop">
                <td class="cell-grip"><span class="drag-handle" title="Drag to reorder" @mousedown="armed = pages <= 1" @mouseup="armed = false"><i class="icon-grip-vertical" aria-hidden="true"></i></span></td>
                <td class="cell-check" @pointerdown.prevent="pickStart(r.id, $event)" @mousedown.prevent><input class="check" type="checkbox" :checked="selected.includes(r.id)" :aria-label="`Select ${r.title}`" @click.prevent @keydown.space.prevent="pickToggle(r.id)" /></td>
                <td>
                  <NuxtLink class="s-project" :to="`/admin/projects/${r.id}/`">
                    <img v-if="r.thumb" class="thumb" :src="r.thumb" alt="" /><span v-else class="thumb"></span>
                    <span class="s-project-text">
                      <span class="cell-title">{{ r.title }} <i v-if="r.is_protected" class="icon-lock s-lock" title="Password protected" aria-hidden="true"></i></span>
                      <span class="cell-muted s-code">{{ r.slug || '' }}</span>
                    </span>
                  </NuxtLink>
                </td>
                <td class="cell-muted">{{ r.category || '-' }}</td>
                <td class="cell-flag"><input class="check" type="checkbox" :checked="!!r.is_published" :aria-label="`Published: ${r.title}`" @change="flip(r, 'is_published')" /></td>
                <td class="cell-flag"><input class="check" type="checkbox" :checked="!!r.show_on_board" :aria-label="`On board: ${r.title}`" @change="flip(r, 'show_on_board')" /></td>
                <td class="cell-flag"><input class="check" type="checkbox" :checked="!!r.show_on_home" :aria-label="`On homepage: ${r.title}`" @change="flip(r, 'show_on_home')" /></td>
                <td class="cell-flag"><input class="check" type="checkbox" :checked="!!r.show_on_works" :aria-label="`On works page: ${r.title}`" @change="flip(r, 'show_on_works')" /></td>
                <td class="cell-actions">
                  <button type="button" class="btn btn-ghost btn-icon btn-sm" :aria-label="`Preview ${r.title}`" title="Preview on the site" @click="preview = { url: r.card_link, title: r.title }"><i class="icon-eye" aria-hidden="true"></i></button>
                  <NuxtLink class="btn btn-ghost btn-icon btn-sm" :to="`/admin/projects/${r.id}/`" :aria-label="`Edit ${r.title}`" title="Edit"><i class="icon-pen" aria-hidden="true"></i></NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
          <AdminEmpty v-else :art="activeFilters || query.q ? 'search' : 'projects'" :title="activeFilters || query.q ? 'No matches' : 'No projects yet'">
            <p v-if="activeFilters || query.q">No projects match these filters.</p>
            <p v-else>Use “New project” at the top of the page to add your first one.</p>
            <button v-if="activeFilters || query.q" type="button" class="btn btn-secondary" @click="clearAll">Clear filters</button>
          </AdminEmpty>
        </div>

        <AdminPager :total="data.total" :page="data.page" :per-page="data.per_page" @page="(n) => go({ page: n })" @size="(n) => go({ per_page: n, page: undefined })" />
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="table" />
    </div>
    <AdminPreview v-if="preview" :url="preview.url" :title="preview.title" @close="preview = null" />
  </AdminPage>
</template>
