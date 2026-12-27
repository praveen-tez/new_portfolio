<script setup lang="ts">
// Inbox: search, read/unread and date filters, delete selected.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const session = useAdminSession()
const route = useRoute()
const router = useRouter()

const KEYS = ['q', 'page', 'per_page', 'is_read', 'range']
const query = computed(() => Object.fromEntries(Object.entries(route.query).filter(([k, v]) => KEYS.includes(k) && v)))
const { data, refresh, status } = useAsyncData('admin-messages', () => api('/messages', { query: query.value }) as Promise<any>, { watch: [query] })

const search = ref(String(route.query.q || ''))
function go(extra: Record<string, any>) { router.push({ path: '/admin/messages/', query: { ...query.value, page: undefined, ...extra } }) }
const pick = (k: string) => String(route.query[k] || '')
const filtered = computed(() => !!(route.query.is_read || route.query.range || route.query.q))
function clearAll() { search.value = ''; router.push({ path: '/admin/messages/', query: {} }) }

const READ = [['', 'All'], ['0', 'Unread'], ['1', 'Read']]

function when(iso: string) {
  const d = new Date(iso.includes('T') || iso.endsWith('Z') ? iso : iso.replace(' ', 'T') + 'Z')
  return isNaN(d.getTime()) ? iso : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
const digits = (v: string) => (v || '').replace(/\D/g, '')

const selected = ref<number[]>([])
const { picking, start: pickStart, toggle: pickToggle } = useDragSelect(selected)
const allChecked = computed({
  get: () => !!data.value && data.value.rows.length > 0 && selected.value.length === data.value.rows.length,
  set: (v) => { selected.value = v ? data.value.rows.map((r: any) => r.id) : [] },
})
async function remove() {
  if (!selected.value.length) return
  if (!(await ui.confirm({ title: 'Delete the selected messages?', what: `${selected.value.length} message(s)`, where: 'They cannot be brought back.', yes: 'Yes, delete' }))) return
  await api('/messages/bulk', { method: 'POST', body: { action: 'delete', ids: selected.value } })
  ui.toast(`Deleted ${selected.value.length} message${selected.value.length === 1 ? '' : 's'}.`, 'success')
  selected.value = []
  await refresh(); await session.refresh()
}
const pages = computed(() => (data.value ? Math.max(1, Math.ceil(data.value.total / data.value.per_page)) : 1))
</script>

<template>
  <AdminPage title="Messages" place="messages" wide>
    <div class="s-page">
      <AdminSpecialHead title="Messages" sub="Everything sent through your contact form, newest first." />

      <template v-if="data">
        <div v-if="selected.length" class="bulkbar" role="region" aria-label="Bulk actions">
          <strong>{{ selected.length }} selected</strong>
          <button type="button" class="btn btn-danger btn-sm" @click="remove"><i class="icon-trash-2" aria-hidden="true"></i>Delete</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="selected = []">Clear selection</button>
        </div>
        <div v-else class="toolbar">
          <form class="toolbar-search" role="search" @submit.prevent="go({ q: search || undefined })">
            <i class="icon-search" aria-hidden="true"></i>
            <input v-model="search" class="input" type="search" name="q" placeholder="Search messages" aria-label="Search messages" />
          </form>
          <div class="filters">
            <button v-for="[v, l] in READ" :key="v" type="button" class="chip" :class="{ 'chip-on': pick('is_read') === v }" :aria-pressed="pick('is_read') === v" @click="go({ is_read: v || undefined })">
              {{ l }}<template v-if="v === '0' && data.unread"> ({{ data.unread }})</template>
            </button>
            <AdminSelect :model-value="pick('range')" aria-label="Received" :options="[['', 'Any time'], ['today', 'Today'], ['7days', 'Past 7 days'], ['month', 'This month'], ['year', 'This year']]" @change="(v: string) => go({ range: v || undefined })" />
            <button v-if="filtered" type="button" class="btn btn-ghost btn-sm" @click="clearAll">Clear filters</button>
          </div>
          <span class="s-count">{{ data.total }} message{{ data.total === 1 ? '' : 's' }}</span>
        </div>

        <div class="table-wrap table-sticky">
          <table v-if="data.rows.length" class="table s-inbox" :class="{ 'is-picking': picking }">
            <thead>
              <tr>
                <th class="cell-check"><input v-model="allChecked" class="check" type="checkbox" aria-label="Select all" /></th>
                <th>From</th><th>Message</th><th>Received</th><th class="cell-actions"><span class="s-sr">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in data.rows" :key="r.id" :data-rid="r.id" :class="{ 's-unread-row': !r.is_read }">
                <td class="cell-check" @pointerdown.prevent="pickStart(r.id, $event)" @mousedown.prevent><input class="check" type="checkbox" :checked="selected.includes(r.id)" :aria-label="`Select message from ${r.name}`" @click.prevent @keydown.space.prevent="pickToggle(r.id)" /></td>
                <td>
                  <NuxtLink class="s-from" :to="`/admin/messages/${r.id}/`">
                    <span class="s-dot" :class="{ 's-dot-on': !r.is_read }" :title="r.is_read ? 'Read' : 'Unread'"></span>
                    <span><span class="cell-title" :class="{ 's-unread': !r.is_read }">{{ r.name }}</span><span class="cell-muted s-sub">{{ r.email }}</span></span>
                  </NuxtLink>
                </td>
                <td class="cell-muted s-clip s-snippet"><NuxtLink :to="`/admin/messages/${r.id}/`">{{ r.message }}</NuxtLink></td>
                <td class="cell-muted s-nowrap">{{ when(r.created_at) }}</td>
                <td class="cell-actions">
                  <a v-if="digits(r.phone)" class="btn btn-ghost btn-icon btn-sm" :href="`https://wa.me/${digits(r.phone)}`" target="_blank" rel="noopener" :aria-label="`Reply to ${r.name} on WhatsApp`" title="Reply on WhatsApp"><i class="icon-message-circle" aria-hidden="true"></i></a>
                  <a class="btn btn-ghost btn-icon btn-sm" :href="`mailto:${r.email}`" :aria-label="`Reply to ${r.name} by email`" title="Reply by email"><i class="icon-mail" aria-hidden="true"></i></a>
                </td>
              </tr>
            </tbody>
          </table>
          <AdminEmpty v-else :art="filtered ? 'search' : 'inbox'" :title="filtered ? 'No matches' : 'No messages yet'">
            <p v-if="filtered">No messages match these filters.</p>
            <p v-else>They show up here when someone uses your contact form.</p>
            <button v-if="filtered" type="button" class="btn btn-secondary" @click="clearAll">Clear filters</button>
            <a v-else class="btn btn-secondary" href="/contact/" target="_blank" rel="noopener">Open contact page</a>
          </AdminEmpty>
        </div>

        <AdminPager :total="data.total" :page="data.page" :per-page="data.per_page" @page="(n) => go({ page: n })" @size="(n) => go({ per_page: n, page: undefined })" />
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="table" />
    </div>
  </AdminPage>
</template>
