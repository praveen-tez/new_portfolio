<script setup lang="ts">
// Settings: every setting, grouped, as cards. Type to filter.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const { data, status } = useAsyncData('admin-settings-hub', () => api('/pages-hub/global') as Promise<any>)
const find = ref('')
const groups = computed(() => {
  const q = find.value.trim().toLowerCase()
  const all = (data.value?.groups || []) as any[]
  if (!q) return all
  return all.map((g) => ({ ...g, items: g.items.filter((i: any) => (i.name + ' ' + i.what + ' ' + g.heading).toLowerCase().includes(q)) })).filter((g) => g.items.length)
})
</script>

<template>
  <AdminPage title="Settings" place="global" wide>
    <div class="s-page">
      <template v-if="data">
        <AdminSpecialHead :title="data.title" :sub="data.intro">
          <NuxtLink class="btn btn-ghost" to="/admin/settings/site/"><i class="icon-settings" aria-hidden="true"></i>Open all settings</NuxtLink>
        </AdminSpecialHead>

        <div class="st-find">
          <i class="icon-search" aria-hidden="true"></i>
          <input v-model="find" type="search" class="input" placeholder="Search settings, like fonts, WhatsApp or analytics" aria-label="Search settings" />
        </div>

        <div v-if="groups.length" class="st-groups">
          <section v-for="g in groups" :key="g.heading" class="st-group">
            <header class="st-ghead">
              <h2>{{ g.heading }}</h2>
              <p>{{ g.blurb }}</p>
            </header>
            <div class="st-cards">
              <NuxtLink v-for="i in g.items" :key="i.name" class="st-card" :to="hubHref(i.link)">
                <span class="st-tile"><i :class="i.icon" aria-hidden="true"></i></span>
                <span class="st-text"><b>{{ i.name }}</b><small>{{ i.what }}</small></span>
                <i class="icon-arrow-right st-go" aria-hidden="true"></i>
              </NuxtLink>
            </div>
          </section>
        </div>
        <p v-else class="st-none">Nothing matches "{{ find }}". Try a shorter word.</p>
      </template>
      <AdminSpecialSkeleton v-else-if="status !== 'error'" kind="form" />
    </div>
  </AdminPage>
</template>

<style>
.st-find{position:relative;max-width:560px;margin:1.2rem 0 1.5rem}
.st-find i{position:absolute;left:1rem;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none}
.st-find input{width:100%;box-sizing:border-box;padding:.75rem 1rem .75rem 2.7rem;border-radius:12px}
.st-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:1.1rem;align-items:stretch}
.st-group{border:1px solid var(--line);border-radius:16px;background:var(--surface);overflow:hidden;display:flex;flex-direction:column}
.st-ghead{padding:1.3rem 1.4rem 1rem}
.st-ghead h2{margin:0;font-size:1.08rem;font-weight:650;letter-spacing:-.01em}
.st-ghead p{margin:.2rem 0 0;font-size:.86rem;color:var(--muted)}
.st-cards{display:grid}
.st-card{display:flex;align-items:center;gap:1rem;padding:1rem 1.4rem;border-radius:0;border-top:1px solid var(--line);color:var(--text);text-decoration:none;transition:background .15s ease}
.st-card:hover{background:var(--raised)}
.st-card:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.st-tile{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:var(--accent-soft);color:var(--accent-text);font-size:1.05rem}
.st-text{flex:1;min-width:0;display:grid;gap:.15rem}
.st-text b{font-size:.96rem;font-weight:650}
.st-text small{font-size:.84rem;color:var(--muted);line-height:1.45}
.st-go{flex:none;color:var(--muted);transition:transform .15s ease}
.st-card:hover .st-go{transform:translateX(3px);color:var(--text)}
.st-none{margin:2rem 0;color:var(--muted)}
@media (prefers-reduced-motion:reduce){.st-card,.st-go{transition:none}.st-card:hover .st-go{transform:none}}
</style>
