<script setup lang="ts">
// Site settings (one record): names, fonts and colours, homepage top, numbers, links, alerts, search and sharing.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()

const { data } = await useAsyncData('admin-site-settings', () => api('/settings') as Promise<any>)
const values = reactive<Record<string, any>>({ ...data.value.values })
const errors = ref<Record<string, string>>({})
const saving = ref(false)
const testing = ref(false)
const dirty = ref(false)
watch(values, () => { dirty.value = true }, { deep: true })
onMounted(() => { dirty.value = false })

async function save() {
  const ok = await ui.confirm({ title: 'Save your changes?', what: values.site_name, where: 'The changes go live on your website as soon as you confirm.', yes: 'Yes, save', no: 'Go back' })
  if (!ok) return
  saving.value = true
  errors.value = {}
  try {
    await api('/settings', { method: 'PUT', body: { values: { ...values } } })
    dirty.value = false
    ui.toast('Site settings saved.', 'success')
  } catch (e) {
    errors.value = api.errors(e)
    ui.toast(errors.value._form || 'Please correct the errors below.', 'error')
  } finally { saving.value = false }
}

/** The test uses the numbers that are SAVED, not what is typed, exactly like before. */
async function testWhatsapp() {
  testing.value = true
  try {
    const res: any = await api('/settings/test-whatsapp', { method: 'POST' })
    ui.toast(res.message, res.level)
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not send the test message.', 'error')
  } finally { testing.value = false }
}

// Live preview of the chosen fonts and colours (loads the fonts you pick, from Google Fonts)
const fontLink = computed(() => {
  const names = [...new Set(['font_heading', 'font_body', 'font_serif', 'font_label'].map((k) => String(values[k] || '')).filter(Boolean))]
  if (!names.length) return []
  const fam = names.map((n) => 'family=' + encodeURIComponent(n).replace(/%20/g, '+') + ':wght@400;600').join('&')
  return [{ rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${fam}&display=swap` }]
})
useHead({ link: fontLink })
const q = (n: string) => `"${String(values[n] || '').replace(/"/g, '')}", sans-serif`
const previewStyle = computed(() => ({ background: values.color_background, color: values.color_text}))
const SWATCHES = [['color_accent', 'Accent'], ['color_background', 'Background'], ['color_text', 'Text'], ['color_paper', 'Paper']]

// Anchored sections
const titles = computed(() => data.value.fieldsets.map((s: any) => s.title.replace(/\s*\(.*$/, '')))
const idOf = (t: string) => 'fs-' + t.replace(/\W+/g, '-')
const route = useRoute()
const only = computed(() => String(route.query.section || ''))
const shown = computed(() => only.value ? data.value.fieldsets.filter((s: any) => idOf(s.title.replace(/\s*\(.*$/, '')) === only.value) : data.value.fieldsets)
const fromIntegrations = computed(() => route.query.from === 'integrations')
const parent = computed(() => fromIntegrations.value ? { label: 'Integrations', to: '/admin/integrations/' } : { label: 'Settings', to: '/admin/settings/' })
const pageTitle = computed(() => (only.value && shown.value[0]?.title) || 'Site settings')
const spy = useScrollSpy(() => titles.value.map(idOf))
const jump = (t: string) => spy.go(idOf(t))
const isCurrent = (t: string) => spy.active.value === idOf(t)

function leaving(e: BeforeUnloadEvent) { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
function keys(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() } }
onMounted(() => {
  window.addEventListener('beforeunload', leaving); document.addEventListener('keydown', keys)
})
onBeforeUnmount(() => { window.removeEventListener('beforeunload', leaving); document.removeEventListener('keydown', keys) })
</script>

<template>
  <AdminPage :title="pageTitle" :place="fromIntegrations ? 'integrations' : 'global'" :crumbs="[parent]" :crumb="only ? undefined : 'All settings'" wide>
    <form class="s-form s-form-settings" @submit.prevent="save">
      <div class="s-formbar">
        <NuxtLink class="df-back" :to="parent.to" :aria-label="'Back to ' + parent.label" :title="'Back to ' + parent.label"><i class="icon-arrow-left" aria-hidden="true"></i></NuxtLink>
        <div class="s-formbar-title">
          <h1 class="page-title">{{ pageTitle }}</h1>
          <span class="s-dirty" :class="{ 's-dirty-on': dirty }" role="status">{{ dirty ? 'Unsaved changes' : 'All changes saved' }}</span>
        </div>
        <div class="page-actions">
          <a class="btn btn-ghost" href="/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View site</a>
          <button type="submit" class="btn btn-primary" :disabled="saving">Save changes</button>
        </div>
      </div>
      <p v-if="Object.keys(errors).length" class="field-error s-errornote" role="alert">Some fields need a fix. They are marked below.</p>

      <div class="s-settings" :class="{ 's-settings-one': only }">
        <nav v-if="!only" class="s-subnav" aria-label="Sections of this form">
          <button v-for="t in titles" :key="t" type="button" :class="{ 's-subnav-on': isCurrent(t) }" :aria-current="isCurrent(t) ? 'true' : undefined" @click="jump(t)">{{ t }}</button>
        </nav>
        <div class="s-settings-main">
          <AdminSpecialFieldsets expand :fieldsets="shown" :fields="data.fields" :values="values" :errors="errors">
            <template #after="{ s }">
              <div v-if="s.title === 'Fonts and colors'" class="s-preview" :style="previewStyle" aria-label="Live preview of your fonts and colors">
                <p class="s-preview-kicker" :style="{ fontFamily: q('font_label') }">Preview</p>
                <p class="s-preview-display" :style="{ fontFamily: q('font_serif') }">{{ values.site_name || 'Your name' }}</p>
                <p class="s-preview-heading" :style="{ fontFamily: q('font_heading') }">{{ values.job_title || 'What you do' }}</p>
                <p class="s-preview-body" :style="{ fontFamily: q('font_body') }">This is how your text looks on the website, in the font you picked.</p>
                <div class="s-preview-row">
                  <span class="s-preview-btn" :style="{ background: values.color_accent, color: values.color_background, fontFamily: q('font_body') }">Get in touch</span>
                  <span class="s-preview-paper" :style="{ background: values.color_paper, color: values.color_background, fontFamily: q('font_body') }">Paper card</span>
                </div>
                <ul class="s-swatches">
                  <li v-for="[k, l] in SWATCHES" :key="k"><span class="s-swatch" :style="{ background: values[k], borderColor: values.color_text }"></span><span class="s-swatch-name">{{ l }}</span><code>{{ values[k] }}</code></li>
                </ul>
              </div>
              <div v-if="s.title.startsWith('Alerts')" class="s-test">
                <button type="button" class="btn btn-secondary" :disabled="testing" @click="testWhatsapp"><i class="icon-send" aria-hidden="true"></i>Send a test alert</button>
                <p class="field-help">Uses the saved numbers.</p>
              </div>
            </template>
          </AdminSpecialFieldsets>
        </div>
      </div>
    </form>
  </AdminPage>
</template>
