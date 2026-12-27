<script setup lang="ts">
// Add / edit one project (port of the previous site change form for CaseStudy, with its content blocks).
const props = defineProps<{ id?: number }>()
// The title shown in the sticky bar

const api = useAdminApi()
const ui = useAdminUi()
const router = useRouter()
const adding = computed(() => !props.id)
// "back", "save and close" and "delete" lead to the page you came from (?next=/admin/...), else the projects list
const route = useRoute()
const backTo = computed(() => { const n = String(route.query.next ?? ''); return n.startsWith('/admin/') && !n.startsWith('//') ? n : '/admin/projects/' })

const { data: schema } = await useAsyncData('admin-project-schema', () => api('/projects/schema') as Promise<any>)
const { data: project } = props.id ? await useAsyncData(`admin-project-${props.id}`, () => api(`/projects/${props.id}`) as Promise<any>) : { data: ref(null) }

// Start values: the saved project, or the defaults of a new one
const values = reactive<Record<string, any>>({})
const blocks = ref<any[]>([])
const NEW: Record<string, any> = { is_published: true, show_on_home: true, show_on_works: true, show_on_board: true, access: 'public', order: 0, works_order: 0, use_legacy_page: false, clear_password: false, new_password: '' }
for (const f of schema.value.fields) values[f.name] = f.type === 'bool' ? !!NEW[f.name] : NEW[f.name] ?? ''
if (project.value) { Object.assign(values, project.value.values); blocks.value = prepareBlocks(project.value.blocks) }

const errors = ref<Record<string, string>>({})
const dirty = ref(false)
const saving = ref(false)
const hasPassword = ref(!!project.value?.has_password)
const pageStatus = ref<string>(project.value?.page_status || 'Save first, then check here.')
const cardLink = ref<string>(project.value?.card_link || '')

// Anything typed counts as an unsaved change
watch([values, blocks], () => { dirty.value = true }, { deep: true })
onMounted(() => { dirty.value = false })

const sets = computed(() => schema.value.fieldsets)
useAdminScreens()

async function save(close = false) {
  const hidden = !values.is_published
  const ok = await ui.confirm({
    title: adding.value ? 'Add this project?' : 'Save your changes?',
    what: String(values.title || '').slice(0, 80),
    where: hidden ? 'It will be saved but stay hidden on your website until you switch it on.'
      : adding.value ? 'It will appear on your website as soon as you confirm.' : 'The changes go live on your website as soon as you confirm.',
    yes: hidden ? 'Save as hidden' : adding.value ? 'Yes, add it' : 'Yes, save', no: 'Go back',
  })
  if (!ok) return
  saving.value = true
  errors.value = {}
  try {
    const body = { values: { ...values }, blocks: blocks.value.map(({ _key, ...b }) => b) }
    const res: any = props.id
      ? await api(`/projects/${props.id}`, { method: 'PUT', body })
      : await api('/projects', { method: 'POST', body })
    dirty.value = false
    ui.toast(adding.value ? 'Project added.' : 'Project saved.', 'success')
    if (close) await router.push(backTo.value)
    else if (adding.value) await router.push(`/admin/projects/${res.id}/`)
    else await reload()
  } catch (e) {
    errors.value = api.errors(e)
    ui.toast(errors.value._form || 'Please correct the errors below.', 'error')
  } finally { saving.value = false }
}

/** Reload the saved project after a save (fresh ids for new blocks, cleared password boxes). */
async function reload() {
  const fresh: any = await api(`/projects/${props.id}`)
  Object.assign(values, fresh.values)
  blocks.value = prepareBlocks(fresh.blocks)
  hasPassword.value = fresh.has_password
  pageStatus.value = fresh.page_status
  cardLink.value = fresh.card_link
  await nextTick()
  dirty.value = false
}

async function remove() {
  if (!(await ui.confirm({ title: 'Delete this project?', what: values.title, where: 'It disappears from your website, with all its content blocks.', yes: 'Yes, delete' }))) return
  await api(`/projects/${props.id}`, { method: 'DELETE' })
  dirty.value = false
  ui.toast('Project deleted.', 'success')
  await router.push(backTo.value)
}

// Cmd/Ctrl+S saves, and leaving with unsaved changes asks the browser to warn
function keys(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() } }
function leaving(e: BeforeUnloadEvent) { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
onMounted(() => { document.addEventListener('keydown', keys); window.addEventListener('beforeunload', leaving); })
onBeforeUnmount(() => { document.removeEventListener('keydown', keys); window.removeEventListener('beforeunload', leaving) })

function jump(title: string) { spy.go(idOf(title)) }
const jumpTitles = computed(() => [...schema.value.fieldsets.filter((s: any) => !s.collapse).map((s: any) => s.title.replace(/\s*\(.*$/, '')), 'Content blocks', 'Advanced'])
// the side menu follows the page: the section nearest the top is highlighted, and clicking one scrolls to it
const idOf = (t: string) => 'fs-' + t.replace(/\s*\(.*$/, '').replace(/\W+/g, '-')
const spy = useScrollSpy(() => jumpTitles.value.map(idOf))
const activeTab = computed(() => jumpTitles.value.find((t: string) => idOf(t) === spy.active.value) ?? '')
async function discard() {
  if (dirty.value && !(await ui.confirm({ title: 'Discard your changes?', where: 'What you changed since the last save is lost.', yes: 'Yes, discard', no: 'Keep editing' }))) return
  dirty.value = false
  if (adding.value) await router.push(backTo.value)
  else await reload()
}
</script>

<template>
  <form class="s-form df-form" @submit.prevent="save()">
    <div class="df-sticky">
      <header class="df-head">
        <NuxtLink class="df-back" :to="backTo" aria-label="Back" title="Back"><i class="icon-arrow-left" aria-hidden="true"></i></NuxtLink>
        <div class="df-titles">
          <h1 class="df-title">
            <span class="df-name">{{ values.title || (adding ? 'New project' : 'Untitled project') }}</span>
            <span v-if="adding" class="badge badge-info">New</span>
            <span v-else class="badge badge-dot" :class="values.is_published ? 'badge-ok' : 'badge-muted'">{{ values.is_published ? 'Published' : 'Hidden' }}</span>
          </h1>
          <p class="df-sub"><span class="form-state" :class="{ 'is-dirty': dirty }" role="status">{{ dirty ? 'Unsaved changes' : adding ? 'Not added yet' : 'All changes saved' }}</span></p>
        </div>
        <div class="df-actions">
          <a v-if="cardLink" class="btn btn-secondary btn-sm" :href="cardLink" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View on site</a>
          <button type="button" class="btn btn-ghost btn-sm" :disabled="!dirty && !adding" @click="discard">Discard</button>
          <button type="button" class="btn btn-secondary btn-sm" :disabled="saving" @click="save(true)">Save and close</button>
          <button type="submit" class="btn btn-primary btn-sm" :disabled="saving">{{ saving ? 'Saving…' : adding ? 'Add project' : 'Save changes' }}</button>
        </div>
      </header>
    </div>

    <div class="df-split">
      <nav class="df-side" aria-label="Sections of this form">
        <p class="df-side-label">On this page</p>
        <button v-for="t in jumpTitles" :key="t" type="button" class="df-side-item" :class="{ 'is-on': activeTab === t }" :aria-current="activeTab === t ? 'true' : undefined" @click="jump(t)">{{ t }}</button>
      </nav>
      <div class="df-content">
    <p v-if="Object.keys(errors).length" class="field-error s-errornote" role="alert">Some fields need a fix. They are marked below.</p>

    <AdminSpecialFieldsets :fieldsets="sets.slice(0, 4)" :fields="schema.fields" :values="values" :errors="errors" :skip="['page_status']">
      <template #field-page_status>
        <div class="s-statusbar" :class="pageStatus.startsWith('Not ready') ? 'is-warn' : 'is-ok'">
          <i :class="pageStatus.startsWith('Not ready') ? 'icon-circle-alert' : 'icon-circle-check'" aria-hidden="true"></i>
          <span>{{ pageStatus }}</span>
          <a v-if="cardLink" :href="cardLink" target="_blank" rel="noopener">Open page</a>
        </div>
      </template>
      <template #after="{ s }">
        <p v-if="hasPassword && s.title === 'Where it appears'" class="field-help">A password is saved for this project.</p>
      </template>
    </AdminSpecialFieldsets>

    <AdminSpecialBlocks v-model="blocks" :fields="schema.block_fields" :fieldsets="schema.block_fieldsets" :errors="errors" />

    <div id="fs-Advanced">
      <AdminSpecialFieldsets :fieldsets="sets.slice(4)" :fields="schema.fields" :values="values" :errors="errors" />
    </div>

    <section v-if="!adding" class="form-section s-danger">
      <div class="form-section-head">
        <h2>Delete project</h2>
        <p class="field-help">Deletes this project and its blocks for good.</p>
      </div>
      <div class="form-section-body"><button type="button" class="btn btn-danger" @click="remove">Delete project</button></div>
    </section>
      </div>
    </div>
  </form>
</template>
