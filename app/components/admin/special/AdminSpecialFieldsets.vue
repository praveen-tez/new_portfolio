<script setup lang="ts">
// Draws groups of fields (fieldsets) from a description sent by the server. Used by the Projects and Settings forms.
// Each field is one <AdminField> (from the admin shell); fields in the same row sit side by side in a 12-column grid.
const props = defineProps<{
  fieldsets: { title: string; description?: string; collapse?: boolean; rows: string[][] }[]
  fields: any[]
  values: Record<string, any>
  errors: Record<string, string>
  /** Prefix for element ids, so two forms on one page do not clash. */
  idPrefix?: string
  /** Names of fields that are not edited here (shown from the "field-<name>" slot). */
  skip?: string[]
  /** No two-column section chrome: used inside a content block. */
  plain?: boolean
  /** Never fold a group (the settings screen jumps between groups). */
  expand?: boolean
}>()

const byName = computed(() => Object.fromEntries(props.fields.map((f) => [f.name, f])))
// AdminField calls the upload folder "upload"; the server descriptions call it "folder".
const def = (name: string) => { const f = byName.value[name]; return f ? { ...f, upload: f.folder } : null }
const col = (n: number) => (n === 1 ? 'col-12' : n === 3 ? 'col-4' : 'col-6')
const heading = (t: string) => t.replace(/\s*\(.*$/, '')
const hint = (t: string) => (/\(([^)]*)\)/.exec(t)?.[1] || '')
const slug = (t: string) => 'fs-' + heading(t).replace(/\W+/g, '-')

const folded = reactive<Record<string, boolean>>({})
if (!props.expand) props.fieldsets.forEach((s) => { if (s.collapse) folded[s.title] = true })
// A collapsed group opens by itself when it holds an error
watch(() => props.errors, (e) => {
  for (const s of props.fieldsets) if (s.collapse && s.rows.flat().some((n) => e[n])) folded[s.title] = false
}, { deep: true })
</script>

<template>
  <component :is="plain ? 'div' : 'section'" v-for="s in fieldsets" :key="s.title" :id="plain ? undefined : slug(s.title)" :class="plain ? 's-plain' : 'form-section'">
    <div v-if="!plain" class="form-section-head">
      <h2>{{ heading(s.title) }}</h2>
      <p v-if="hint(s.title)" class="field-help">{{ hint(s.title) }}</p>
      <p v-if="s.description" class="field-help" v-html="s.description"></p>
      <button v-if="s.collapse && !expand" type="button" class="btn btn-ghost btn-sm" :aria-expanded="!folded[s.title]" @click="folded[s.title] = !folded[s.title]">
        {{ folded[s.title] ? 'Show these fields' : 'Hide these fields' }}
      </button>
    </div>
    <template v-else>
      <p v-if="s.description" class="field-help" v-html="s.description"></p>
      <button v-if="s.collapse" type="button" class="btn btn-ghost btn-sm s-more" :aria-expanded="!folded[s.title]" @click="folded[s.title] = !folded[s.title]">
        <i :class="folded[s.title] ? 'icon-chevron-right' : 'icon-chevron-down'" aria-hidden="true"></i>{{ s.title }}
      </button>
    </template>
    <div v-if="!folded[s.title]" :class="plain ? 's-plain-body' : 'form-section-body'">
      <div class="field-grid">
        <template v-for="(row, i) in s.rows" :key="i">
          <template v-for="n in row" :key="n">
            <div v-if="skip?.includes(n)" :class="col(row.length)"><slot :name="'field-' + n" :field="def(n)" /></div>
            <div v-else-if="def(n)" :class="col(row.length)">
              <AdminField :field="def(n)" v-model="values[n]" :error="errors[n]" :id="(idPrefix || 'id_') + n" :values="values" />
            </div>
          </template>
        </template>
      </div>
      <slot name="after" :s="s" />
    </div>
  </component>
</template>
