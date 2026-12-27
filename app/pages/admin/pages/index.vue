<script setup lang="ts">
// Pages: the built-in pages and the pages you made yourself, in two tabs.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const { data, refresh, status } = useAsyncData('admin-pages', () => api('/pages-hub') as Promise<any>)

// The tab you were on is remembered while the browser is open
const tab = ref<'built' | 'own'>('built')
onMounted(() => { try { if (sessionStorage.getItem('studio-pages-tab') === 'own') tab.value = 'own' } catch { /* storage may be blocked */ } })
function open(t: 'built' | 'own') { tab.value = t; try { sessionStorage.setItem('studio-pages-tab', t) } catch { /* ignore */ } }
function arrow(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') open(tab.value === 'built' ? 'own' : 'built')
}

async function toggle(p: any) {
  const ok = await ui.confirm({ title: p.published ? `Hide ${p.title} from your website?` : `Show ${p.title} on your website?` })
  if (!ok) return
  const res: any = await api(`/pages-hub/switch/page/${p.id}`, { method: 'POST' })
  ui.toast(res.message, 'success')
  await refresh()
}
async function remove(p: any) {
  if (!(await ui.confirm({ title: `Delete ${p.title}?`, what: p.title, where: 'It disappears from your website.', yes: 'Yes, delete' }))) return
  await api(`/r/page/${p.id}`, { method: 'DELETE' })
  ui.toast(`Page deleted: ${p.title}.`, 'success')
  await refresh()
}
</script>

<template>
  <AdminPage title="Pages" place="pages" wide>
    <div class="s-page">
      <template v-if="data">
        <AdminSpecialHead :title="data.title" :sub="data.intro">
          <NuxtLink class="btn btn-primary" to="/admin/r/page/new/"><i class="icon-plus" aria-hidden="true"></i>New page</NuxtLink>
        </AdminSpecialHead>

        <div class="tabs" role="tablist" aria-label="Pages" @keydown="arrow">
          <button id="pg-tab-built" type="button" role="tab" class="tab" :class="{ 'tab-on': tab === 'built' }" aria-controls="pg-built" :aria-selected="tab === 'built'" :tabindex="tab === 'built' ? 0 : -1" @click="open('built')">Built-in pages <span class="badge badge-muted">{{ data.built_in.length }}</span></button>
          <button id="pg-tab-own" type="button" role="tab" class="tab" :class="{ 'tab-on': tab === 'own' }" aria-controls="pg-own" :aria-selected="tab === 'own'" :tabindex="tab === 'own' ? 0 : -1" @click="open('own')">Your pages <span class="badge badge-muted">{{ data.own.length }}</span></button>
        </div>

        <div id="pg-built" role="tabpanel" aria-labelledby="pg-tab-built" :hidden="tab !== 'built'" class="table-wrap">
          <table class="table">
            <thead><tr><th>Page</th><th>Address</th><th class="cell-actions"><span class="s-sr">Actions</span></th></tr></thead>
            <tbody>
              <tr v-for="p in data.built_in" :key="p.name">
                <td><span class="cell-title">{{ p.name }}</span><span class="cell-muted s-sub">{{ p.what }}</span></td>
                <td><code class="s-code">{{ p.path }}</code></td>
                <td class="cell-actions">
                  <a class="btn btn-ghost btn-icon btn-sm" :href="p.path" target="_blank" rel="noopener" title="View on site" :aria-label="`View ${p.name} on site`"><i class="icon-external-link" aria-hidden="true"></i></a>
                  <NuxtLink class="btn btn-ghost btn-icon btn-sm" :to="hubHref(p.edit)" title="Edit" :aria-label="`Edit ${p.name}`"><i class="icon-pen" aria-hidden="true"></i></NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div id="pg-own" role="tabpanel" aria-labelledby="pg-tab-own" :hidden="tab !== 'own'" class="table-wrap">
          <table v-if="data.own.length" class="table">
            <thead><tr><th>Page</th><th>Status</th><th class="cell-actions"><span class="s-sr">Actions</span></th></tr></thead>
            <tbody>
              <tr v-for="p in data.own" :key="p.id">
                <td><span class="cell-title">{{ p.title }}</span><code class="s-code s-sub">{{ p.path }}</code></td>
                <td><span class="badge" :class="p.published ? 'badge-ok' : 'badge-muted'">{{ p.published ? 'Published' : 'Hidden' }}</span></td>
                <td class="cell-actions">
                  <a class="btn btn-ghost btn-icon btn-sm" :href="p.path + (p.published ? '' : '?preview=1')" target="_blank" rel="noopener" title="View on site" :aria-label="`View ${p.title} on site`"><i class="icon-external-link" aria-hidden="true"></i></a>
                  <NuxtLink class="btn btn-ghost btn-icon btn-sm" :to="`/admin/r/page/${p.id}/`" title="Edit" :aria-label="`Edit ${p.title}`"><i class="icon-pen" aria-hidden="true"></i></NuxtLink>
                  <button type="button" class="btn btn-ghost btn-icon btn-sm" :title="p.published ? 'Hide' : 'Show'" :aria-label="(p.published ? 'Hide ' : 'Show ') + p.title" @click="toggle(p)"><i :class="p.published ? 'icon-eye-off' : 'icon-eye'" aria-hidden="true"></i></button>
                  <button type="button" class="btn btn-ghost btn-icon btn-sm s-danger-text" title="Delete" :aria-label="`Delete ${p.title}`" @click="remove(p)"><i class="icon-trash-2" aria-hidden="true"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
          <AdminEmpty v-else art="pages" title="No pages of your own yet">
            <p>Add one, such as Privacy policy or Talks.</p>
          </AdminEmpty>
        </div>
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="table" />
    </div>
  </AdminPage>
</template>
