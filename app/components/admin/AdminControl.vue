<script setup lang="ts">
// The input itself for one field (text box, select, upload...). Used by AdminField.
import type { FieldDef } from '../../../server/admin/resources'
import { ICON_SUGGESTIONS } from '../../../server/admin/resources'

const props = defineProps<{ field: FieldDef; id: string; invalid?: boolean }>()
const model = defineModel<any>()
const api = useAdminApi()
const type = computed(() => props.field.type ?? 'text')

// select options: fixed choices, or loaded from another table
const remote = ref<[string, string][]>([])
onMounted(async () => {
  if (props.field.choicesFrom) {
    const rows = await api<{ value: string; label: string }[]>('/r/' + props.field.choicesFrom + '/options')
    remote.value = rows.map((r) => [r.value, r.label])
  }
})
const options = computed<[string, string][]>(() => {
  const base = props.field.choicesFrom ? remote.value : props.field.choices ?? []
  return !props.field.required && !base.some(([v]) => v === '') ? [['', 'None'], ...base] : base
})
const selectValue = computed({
  get: () => (model.value === null || model.value === undefined ? '' : String(model.value)),
  set: (v: string) => { model.value = v },
})
const textValue = computed({
  get: () => (model.value === null || model.value === undefined ? '' : String(model.value)),
  set: (v: string) => { model.value = v },
})
const swatch = computed(() => (/^#[0-9a-f]{6}$/i.test(textValue.value) ? textValue.value : '#000000'))

// picture upload: the file is sent right away, the field keeps the saved path
const uploading = ref(false)
const uploadError = ref('')
async function pick(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploading.value = true
  uploadError.value = ''
  try {
    const body = new FormData()
    body.append('folder', props.field.upload || 'uploads')
    body.append('file', file)
    const res = await api<{ path: string }>('/upload', { method: 'POST', body })
    model.value = res.path
  } catch (err) {
    uploadError.value = api.errors(err)._form || 'Upload failed.'
  } finally { uploading.value = false; input.value = '' }
}
// Boxicons 3 names brands "bxl bx-medium"; older saved values say "bx bxl-medium". Show both.
const iconClass = computed(() => String(textValue.value ?? '').replace(/\bbx\s+bxl-([\w-]+)/, 'bxl bx-$1'))
</script>

<template>
  <AdminSelect v-if="type === 'select'" :id="id" v-model="selectValue" :options="options" :name="field.name" :invalid="invalid" :aria-label="field.label || field.name" />
  <textarea v-else-if="type === 'textarea'" :id="id" v-model="textValue" class="textarea" :name="field.name" :rows="field.rows || 6" :aria-invalid="invalid || undefined"></textarea>
  <input v-else-if="type === 'number'" :id="id" v-model.number="model" class="input" type="number" :name="field.name" :aria-invalid="invalid || undefined">
  <div v-else-if="type === 'color'" class="color-input">
    <input :id="id" :value="swatch" type="color" :name="field.name" aria-label="Pick a colour" @input="textValue = ($event.target as HTMLInputElement).value">
    <input v-model="textValue" class="input" type="text" maxlength="9" spellcheck="false" aria-label="Colour code" placeholder="#000000">
  </div>
  <input v-else-if="type === 'date'" :id="id" v-model="textValue" class="input" type="date" :name="field.name" :aria-invalid="invalid || undefined">
  <input v-else-if="type === 'password'" :id="id" v-model="textValue" class="input" type="password" :name="field.name" autocomplete="new-password" :aria-invalid="invalid || undefined">
  <div v-else-if="type === 'icon'" class="input-group">
    <input :id="id" v-model="textValue" class="input" type="text" :name="field.name" :list="id + '_list'" placeholder="e.g. bxl bxl-linkedin" :maxlength="field.max" :aria-invalid="invalid || undefined">
    <datalist :id="id + '_list'"><option v-for="i in ICON_SUGGESTIONS" :key="i" :value="i" /></datalist>
    <span class="icon-preview" aria-hidden="true"><i :class="iconClass"></i></span>
  </div>
  <div v-else-if="type === 'image'" class="upload">
    <div class="upload-body">
      <template v-if="model">
        <a class="upload-name link" :href="'/media/' + model" target="_blank" rel="noopener">{{ model }}</a>
        <span class="upload-hint">Choose another file to replace it.</span>
      </template>
      <span v-else class="upload-hint">{{ uploading ? 'Uploading…' : 'PNG, JPG, WebP, GIF or SVG.' }}</span>
      <span v-if="uploading && model" class="upload-hint">Uploading…</span>
      <span v-if="uploadError" class="field-error">{{ uploadError }}</span>
    </div>
    <label class="btn btn-secondary btn-sm upload-pick"><i class="icon-upload" aria-hidden="true"></i>{{ model ? 'Replace' : 'Upload' }}
      <input :id="id" type="file" :name="field.name" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" @change="pick">
    </label>
    <button v-if="model" type="button" class="btn btn-ghost btn-sm" @click="model = null"><i class="icon-x" aria-hidden="true"></i>Remove</button>
  </div>
  <input v-else :id="id" v-model="textValue" class="input" :class="{ 'input-mono': type === 'slug' }" :type="type === 'url' ? 'url' : type === 'email' ? 'email' : 'text'" :name="field.name"
    :maxlength="field.max" :placeholder="field.placeholder" :aria-invalid="invalid || undefined">
</template>
