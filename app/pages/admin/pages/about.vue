<script setup lang="ts">
// About page editor: everything on the page, top to bottom, in plain words. No code anywhere.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()

const { data } = await useAsyncData('admin-about-editor', () => api('/about-editor') as Promise<any>)
const src = data.value?.profile || { heading: '', body: '', quote: '' }

// heading: "Hello 👋 <br> I am Teja" is shown as two lines
const headingText = ref(String(src.heading || '').replace(/\s*<br\s*\/?>\s*/gi, '\n').trim())
const body = ref<string>(src.body || '')
const photoUrl = ref<string>(src.photo_url || '')
const photoPath = ref('')

// creed card: the creed words, the quote and who said it
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function parseCreed(html: string) {
  const d = document.createElement('div')
  d.innerHTML = html || ''
  const q = d.querySelector('.creed-thought')
  const who = d.querySelector('.creed-source')
  const p = d.querySelector('p')
  const plain = !p && !q
  return {
    creed: plain ? esc(d.textContent || '') : (p?.innerHTML || ''),
    quote: q?.textContent || '',
    author: (who?.textContent || '').replace(/^[\s—–-]+/, ''),
  }
}
const creed = reactive(parseCreed(src.quote || ''))
function buildCreed() {
  const c = (creed.creed || '').trim()
  const q = (creed.quote || '').trim()
  const a = (creed.author || '').trim()
  if (!c && !q) return ''
  const fig = q ? '<figure><blockquote class="creed-thought">' + esc(q) + '</blockquote>' + (a ? '<figcaption class="creed-source">— ' + esc(a) + '</figcaption>' : '') + '</figure>' : ''
  return (c ? '<p>' + c + '</p>' : '') + fig
}

const texts = reactive<Record<string, string>>({})
for (const t of data.value?.texts || []) texts[t.key] = t.value
const pageTexts = (data.value?.texts || []).filter((t: any) => t.group === 'About page')
const moreTexts = (data.value?.texts || []).filter((t: any) => t.group === 'About')
const counts = data.value?.counts || {}

const saving = ref(false)
const dirty = ref(false)
watch([headingText, body, creed, texts, photoPath], () => { dirty.value = true }, { deep: true })
const warn = (e: BeforeUnloadEvent) => { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() } }
onMounted(() => { setTimeout(() => { dirty.value = false }, 50); window.addEventListener('keydown', onKey); window.addEventListener('beforeunload', warn) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', warn) })

const uploading = ref(false)
async function pickPhoto(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', f)
    fd.append('folder', 'about')
    const r: any = await api('/upload', { method: 'POST', body: fd })
    photoPath.value = r.path
    photoUrl.value = r.url
    ui.toast('Photo added. Press Save to use it on your page.', 'success')
  } catch (err) {
    ui.toast(api.errors(err)._form || 'Could not upload that picture.', 'error')
  } finally { uploading.value = false; (e.target as HTMLInputElement).value = '' }
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    const heading = headingText.value.split(/\n+/).map((s) => s.trim()).filter(Boolean).join(' <br> ')
    await api('/about-editor', { method: 'PUT', body: { profile: { heading, body: body.value, quote: buildCreed(), photo: photoPath.value }, values: { ...texts } } })
    dirty.value = false
    ui.toast('About page saved. It is live on your website.', 'success')
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not save.', 'error')
  } finally { saving.value = false }
}
const rowsFor = (v: string) => Math.min(6, Math.max(1, Math.ceil((v || '').length / 70)))

// tabs
const TABS = [
  { id: 'intro', title: 'Photo and introduction', icon: 'icon-contact' },
  { id: 'creed', title: 'Creed card', icon: 'icon-quote' },
  { id: 'lists', title: 'Work and timeline', icon: 'icon-layers' },
  { id: 'words', title: 'Headings and labels', icon: 'icon-type' },
]
const active = ref('intro')
onMounted(() => { try { const v = sessionStorage.getItem('studio-about-tab'); if (v && TABS.some((t) => t.id === v)) active.value = v } catch { /* storage may be blocked */ } })
function open(id: string) { active.value = id; try { sessionStorage.setItem('studio-about-tab', id) } catch { /* ignore */ } }
function arrow(e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  const i = TABS.findIndex((t) => t.id === active.value)
  const n = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length
  open(TABS[n]!.id)
  nextTick(() => document.getElementById('at-' + TABS[n]!.id)?.focus())
}
</script>

<template>
  <AdminPage title="About page" place="pages" wide :crumbs="[{ label: 'All pages', to: '/admin/pages/' }]">
    <div class="s-page">
      <AdminSpecialHead title="About page" sub="Everything on your About page. Type your changes and press Save.">
        <a class="btn btn-secondary" href="/about/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View page</a>
      </AdminSpecialHead>

      <div class="ed">
        <div class="ed-nav" role="tablist" aria-label="About page" aria-orientation="vertical" @keydown="arrow">
          <button v-for="t in TABS" :id="'at-' + t.id" :key="t.id" type="button" role="tab" :aria-controls="'ap-' + t.id" :aria-selected="active === t.id" :tabindex="active === t.id ? 0 : -1" @click="open(t.id)"><i :class="t.icon" aria-hidden="true"></i>{{ t.title }}</button>
        </div>

        <div class="ed-main">
          <section id="ap-intro" role="tabpanel" aria-labelledby="at-intro" :hidden="active !== 'intro'" class="ed-card">
            <h2>Photo and introduction</h2>
            <p class="ed-lead">The first thing visitors see on your About page.</p>
            <div class="ed-rows">
              <div class="ed-row">
                <span class="ed-l">Your photo<small>A square or portrait picture works best.</small></span>
                <div class="pe-photo">
                  <img v-if="photoUrl" :src="photoUrl" alt="Your photo" />
                  <label class="btn btn-secondary btn-sm pe-file"><i class="icon-image" aria-hidden="true"></i>{{ uploading ? 'Uploading…' : 'Change photo' }}<input type="file" accept="image/png,image/jpeg,image/webp" :disabled="uploading" @change="pickPhoto" /></label>
                </div>
              </div>
              <div class="ed-row">
                <label class="ed-l" for="ab-heading">Big heading<small>One line each, like "Hello" then "I am …".</small></label>
                <textarea id="ab-heading" v-model="headingText" class="input" rows="2"></textarea>
              </div>
              <div class="ed-row">
                <span class="ed-l">Your story<small>Select words and press B to make them bold.</small></span>
                <AdminRichText v-model="body" min-height="11rem" />
              </div>
            </div>
          </section>

          <section id="ap-creed" role="tabpanel" aria-labelledby="at-creed" :hidden="active !== 'creed'" class="ed-card">
            <h2>Creed card</h2>
            <p class="ed-lead">The paper note beside your story.</p>
            <div class="ed-rows">
              <div class="ed-row">
                <span class="ed-l">Your creed<small>Make the words that matter bold.</small></span>
                <AdminRichText v-model="creed.creed" single min-height="7rem" />
              </div>
              <div class="ed-row">
                <label class="ed-l" for="ab-quote">Quote under it</label>
                <textarea id="ab-quote" v-model="creed.quote" class="input" :rows="rowsFor(creed.quote)"></textarea>
              </div>
              <div class="ed-row">
                <label class="ed-l" for="ab-who">Who said it</label>
                <input id="ab-who" v-model="creed.author" class="input" type="text" />
              </div>
            </div>
          </section>

          <section id="ap-lists" role="tabpanel" aria-labelledby="at-lists" :hidden="active !== 'lists'" class="ed-card">
            <h2>Work and timeline</h2>
            <p class="ed-lead">These are lists. Each one opens its own screen where you add, change, hide and reorder entries.</p>
            <div class="s-cards" style="margin-top:1.1rem">
              <NuxtLink class="s-card" to="/admin/r/aboutsection/"><span class="s-card-icon"><i class="icon-layers" aria-hidden="true"></i></span><span class="s-card-text"><span class="cell-title">What I work with ({{ counts.sections }})</span><span class="cell-muted">Skill and tool blocks with their lists and pictures.</span></span><i class="icon-chevron-right s-card-go" aria-hidden="true"></i></NuxtLink>
              <NuxtLink class="s-card" to="/admin/r/timelineentry/?f.kind=experience"><span class="s-card-icon"><i class="icon-briefcase" aria-hidden="true"></i></span><span class="s-card-text"><span class="cell-title">Experience ({{ counts.experience }})</span><span class="cell-muted">Jobs, with dates and what you did.</span></span><i class="icon-chevron-right s-card-go" aria-hidden="true"></i></NuxtLink>
              <NuxtLink class="s-card" to="/admin/r/timelineentry/?f.kind=education"><span class="s-card-icon"><i class="icon-graduation-cap" aria-hidden="true"></i></span><span class="s-card-text"><span class="cell-title">Education ({{ counts.education }})</span><span class="cell-muted">Degrees and schools.</span></span><i class="icon-chevron-right s-card-go" aria-hidden="true"></i></NuxtLink>
              <NuxtLink class="s-card" to="/admin/r/timelineentry/?f.kind=certification"><span class="s-card-icon"><i class="icon-award" aria-hidden="true"></i></span><span class="s-card-text"><span class="cell-title">Certifications ({{ counts.certification }})</span><span class="cell-muted">Courses and licences.</span></span><i class="icon-chevron-right s-card-go" aria-hidden="true"></i></NuxtLink>
            </div>
          </section>

          <section id="ap-words" role="tabpanel" aria-labelledby="at-words" :hidden="active !== 'words'" class="ed-card">
            <h2>Headings and labels</h2>
            <p class="ed-lead">The headings, button names and small labels around the page.</p>
            <div class="ed-rows">
              <div v-for="t in [...pageTexts, ...moreTexts]" :key="t.key" class="ed-row">
                <label class="ed-l" :for="'w-' + t.key">{{ t.label }}</label>
                <input v-if="(texts[t.key] || '').length <= 60" :id="'w-' + t.key" v-model="texts[t.key]" class="input" type="text" />
                <textarea v-else :id="'w-' + t.key" v-model="texts[t.key]" class="input" :rows="rowsFor(texts[t.key])"></textarea>
              </div>
            </div>
          </section>

          <div class="ed-bar">
            <span :class="{ 'is-dirty': dirty }" role="status">{{ dirty ? 'You have unsaved changes' : 'All changes saved' }}</span>
            <button type="button" class="btn btn-primary" :disabled="saving" @click="save"><i class="icon-save" aria-hidden="true"></i>{{ saving ? 'Saving…' : 'Save changes' }}</button>
          </div>
        </div>
      </div>
    </div>
  </AdminPage>
</template>

<style>
.pe-photo{display:flex;align-items:center;gap:1rem}
.pe-photo img{width:84px;height:84px;object-fit:cover;border-radius:50%;border:1px solid var(--line,#e5e7eb)}
.pe-file{position:relative;cursor:pointer}
.pe-file input{position:absolute;inset:0;opacity:0;cursor:pointer}
</style>
