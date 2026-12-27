<script setup lang="ts">
// One page of the website: its wording in tabs, one Save for all of them.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const route = useRoute()
const slug = String(route.params.slug)

const { data, error } = await useAsyncData('admin-page-' + slug, () => api('/page-editor/' + slug) as Promise<any>)
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const values = reactive<Record<string, string>>({})
for (const s of data.value.sections) for (const i of s.items) values[i.key] = i.value
const settings = reactive<Record<string, string>>({})
for (const f of data.value.settings || []) settings[f.name] = f.value

// tabs: the settings first (if the page has any), then each section, then the related links
const tabs = computed(() => {
  const t: { id: string; title: string; kind: 'settings' | 'section' | 'links'; idx?: number }[] = []
  if (data.value.settings?.length) t.push({ id: 'settings', title: data.value.settingsTitle, kind: 'settings' })
  data.value.sections.forEach((s: any, i: number) => t.push({ id: 's' + i, title: s.title, kind: 'section', idx: i }))
  if (data.value.links?.length) t.push({ id: 'links', title: 'Related', kind: 'links' })
  return t
})
const active = ref(tabs.value[0]?.id || '')
const storeKey = 'studio-page-tab-' + slug
onMounted(() => { try { const v = sessionStorage.getItem(storeKey); if (v && tabs.value.some((t) => t.id === v)) active.value = v } catch { /* storage may be blocked */ } })
function open(id: string) { active.value = id; try { sessionStorage.setItem(storeKey, id) } catch { /* ignore */ } }
function arrow(e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  const i = tabs.value.findIndex((t) => t.id === active.value)
  const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.value.length - 1)) % tabs.value.length
  open(tabs.value[n]!.id)
  nextTick(() => document.getElementById('pt-' + tabs.value[n]!.id)?.focus())
}

const saving = ref(false)
const dirty = ref(false)
watch([values, settings], () => { dirty.value = true }, { deep: true })
const warn = (e: BeforeUnloadEvent) => { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() } }
onMounted(() => { setTimeout(() => { dirty.value = false }, 50); window.addEventListener('keydown', onKey); window.addEventListener('beforeunload', warn) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', warn) })

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    await api('/page-editor/' + slug, { method: 'PUT', body: { values: { ...values }, settings: { ...settings } } })
    dirty.value = false
    ui.toast(data.value.title + ' saved. It is live on your website.', 'success')
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not save.', 'error')
    // show the tab that holds the problem (settings come first)
    if (data.value.settings?.length) open('settings')
  } finally { saving.value = false }
}
const ICON: Record<string, string> = { settings: 'icon-bell', links: 'icon-link' }
const isShort = (v: string) => (v || '').length <= 60 && !(v || '').includes('\n')
const rowsFor = (v: string) => Math.min(6, Math.max(2, Math.ceil((v || '').length / 70)))
</script>

<template>
  <AdminPage :title="data.title" place="pages" wide :crumbs="[{ label: 'All pages', to: '/admin/pages/' }]">
    <div class="s-page">
      <AdminSpecialHead :title="data.title" :sub="data.intro">
        <a class="btn btn-secondary" :href="data.path" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View page</a>
      </AdminSpecialHead>

      <div class="ed">
        <div class="ed-nav" role="tablist" :aria-label="data.title" aria-orientation="vertical" @keydown="arrow">
          <button v-for="t in tabs" :id="'pt-' + t.id" :key="t.id" type="button" role="tab" :aria-controls="'pp-' + t.id" :aria-selected="active === t.id" :tabindex="active === t.id ? 0 : -1" @click="open(t.id)"><i :class="ICON[t.kind] || 'icon-type'" aria-hidden="true"></i>{{ t.title }}</button>
        </div>

        <div class="ed-main">
          <template v-for="t in tabs" :key="t.id">
            <section :id="'pp-' + t.id" role="tabpanel" :aria-labelledby="'pt-' + t.id" :hidden="active !== t.id" class="ed-card">
              <template v-if="t.kind === 'settings'">
                <h2>{{ t.title }}</h2>
                <p class="ed-lead">These are not words on the page. They decide where your messages go.</p>
                <div class="ed-rows">
                  <div v-for="f in data.settings" :key="f.name" class="ed-row">
                    <label class="ed-l" :for="'f-' + f.name">{{ f.label }}<small v-if="f.help">{{ f.help }}</small></label>
                    <input :id="'f-' + f.name" v-model="settings[f.name]" class="input" :type="f.kind === 'email' ? 'email' : 'text'" />
                  </div>
                </div>
              </template>

              <template v-else-if="t.kind === 'section'">
                <h2>{{ t.title }}</h2>
                <p v-if="data.sections[t.idx!].hint" class="ed-lead">{{ data.sections[t.idx!].hint }}</p>
                <div class="ed-rows">
                  <div v-for="i in data.sections[t.idx!].items" :key="i.key" class="ed-row">
                    <label class="ed-l" :for="'f-' + i.key">{{ i.label }}</label>
                    <input v-if="isShort(values[i.key])" :id="'f-' + i.key" v-model="values[i.key]" class="input" type="text" />
                    <textarea v-else :id="'f-' + i.key" v-model="values[i.key]" class="input" :rows="rowsFor(values[i.key])"></textarea>
                  </div>
                </div>
              </template>

              <template v-else>
                <h2>Related</h2>
                <p class="ed-lead">Other things that belong to this page.</p>
                <div class="s-cards" style="margin-top:1rem">
                  <NuxtLink v-for="l in data.links" :key="l.name" class="s-card" :to="hubHref(l.link)">
                    <span class="s-card-icon"><i :class="l.icon" aria-hidden="true"></i></span>
                    <span class="s-card-text"><span class="cell-title">{{ l.name }}</span><span class="cell-muted">{{ l.what }}</span></span>
                    <i class="icon-chevron-right s-card-go" aria-hidden="true"></i>
                  </NuxtLink>
                </div>
              </template>
            </section>
          </template>

          <div class="ed-bar">
            <span :class="{ 'is-dirty': dirty }" role="status">{{ dirty ? 'You have unsaved changes' : 'All changes saved' }}</span>
            <button type="button" class="btn btn-primary" :disabled="saving" @click="save"><i class="icon-save" aria-hidden="true"></i>{{ saving ? 'Saving…' : 'Save changes' }}</button>
          </div>
        </div>
      </div>
    </div>
  </AdminPage>
</template>
