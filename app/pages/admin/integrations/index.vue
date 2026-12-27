<script setup lang="ts">
// Integrations: the services connected to the website, and whether each one is working.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const { data, status } = useAsyncData('admin-integrations', () => api('/integrations') as Promise<any>)
const ui = useAdminUi()
const testing = ref('')
async function sendTest(i: any) {
  testing.value = i.key
  try {
    const r: any = await api('/integrations/test-' + i.test, { method: 'POST' })
    ui.toast(r.message, r.level)
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not send the test.', 'error')
  } finally { testing.value = '' }
}
const href = (i: any) => i.to || hubHref({ to: 'site-settings', hash: i.section }) + '&from=integrations'
</script>

<template>
  <AdminPage title="Integrations" place="integrations" wide>
    <div class="s-page">
      <AdminSpecialHead title="Integrations" sub="Connect your website to the services you use, and see what is switched on." />
      <div v-if="data" class="ig-grid">
        <article v-for="i in data.items" :key="i.key" class="ig-card">
          <div class="ig-top">
            <span class="ig-tile"><i :class="i.icon" aria-hidden="true"></i></span>
            <span v-if="i.connected !== null" class="ig-pill" :class="i.connected ? 'ig-on' : 'ig-off'">{{ i.connected ? 'Connected' : 'Not connected' }}</span>
          </div>
          <h2>{{ i.name }}</h2>
          <p class="ig-what">{{ i.what }}</p>
          <p class="ig-detail">{{ i.detail }}</p>
          <div class="ig-actions">
            <NuxtLink class="btn" :class="i.connected ? 'btn-ghost' : 'btn-primary'" :to="href(i)">{{ i.connected ? 'Manage' : i.action }}</NuxtLink>
            <button v-if="i.test" type="button" class="btn btn-ghost" :disabled="testing === i.key" @click="sendTest(i)"><i class="icon-send" aria-hidden="true"></i>{{ testing === i.key ? 'Sending…' : 'Send a test email' }}</button>
          </div>
        </article>
      </div>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="form" />
    </div>
  </AdminPage>
</template>

<style>
.ig-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:1.1rem;margin-top:1.2rem}
.ig-card{display:flex;flex-direction:column;gap:.5rem;padding:1.4rem;border:1px solid var(--line);border-radius:16px;background:var(--surface)}
.ig-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem}
.ig-tile{display:grid;place-items:center;width:48px;height:48px;border-radius:12px;background:var(--accent-soft);color:var(--accent-text);font-size:1.2rem}
.ig-pill{padding:.25rem .7rem;border-radius:999px;font-size:.78rem;font-weight:600}
.ig-on{background:color-mix(in srgb,var(--good,#2e9e5b) 16%,transparent);color:var(--good,#1f7a45)}
.ig-off{background:var(--raised);color:var(--muted)}
.ig-card h2{margin:0;font-size:1.08rem;font-weight:650}
.ig-what{margin:0;color:var(--text);font-size:.92rem;line-height:1.5}
.ig-detail{margin:0 0 .8rem;color:var(--muted);font-size:.85rem;line-height:1.5;flex:1}
.ig-actions{display:flex;flex-wrap:wrap;gap:.6rem}
</style>
