<script setup lang="ts">
// A read-only summary of one row (picture, every filled field) so you can check it without opening the edit page.
import type { ResourceDef, FieldDef } from '../../../server/admin/resources'
import { labelOf } from '../../../server/admin/fields'

const props = defineProps<{ def: ResourceDef; row: any; editHref: string; viewHref?: string }>()
const emit = defineEmits<{ close: [] }>()
const el = ref<HTMLDialogElement | null>(null)
onMounted(() => el.value?.showModal())

const src = (v: string) => (/^(https?:)?\/\//.test(v) || v.startsWith('/') ? v : '/media/' + v)
const fieldOf = (n: string) => props.def.fields.find((f) => f.name === n)
const hero = computed(() => {
  for (const n of props.def.list.thumb ?? []) if (props.row[n]) return String(props.row[n])
  return ''
})
// show each field once: skip "<name>_url" when "<name>" is the picture it backs up, and the hero picture itself
const shown = computed(() => props.def.fields.filter((f: FieldDef) => {
  const v = props.row[f.name]
  if (v === '' || v === null || v === undefined || f.type === 'password') return false
  if (f.type === 'image' || f.name.endsWith('_url')) {
    const base = f.name.replace(/_url$/, '')
    if (f.name.endsWith('_url') && fieldOf(base)?.type === 'image' && props.row[base]) return false
    if (String(v) === hero.value) return false
  }
  return true
}))
const text = (f: FieldDef) => {
  const v = props.row[f.name]
  if (f.type === 'bool') return v ? 'Yes' : 'No'
  return f.choices?.find(([x]) => x === v)?.[1] ?? String(v)
}
const isPic = (f: FieldDef) => f.type === 'image' || (f.name.endsWith('_url') && /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(String(props.row[f.name])))
</script>

<template>
  <dialog ref="el" class="dialog qv" aria-labelledby="qv-title" @close="emit('close')" @click.self="el?.close()">
    <div class="qv-head">
      <img v-if="hero" class="qv-hero" :class="'qv-' + (def.list.thumbShape || 'square')" :src="src(hero)" alt="">
      <div class="qv-titles">
        <p class="page-eyebrow"><i class="page-eyebrow-dot" aria-hidden="true"></i>{{ def.name }} details</p>
        <h2 id="qv-title">{{ row.__label }}</h2>
      </div>
    </div>
    <dl class="qv-list">
      <template v-for="f in shown" :key="f.name">
        <dt>{{ labelOf(f) }}</dt>
        <dd>
          <img v-if="isPic(f)" class="qv-pic" :src="src(String(row[f.name]))" alt="" loading="lazy">
          <span v-else-if="f.type === 'bool'" class="badge" :class="row[f.name] ? 'badge-ok' : 'badge-muted'">{{ text(f) }}</span>
          <a v-else-if="f.type === 'url' || f.type === 'email'" :href="f.type === 'email' ? 'mailto:' + row[f.name] : row[f.name]" target="_blank" rel="noopener">{{ row[f.name] }}</a>
          <span v-else class="qv-text">{{ text(f) }}</span>
        </dd>
      </template>
    </dl>
    <div class="dialog-foot">
      <button type="button" class="btn btn-secondary" @click="el?.close()">Close</button>
      <a v-if="viewHref" class="btn btn-secondary" :href="viewHref" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View on site</a>
      <NuxtLink class="btn btn-primary" :to="editHref"><i class="icon-pen" aria-hidden="true"></i>Edit</NuxtLink>
    </div>
  </dialog>
</template>
