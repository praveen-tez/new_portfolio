<script setup lang="ts">
// Dashboard: how the site is doing, what needs attention, and the quickest ways to get to work.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const range = ref(30)
const { data: d, status } = useAsyncData('admin-dashboard', () => api('/dashboard', { query: { days: range.value } }) as Promise<any>, { watch: [range] })

function when(iso: string) {
  const dt = new Date(iso.includes('T') || iso.endsWith('Z') ? iso : iso.replace(' ', 'T') + 'Z')
  if (isNaN(dt.getTime())) return iso
  const mins = Math.round((Date.now() - dt.getTime()) / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`
  return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
const stat = (label: string) => d.value?.stats.find((s: any) => s.label === label)?.value ?? 0
const attention = computed(() => {
  if (!d.value) return []
  const out: { icon: string; text: string; cta: string; to: string }[] = []
  if (d.value.unread) out.push({ icon: 'icon-mail', text: `${d.value.unread} unread message${d.value.unread === 1 ? '' : 's'}`, cta: 'Read', to: '/admin/messages/?is_read=0' })
  for (const p of d.value.hidden_projects) out.push({ icon: 'icon-eye-off', text: `${p.title} is hidden`, cta: 'Review', to: `/admin/projects/${p.id}/` })
  for (const p of d.value.hidden_pages) out.push({ icon: 'icon-file-text', text: `The page ${p.title} is hidden`, cta: 'Review', to: `/admin/r/page/${p.id}/` })
  return out
})
</script>

<template>
  <AdminPage title="Dashboard" place="dashboard" wide>
    <div class="s-page">
      <template v-if="d">
        <AdminSpecialHead :title="d.greeting + (d.username ? ', ' + d.username : '')" :sub="d.summary.join(', ') + '.'">
          <a class="btn btn-secondary" href="/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View site</a>
          <NuxtLink class="btn btn-primary" to="/admin/projects/new/"><i class="icon-plus" aria-hidden="true"></i>New project</NuxtLink>
        </AdminSpecialHead>

        <div class="strip s-strip">
          <NuxtLink class="strip-item s-metric" to="/admin/analytics/">
            <span class="metric-label">Visits, last {{ d.t.days }} days</span>
            <span class="metric-value" v-countup>{{ d.t.total }}</span>
            <span v-if="d.t.change !== null" class="metric-delta" :class="d.t.change >= 0 ? 's-up' : 's-down'">
              <i :class="d.t.change >= 0 ? 'icon-trending-up' : 'icon-trending-down'" aria-hidden="true"></i>{{ d.t.change >= 0 ? '+' : '' }}{{ d.t.change }}% vs previous
            </span>
            <span v-else class="metric-delta">Counting started recently</span>
          </NuxtLink>
          <NuxtLink class="strip-item s-metric" to="/admin/messages/?is_read=0">
            <span class="metric-label">Unread messages</span>
            <span class="metric-value" v-countup>{{ d.unread }}</span>
            <span class="metric-delta">{{ d.unread ? 'Waiting for a reply' : 'Inbox is clear' }}</span>
          </NuxtLink>
          <NuxtLink class="strip-item s-metric" to="/admin/projects/?is_published=1">
            <span class="metric-label">Published projects</span>
            <span class="metric-value" v-countup>{{ stat('Published') }}</span>
            <span class="metric-delta">of {{ stat('All projects') }} in total</span>
          </NuxtLink>
          <NuxtLink class="strip-item s-metric" to="/admin/projects/?is_published=0">
            <span class="metric-label">Hidden projects</span>
            <span class="metric-value" v-countup>{{ stat('Hidden') }}</span>
            <span class="metric-delta">{{ stat('Hidden') ? 'Not visible to visitors' : 'Everything is live' }}</span>
          </NuxtLink>
        </div>

        <div class="s-cols">
          <div class="s-col s-col-main">
          <section class="panel s-main">
            <div class="panel-head">
              <h2>Visits</h2>
              <div class="tabs" role="tablist" aria-label="Time range">
                <button v-for="r in [7, 30, 90]" :key="r" type="button" role="tab" class="tab" :class="{ 'tab-on': range === r }" :aria-selected="range === r" @click="range = r">{{ r }} days</button>
              </div>
            </div>
            <div class="panel-body"><AdminSpecialTraffic :t="d.t" /></div>
          </section>
          <section class="panel s-main">
            <div class="panel-head"><h2>Recent messages</h2><NuxtLink class="btn btn-ghost btn-sm" to="/admin/messages/">Open inbox</NuxtLink></div>
            <ul v-if="d.recent_messages.length" class="list">
              <li v-for="m in d.recent_messages" :key="m.id" class="list-row s-click">
                <span class="s-dot" :class="{ 's-dot-on': !m.is_read }" :title="m.is_read ? 'Read' : 'Unread'"></span>
                <NuxtLink class="s-row-main s-row-link" :to="`/admin/messages/${m.id}/`">
                  <span class="cell-title" :class="{ 's-unread': !m.is_read }">{{ m.name }}</span>
                  <span class="cell-muted s-clip">{{ m.message }}</span>
                </NuxtLink>
                <span class="cell-muted s-nowrap">{{ when(m.created_at) }}</span>
              </li>
            </ul>
            <AdminEmpty v-else art="inbox" title="No messages yet"><p>They show up here when someone uses your contact form.</p></AdminEmpty>
          </section>
          <section class="panel s-main">
            <div class="panel-head"><h2>Top pages</h2><NuxtLink class="btn btn-ghost btn-sm" to="/admin/analytics/">All analytics</NuxtLink></div>
            <div class="table-wrap">
              <table v-if="d.t.pages.length" class="table">
                <tbody>
                  <tr v-for="p in d.t.pages.slice(0, 5)" :key="p.label[1]">
                    <td class="cell-title">{{ p.label[0] }}</td>
                    <td class="s-bar-cell"><div class="bar"><div class="bar-fill" :style="{ width: p.pct + '%' }"></div></div></td>
                    <td class="cell-num">{{ p.n }}</td>
                  </tr>
                </tbody>
              </table>
              <AdminEmpty v-else art="chart" title="Nothing counted yet"><p>Page views appear as people visit.</p></AdminEmpty>
            </div>
          </section>
          </div>
          <div class="s-col s-col-side">
          <section class="panel s-side">
            <div class="panel-head"><h2>Needs attention</h2></div>
            <ul v-if="attention.length" class="list">
              <li v-for="a in attention" :key="a.text" class="list-row">
                <i :class="a.icon" class="s-row-icon" aria-hidden="true"></i>
                <span class="s-row-main">{{ a.text }}</span>
                <NuxtLink class="btn btn-ghost btn-sm" :to="a.to">{{ a.cta }}</NuxtLink>
              </li>
            </ul>
            <AdminEmpty v-else art="clear" title="All clear"><p>Nothing needs your attention right now.</p></AdminEmpty>
          </section>
          <section class="panel s-side">
            <div class="panel-head"><h2>Quick actions</h2></div>
            <div class="panel-body s-actions">
              <NuxtLink class="btn btn-secondary" to="/admin/projects/new/"><i class="icon-plus" aria-hidden="true"></i>New project</NuxtLink>
              <NuxtLink class="btn btn-secondary" to="/admin/pages/home/"><i class="icon-house" aria-hidden="true"></i>Edit home</NuxtLink>
              <NuxtLink class="btn btn-secondary" to="/admin/messages/"><i class="icon-mail" aria-hidden="true"></i>Open messages</NuxtLink>
              <a class="btn btn-secondary" href="/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View site</a>
            </div>
          </section>
          <section class="panel s-side">
            <div class="panel-head"><h2>Top sources</h2></div>
            <div class="table-wrap">
              <table v-if="d.t.sources.length" class="table">
                <tbody>
                  <tr v-for="p in d.t.sources.slice(0, 5)" :key="p.label[0]">
                    <td class="cell-title">{{ p.label[0] }}</td>
                    <td class="cell-num">{{ p.n }}</td>
                  </tr>
                </tbody>
              </table>
              <AdminEmpty v-else art="list" title="No sources yet"><p>Where visitors come from will show up here.</p></AdminEmpty>
            </div>
          </section>
          </div>
        </div>
          <section class="panel s-wide">
            <div class="panel-head"><h2>Recent projects</h2><NuxtLink class="btn btn-ghost btn-sm" to="/admin/projects/">All projects</NuxtLink></div>
            <div class="table-wrap">
              <table v-if="d.recent_projects.length" class="table">
                <tbody>
                  <tr v-for="p in d.recent_projects" :key="p.id">
                    <td class="s-thumb-cell"><img v-if="p.thumb" class="thumb" :src="p.thumb" alt="" /><span v-else class="thumb"></span></td>
                    <td><NuxtLink class="cell-title" :to="`/admin/projects/${p.id}/`">{{ p.title }}</NuxtLink><span class="cell-muted s-sub">{{ p.category || 'No category' }}</span></td>
                    <td><span class="badge" :class="p.is_published ? 'badge-ok' : 'badge-muted'">{{ p.is_published ? 'Published' : 'Hidden' }}</span></td>
                    <td class="cell-actions">
                      <a class="btn btn-ghost btn-icon btn-sm" :href="p.card_link" target="_blank" rel="noopener" :aria-label="`View ${p.title} on site`" title="View on site"><i class="icon-external-link" aria-hidden="true"></i></a>
                      <NuxtLink class="btn btn-ghost btn-icon btn-sm" :to="`/admin/projects/${p.id}/`" :aria-label="`Edit ${p.title}`" title="Edit"><i class="icon-pen" aria-hidden="true"></i></NuxtLink>
                    </td>
                  </tr>
                </tbody>
              </table>
              <AdminEmpty v-else art="projects" title="No projects yet"><NuxtLink class="btn btn-primary" to="/admin/projects/new/">New project</NuxtLink></AdminEmpty>
            </div>
          </section>
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="dashboard" />
      <AdminEmpty v-else art="error" title="Could not load the dashboard"><p>Reload the page to try again.</p></AdminEmpty>
    </div>
  </AdminPage>
</template>
