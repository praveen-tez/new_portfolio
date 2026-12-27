<script setup lang="ts">
// Bring a blog post in from a link (LinkedIn, Medium, any website), from a file, or pull a whole Medium account. Everything arrives as a draft.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()
const router = useRouter()

type Way = 'link' | 'file' | 'medium'
const route = useRoute()
const way = computed<Way>(() => (['link', 'file', 'medium'] as const).find((w) => w === route.query.way) ?? 'link')
const heads: Record<Way, [string, string]> = {
  link: ['Import from a link', 'Paste a post link. It arrives as a draft.'],
  file: ['Upload a file', 'Add .md, .txt or .html files.'],
  medium: ['Import from social links', 'Bring in posts from the accounts you connected.'],
}
const busy = ref(false)
const error = ref('')
const note = ref('')
const link = ref('')
const account = ref('')
// the Medium link saved under Social links is filled in for you
const { data: social } = useAsyncData('admin-social-links', () => api('/r/sociallink', { query: { all: '1' } }) as Promise<any>)
const isMedium = (u: string) => /(^|\/\/|\.)medium\.com/i.test(u)
const isLinkedin = (u: string) => /linkedin\.com/i.test(u)
const shortName = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
// every Medium / LinkedIn account saved under Social links
const accounts = computed(() => ((social.value?.items || []) as any[]).filter((s) => s.url && (isMedium(s.url) || isLinkedin(s.url))))
const chosen = ref<number | null>(null)
const chosenRow = computed(() => accounts.value.find((a) => a.id === chosen.value) || null)
watch(accounts, (list) => { if (chosen.value && !list.some((a) => a.id === chosen.value)) chosen.value = null }, { immediate: true })
function pick(a: any) { if (isMedium(a.url)) { chosen.value = a.id; error.value = '' } }
async function addAccount() {
  error.value = ''
  let url = account.value.trim()
  if (!url) return
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url.replace(/^\/+/, '')
  if (!isMedium(url) && !isLinkedin(url)) { error.value = 'Paste a Medium or LinkedIn link.'; return }
  if (accounts.value.some((a) => a.url.replace(/\/$/, '').toLowerCase() === url.replace(/\/$/, '').toLowerCase())) { error.value = 'That account is already here.'; return }
  busy.value = true
  try {
    const res: any = await api('/r/sociallink', { method: 'POST', body: { name: isMedium(url) ? 'Medium' : 'LinkedIn', icon_class: isMedium(url) ? 'bx bxl-medium' : 'bx bxl-linkedin', url, order: (social.value?.items?.length || 0) + 1, enabled: true } })
    account.value = ''
    await refreshNuxtData('admin-social-links')
    if (isMedium(url) && res?.id) chosen.value = res.id
    ui.toast('Account added.')
  } catch (e) { error.value = api.errors(e).url || api.errors(e)._form || 'Could not add that link.' } finally { busy.value = false }
}
async function removeAccount(a: any) {
  const ok = await ui.confirm({ title: 'Remove ' + shortName(a.url) + '?', where: 'It is also removed from Social links. Posts already imported stay.', yes: 'Remove', no: 'Cancel', danger: true })
  if (!ok) return
  try { await api('/r/sociallink/bulk', { method: 'POST', body: { action: 'delete', ids: [a.id] } }); await refreshNuxtData('admin-social-links') } catch { ui.toast('That did not work.', 'error') }
}
const picked = ref<File[]>([])
const dragging = ref(false)
const fileInput = ref<HTMLInputElement>()

watch(way, () => { error.value = ''; note.value = '' })
useHead({ title: computed(() => heads[way.value][0] + ' | Portfolio studio') })

async function fromLink() {
  busy.value = true; error.value = ''; note.value = ''
  try {
    const res: any = await api('/blog/import-url', { method: 'POST', body: { url: link.value } })
    ui.toast(res.message, res.note ? 'warning' : 'success')
    if (res.note) { note.value = res.note; await sleep(2200) }
    await router.push('/admin/r/blogpost/' + res.id + '/')
  } catch (e) { error.value = api.errors(e)._form } finally { busy.value = false }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function take(list: FileList | File[] | null) {
  const add = [...(list || [])].filter((f) => /\.(md|markdown|txt|html?)$/i.test(f.name))
  if (!add.length) { error.value = 'Use a .md, .txt or .html file.'; return }
  error.value = ''
  picked.value = [...picked.value, ...add].slice(0, 10)
}
const drop = (e: DragEvent) => { dragging.value = false; take(e.dataTransfer?.files ?? null) }
async function fromFile() {
  busy.value = true; error.value = ''
  try {
    const form = new FormData()
    picked.value.forEach((f) => form.append('file', f, f.name))
    const res: any = await api('/blog/import-file', { method: 'POST', body: form })
    ui.toast(res.message, 'success')
    await router.push(res.made.length === 1 ? '/admin/r/blogpost/' + res.made[0].id + '/' : '/admin/r/blogpost/')
  } catch (e) { error.value = api.errors(e)._form } finally { busy.value = false }
}
async function fromMedium() {
  if (!chosenRow.value) return
  busy.value = true; error.value = ''
  try {
    const res: any = await api('/medium/import', { method: 'POST', body: { account: chosenRow.value.url } })
    ui.toast(res.message, res.added ? 'success' : 'warning')
    await router.push('/admin/r/blogpost/')
  } catch (e) { error.value = api.errors(e)._form || 'Could not read that Medium account.' } finally { busy.value = false }
}
const size = (n: number) => (n > 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB')
</script>

<template>
  <AdminPage :title="heads[way][0]" place="pages" :crumbs="[{ label: 'Pages', to: '/admin/pages/' }, { label: 'Blog posts', to: '/admin/r/blogpost/' }]" wide>
    <div class="s-page s-page-narrow">
      <AdminSpecialHead :title="heads[way][0]" :sub="heads[way][1]" />


      <form v-if="way === 'link'" class="panel imp-panel" @submit.prevent="fromLink">
        <div class="panel-body">
          <div class="field">
            <label class="field-label" for="imp-link">Post link</label>
            <input id="imp-link" v-model="link" class="input" type="url" inputmode="url" placeholder="https://www.linkedin.com/pulse/your-article" autocomplete="off" autofocus />
            <p v-if="error" class="field-error" role="alert">{{ error }}</p>
          </div>
          <p v-if="note" class="imp-note" role="status"><i class="icon-info" aria-hidden="true"></i>{{ note }}</p>
        </div>
        <div class="panel-body s-actions s-actions-end">
          <NuxtLink class="btn btn-ghost" to="/admin/r/blogpost/">Cancel</NuxtLink>
          <button type="submit" class="btn btn-primary" :disabled="busy || !link.trim()"><i v-if="busy" class="icon-loader-circle imp-spin" aria-hidden="true"></i>{{ busy ? 'Reading the page...' : 'Import post' }}</button>
        </div>
      </form>

      <form v-else-if="way === 'file'" class="panel imp-panel" @submit.prevent="fromFile">
        <div class="panel-body">
          <div class="imp-drop" :class="{ 'is-over': dragging }" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="drop" @click="fileInput?.click()" @keydown.enter.prevent="fileInput?.click()" @keydown.space.prevent="fileInput?.click()" tabindex="0" role="button" aria-label="Choose files to upload">
            <i class="icon-file-up" aria-hidden="true"></i>
            <b>Drop files or click to choose</b>
            <span>.md  .txt  .html</span>
            <input ref="fileInput" type="file" class="sr-only" accept=".md,.markdown,.txt,.html,.htm" multiple tabindex="-1" @change="take(($event.target as HTMLInputElement).files); ($event.target as HTMLInputElement).value = ''" />
          </div>
          <ul v-if="picked.length" class="imp-files">
            <li v-for="(f, i) in picked" :key="f.name + i"><i class="icon-file-text" aria-hidden="true"></i><span>{{ f.name }}</span><small>{{ size(f.size) }}</small>
              <button type="button" class="btn btn-ghost btn-icon btn-sm" :aria-label="'Remove ' + f.name" @click="picked.splice(i, 1)"><i class="icon-x" aria-hidden="true"></i></button></li>
          </ul>
          <p v-if="error" class="field-error" role="alert">{{ error }}</p>
        </div>
        <div class="panel-body s-actions s-actions-end">
          <NuxtLink class="btn btn-ghost" to="/admin/r/blogpost/">Cancel</NuxtLink>
          <button type="submit" class="btn btn-primary" :disabled="busy || !picked.length">{{ busy ? 'Importing...' : 'Import ' + (picked.length > 1 ? picked.length + ' posts' : 'post') }}</button>
        </div>
      </form>

      <form v-else class="panel imp-panel" @submit.prevent="fromMedium">
        <div class="panel-body">
          <span class="field-label" id="acct-type">Choose the account to import from</span>
          <ul v-if="accounts.length" class="acct-pick" role="radiogroup" aria-labelledby="acct-type">
            <li v-for="a in accounts" :key="a.id" class="acct" :class="{ 'is-picked': chosen === a.id, 'is-off': !isMedium(a.url) }">
              <button type="button" role="radio" class="acct-hit" :aria-checked="chosen === a.id" :disabled="!isMedium(a.url)" @click="pick(a)">
                <span class="acct-ico"><i :class="isMedium(a.url) ? 'icon-newspaper' : 'icon-briefcase'" aria-hidden="true"></i></span>
                <span class="acct-main"><b>{{ isMedium(a.url) ? 'Medium' : 'LinkedIn' }}</b><small>{{ shortName(a.url) }}</small></span>
                <small v-if="!isMedium(a.url)" class="acct-note">Add its posts with "From a link"</small>
                <i class="acct-tick icon-check" aria-hidden="true"></i>
              </button>
              <a class="btn btn-ghost btn-icon btn-sm" :href="a.url" target="_blank" rel="noopener" title="Open" :aria-label="'Open ' + shortName(a.url)"><i class="icon-external-link" aria-hidden="true"></i></a>
              <NuxtLink class="btn btn-ghost btn-icon btn-sm" :to="{ path: '/admin/r/sociallink/' + a.id + '/', query: { next: '/admin/blog-import/' } }" title="Edit" :aria-label="'Edit ' + shortName(a.url)"><i class="icon-pen" aria-hidden="true"></i></NuxtLink>
              <button type="button" class="btn btn-ghost btn-icon btn-sm s-danger-text" title="Remove" :aria-label="'Remove ' + shortName(a.url)" @click="removeAccount(a)"><i class="icon-trash-2" aria-hidden="true"></i></button>
            </li>
          </ul>
          <p v-else class="field-help">No accounts yet. Add your Medium link below.</p>
        </div>
        <div class="panel-body acct-link">
          <label class="field-label" for="account">Add an account</label>
          <div class="acct-add">
            <input id="account" v-model="account" class="input" type="text" inputmode="url" placeholder="https://medium.com/@yourname" autocomplete="off" @keydown.enter.prevent="addAccount" />
            <button type="button" class="btn btn-secondary" :disabled="busy || !account.trim()" @click="addAccount"><i class="icon-plus" aria-hidden="true"></i>Add</button>
          </div>
          <p class="field-help">Saved to Social links too. You can add more than one Medium account.</p>
          <p v-if="error" class="field-error" role="alert">{{ error }}</p>
        </div>
        <div class="panel-body s-actions s-actions-end">
          <NuxtLink class="btn btn-ghost" to="/admin/r/blogpost/">Cancel</NuxtLink>
          <button type="submit" class="btn btn-primary" :disabled="busy || !chosenRow">{{ busy ? 'Importing...' : 'Import posts' }}</button>
        </div>
      </form>
    </div>
  </AdminPage>
</template>
