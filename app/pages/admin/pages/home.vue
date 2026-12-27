<script setup lang="ts">
// Home page: the sections of the homepage, shown ones in order, hidden ones below.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const { data, refresh, status } = useAsyncData('admin-home', () => api('/home') as Promise<any>)

/** Where "Edit" goes: the Settings form for the top of the page, otherwise the text of that homepage section. */
const editTo = (s: any) => (s.edits === 'settings' ? '/admin/settings/site/' : `/admin/r/sitesection/${s.id}/`)

async function toggle(s: any) {
  const hide = s.on
  const ok = await ui.confirm({ title: hide ? `Hide ${s.name} from your homepage? You can show it again any time.` : `Show ${s.name} on your homepage?` })
  if (!ok) return
  const res: any = await api(`/home/toggle/${s.key}`, { method: 'POST' })
  ui.toast(res.message, 'success')
  await refresh()
}
</script>

<template>
  <AdminPage title="Home page" place="pages" wide :crumbs="[{ label: 'Pages', to: '/admin/pages/' }]">
    <div class="s-page">
      <template v-if="data">
        <AdminSpecialHead :title="data.title" :sub="data.intro">
          <a class="btn btn-secondary" href="/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View homepage</a>
        </AdminSpecialHead>

        <section class="panel">
          <div class="panel-head"><h2>Sections on the page</h2><span class="cell-muted">Drag the handle to reorder</span></div>
          <AdminSpecialSections :items="data.sections" reorder-url="/pages-hub/reorder/sitesection" empty="No sections are showing. Turn one on below." @saved="refresh">
            <template #actions="{ s }">
              <NuxtLink v-if="s.resource" class="btn btn-ghost btn-sm" :to="resourceList(s.resource)">Manage {{ s.unit }}</NuxtLink>
              <NuxtLink class="btn btn-secondary btn-sm" :to="editTo(s)" :aria-label="`Edit ${s.name}`"><i class="icon-pen" aria-hidden="true"></i>Edit</NuxtLink>
              <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Hide from site" :aria-label="`Hide ${s.name}`" @click="toggle(s)"><i class="icon-eye-off" aria-hidden="true"></i></button>
            </template>
          </AdminSpecialSections>
        </section>

        <section v-if="data.hidden.length" class="panel">
          <div class="panel-head"><h2>Hidden sections</h2></div>
          <ul class="list">
            <li v-for="s in data.hidden" :key="s.id" class="list-row s-off">
              <div class="s-row-main"><p class="cell-title">{{ s.name }} <span class="badge badge-muted">Hidden</span></p><p class="cell-muted">{{ s.what }}</p></div>
              <div class="s-row-acts">
                <NuxtLink class="btn btn-ghost btn-sm" :to="editTo(s)" :aria-label="`Edit ${s.name}`"><i class="icon-pen" aria-hidden="true"></i>Edit</NuxtLink>
                <button type="button" class="btn btn-secondary btn-sm" :aria-label="`Show ${s.name}`" @click="toggle(s)"><i class="icon-eye" aria-hidden="true"></i>Show</button>
              </div>
            </li>
          </ul>
        </section>
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="table" />
    </div>
  </AdminPage>
</template>
