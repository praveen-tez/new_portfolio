<script setup lang="ts">
// One form field: label, control, help text, errors and a picture preview.
import type { FieldDef } from '../../../server/admin/resources'
import { labelOf } from '../../../server/admin/fields'
import { previewsFor, type Preview } from '../../utils/adminPreview'

const props = defineProps<{
  field: FieldDef
  error?: string | string[]
  id?: string
  /** All values of the form (to find the *_url path next to an upload). */
  values?: Record<string, unknown>
  /** Kept for older screens: every field now renders the same way. */
  cell?: boolean
}>()
const model = defineModel<any>()

const type = computed(() => props.field.type ?? 'text')
const fid = computed(() => props.id || 'id_' + props.field.name)
const errs = computed(() => (props.error ? (Array.isArray(props.error) ? props.error : [props.error]) : []))
const label = computed(() => labelOf(props.field))
// the explanation of a field is a plain hover hint on its label, so forms stay free of extra icons and sentences
const helpText = computed(() => String(props.field.help || '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').trim() || undefined)
const narrow = computed(() => ['number', 'date', 'color'].includes(type.value))

// picture preview (waits a moment while you type)
const previews = ref<Preview[]>([])
const missing = reactive<Record<string, boolean>>({})
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => [model.value, props.values?.[props.field.name + '_url']], () => {
  clearTimeout(timer)
  timer = setTimeout(() => { previews.value = previewsFor(props.field.name, type.value, model.value, props.values) }, 400)
}, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="field" :class="['field-' + field.name, { 'field-error-state': errs.length, 'field-narrow': narrow }]">
    <label v-if="type === 'bool'" class="switch-wrap" :for="fid" :title="helpText">
      <input :id="fid" v-model="model" class="switch-native" type="checkbox" role="switch" :name="field.name" :disabled="field.readonly">
      <span class="switch" :class="{ 'switch-on': model }" aria-hidden="true"></span>
      <span class="field-label">{{ label }}</span>
    </label>
    <template v-else>
      <label class="field-label" :for="fid" :title="helpText">{{ label }}<span v-if="field.required" class="req" aria-hidden="true">*</span></label>
      <div v-if="field.readonly" class="readonly-value">{{ model }}</div>
      <AdminControl v-else v-model="model" :field="field" :id="fid" :invalid="errs.length > 0" />
    </template>
    <div v-if="previews.length" class="field-preview">
      <a v-for="p in previews" :key="p.src" :href="p.src" target="_blank" rel="noopener" title="Open full size" :class="{ 'is-missing': missing[p.src] }">
        <template v-if="missing[p.src]">No picture found at this address</template>
        <template v-else><img :src="p.src" alt="Preview" @error="missing[p.src] = true"><span v-if="p.note">{{ p.note }}</span></template>
      </a>
    </div>
    <p v-for="m in errs" :key="m" class="field-error" role="alert">{{ m }}</p>
  </div>
</template>
