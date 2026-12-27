<script setup lang="ts">
// Analytics: visits over 7, 30 or 90 days, the pages people read, where they come from and on what device. ?days=7|30|90
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const route = useRoute()
const days = computed(() => ([7, 30, 90].includes(Number(route.query.days)) ? Number(route.query.days) : 30))
const { data, status } = useAsyncData('admin-analytics', () => api('/analytics', { query: { days: days.value } }) as Promise<any>, { watch: [days] })
</script>

<template>
  <AdminPage title="Analytics" place="analytics" wide>
    <div class="s-page">
      <template v-if="data">
        <AdminSpecialHead title="Analytics" sub="Visits, pages and sources.">
          <nav class="tabs" aria-label="Time range">
            <NuxtLink v-for="d in data.ranges" :key="d" class="tab" :class="{ 'tab-on': d === data.t.days }" :to="`/admin/analytics/?days=${d}`" :aria-current="d === data.t.days ? 'true' : undefined">{{ d }} days</NuxtLink>
          </nav>
        </AdminSpecialHead>

        <div class="strip s-strip">
          <div class="strip-item s-metric">
            <span class="metric-label">Page views</span>
            <span class="metric-value" v-countup>{{ data.t.total }}</span>
            <span v-if="data.t.change !== null" class="metric-delta" :class="data.t.change >= 0 ? 's-up' : 's-down'">
              <i :class="data.t.change >= 0 ? 'icon-trending-up' : 'icon-trending-down'" aria-hidden="true"></i>{{ data.t.change >= 0 ? '+' : '' }}{{ data.t.change }}% vs previous {{ data.t.days }} days
            </span>
            <span v-else class="metric-delta">Last {{ data.t.days }} days</span>
          </div>
          <div class="strip-item s-metric"><span class="metric-label">Busiest day</span><span class="metric-value" v-countup>{{ data.t.best_day }}</span><span class="metric-delta">views in one day</span></div>
          <div class="strip-item s-metric"><span class="metric-label">Average per day</span><span class="metric-value" v-countup>{{ data.t.average }}</span><span class="metric-delta">views</span></div>
          <NuxtLink class="strip-item s-metric" to="/admin/messages/"><span class="metric-label">Messages received</span><span class="metric-value" v-countup>{{ data.t.messages }}</span><span class="metric-delta">Open inbox</span></NuxtLink>
        </div>

        <section class="panel">
          <div class="panel-head"><h2>Visits per day</h2></div>
          <div class="panel-body"><AdminSpecialTraffic :t="data.t" /></div>
        </section>

        <div class="s-grid s-grid-3">
          <section class="panel s-span-2">
            <div class="panel-head"><h2>Most read pages</h2></div>
            <div class="table-wrap">
              <table v-if="data.t.pages.length" class="table">
                <thead><tr><th>Page</th><th></th><th class="cell-num">Views</th></tr></thead>
                <tbody>
                  <tr v-for="p in data.t.pages" :key="p.label[1]">
                    <td><span class="cell-title">{{ p.label[0] }}</span><code class="s-code">{{ p.label[1] }}</code></td>
                    <td class="s-bar-cell"><div class="bar"><div class="bar-fill" :style="{ width: p.pct + '%' }"></div></div></td>
                    <td class="cell-num">{{ p.n }}</td>
                  </tr>
                </tbody>
              </table>
              <AdminEmpty v-else art="chart" title="No page views yet"><p>They are counted as people visit your site.</p></AdminEmpty>
            </div>
          </section>
          <div class="s-stack">
            <section class="panel">
              <div class="panel-head"><h2>Where visitors come from</h2></div>
              <div class="table-wrap">
                <table v-if="data.t.sources.length" class="table">
                  <tbody>
                    <tr v-for="p in data.t.sources" :key="p.label[0]">
                      <td class="cell-title">{{ p.label[0] }}</td>
                      <td class="s-bar-cell"><div class="bar"><div class="bar-fill" :style="{ width: p.pct + '%' }"></div></div></td>
                      <td class="cell-num">{{ p.n }}</td>
                    </tr>
                  </tbody>
                </table>
                <AdminEmpty v-else art="list" title="No sources yet"><p>Where visitors come from will show up here.</p></AdminEmpty>
              </div>
            </section>
            <section class="panel">
              <div class="panel-head"><h2>Devices</h2></div>
              <div class="table-wrap">
                <table class="table">
                  <tbody>
                    <tr v-for="d in data.t.devices" :key="d.name">
                      <td class="cell-title">{{ d.name }}</td>
                      <td class="s-bar-cell"><div class="bar"><div class="bar-fill" :style="{ width: d.pct + '%' }"></div></div></td>
                      <td class="cell-num">{{ d.pct }}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="dashboard" />
      <AdminEmpty v-else art="error" title="Could not load analytics"><p>Reload the page to try again.</p></AdminEmpty>
    </div>
  </AdminPage>
</template>
