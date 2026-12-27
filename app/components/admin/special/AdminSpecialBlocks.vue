<script setup lang="ts">
// The content blocks of a project: collapsible rows you can add, drag, move up/down, switch on or off, delete, and edit.
const props = defineProps<{ modelValue: any[]; fields: any[]; fieldsets: any[]; errors: Record<string, string> }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: any[]): void }>()
const ui = useAdminUi()

const blocks = computed({ get: () => props.modelValue, set: (v) => emit('update:modelValue', v) })
const typeLabel = (b: any) => (props.fields.find((f) => f.name === 'block_type')?.choices.find(([v]: [string, string]) => v === b.block_type)?.[1] || b.block_type).replace(/\s*\(.*$/, '')
const summary = (b: any) => b.nav_label || b.heading || (b.id ? 'Block ' + b.id : 'New block')
const label = (b: any) => `${typeLabel(b)}: ${summary(b)}`

// Which blocks are folded to one line (saved blocks start folded; new ones open)
const open = reactive<Record<string, boolean>>({})
const key = (b: any) => b._key as string
const isOpen = (b: any) => !!open[key(b)]
const allOpen = ref(false)
function toggleAll() {
  allOpen.value = !allOpen.value
  blocks.value.forEach((b) => { open[key(b)] = allOpen.value })
}
// A block with an error opens by itself
watch(() => props.errors, (e) => {
  blocks.value.forEach((b, i) => { if (Object.keys(e).some((k) => k.startsWith(`blocks.${i}.`))) open[key(b)] = true })
}, { deep: true })

let counter = 0

function add() {
  const top = blocks.value.reduce((m, b) => Math.max(m, Number(b.order) || 0), 0)
  const b: any = { id: null, _key: `n${Date.now()}-${counter++}`, order: top + 10, enabled: true, block_type: 'text', stage: '', nav_label: '', anchor: '', heading: '', body: '',
    image: null, image_url: '', image2: null, image2_url: '', caption: '', items: '', link_label: '', link_url: '' }
  open[b._key] = true
  blocks.value = [...blocks.value, b]
}
async function remove(i: number) {
  const b = blocks.value[i]
  if (!(await ui.confirm({ title: 'Delete this content block?', what: label(b), where: 'It is removed when you save the project.', yes: 'Yes, delete' }))) return
  blocks.value = blocks.value.filter((_, n) => n !== i)
}
/** Number all blocks 10, 20, 30 ... in their current sequence. */
const renumber = (list: any[]) => list.map((b, n) => ({ ...b, order: n + 1 }))
/** Swap with the neighbour, then renumber. */
function move(i: number, by: number) {
  const j = i + by
  if (j < 0 || j >= blocks.value.length) return
  const list = [...blocks.value]
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  blocks.value = renumber(list)
}
function setEnabled(i: number) {
  blocks.value = blocks.value.map((b, n) => (n === i ? { ...b, enabled: !b.enabled } : b))
}

// Drag by the handle
const dragging = ref<number | null>(null)
const armed = ref(false)
function over(e: DragEvent, i: number) {
  if (dragging.value === null || dragging.value === i) return
  e.preventDefault()
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const target = e.clientY < r.top + r.height / 2 ? i : i + 1
  const list = [...blocks.value]
  const [moved] = list.splice(dragging.value, 1)
  const at = target > dragging.value ? target - 1 : target
  list.splice(at, 0, moved)
  blocks.value = list
  dragging.value = at
}
function dragEnd() {
  if (dragging.value !== null) blocks.value = renumber(blocks.value)
  dragging.value = null
  armed.value = false
}
/** The errors of one block, with the "blocks.N." prefix removed. */
const errorsOf = (i: number) => Object.fromEntries(Object.entries(props.errors).filter(([k]) => k.startsWith(`blocks.${i}.`)).map(([k, v]) => [k.replace(`blocks.${i}.`, ''), v]))
const hasError = (i: number) => Object.keys(errorsOf(i)).length > 0
</script>

<template>
  <section id="fs-Content-blocks" class="form-section">
    <div class="form-section-head">
      <h2>Content blocks</h2>
      <button v-if="blocks.length" type="button" class="btn btn-ghost btn-sm" @click="toggleAll">{{ allOpen ? 'Collapse all' : 'Expand all' }}</button>
    </div>
    <div class="form-section-body">
      <div v-if="blocks.length" class="block-list">
        <div v-for="(b, i) in blocks" :key="b._key" class="block-row" :class="{ 's-block-off': !b.enabled, 's-dragging': dragging === i, 's-block-error': hasError(i) }"
             :draggable="armed" @dragstart="dragging = i; ($event.dataTransfer as DataTransfer).effectAllowed = 'move'; ($event.dataTransfer as DataTransfer).setData('text/plain', '')"
             @dragover="over($event, i)" @dragend="dragEnd">
          <div class="block-head">
            <span class="drag-handle" title="Drag to reorder" @mousedown="armed = true" @mouseup="armed = false"><i class="icon-grip-vertical" aria-hidden="true"></i></span>
            <button type="button" class="s-block-toggle" :aria-expanded="isOpen(b)" @click="open[key(b)] = !isOpen(b)">
              <span class="badge badge-muted">{{ typeLabel(b) }}</span>
              <span class="s-block-summary">{{ summary(b) }}</span>
              <span v-if="hasError(i)" class="badge badge-bad">Needs a fix</span>
              <i :class="isOpen(b) ? 'icon-chevron-up' : 'icon-chevron-down'" aria-hidden="true"></i>
            </button>
            <button type="button" class="switch" :class="{ 'switch-on': b.enabled }" role="switch" :aria-checked="!!b.enabled" :aria-label="`Show ${summary(b)}`" @click="setEnabled(i)"><span></span></button>
            <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Move up" aria-label="Move up" :disabled="i === 0" @click="move(i, -1)"><i class="icon-arrow-up" aria-hidden="true"></i></button>
            <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Move down" aria-label="Move down" :disabled="i === blocks.length - 1" @click="move(i, 1)"><i class="icon-arrow-down" aria-hidden="true"></i></button>
            <button type="button" class="btn btn-ghost btn-icon btn-sm s-danger-text" title="Delete block" aria-label="Delete block" @click="remove(i)"><i class="icon-trash-2" aria-hidden="true"></i></button>
          </div>
          <div v-show="isOpen(b)" class="block-body">
            <AdminSpecialFieldsets plain :fieldsets="fieldsets" :fields="fields" :values="b" :errors="errorsOf(i)" :id-prefix="`id_blocks-${i}-`" />
          </div>
        </div>
      </div>
      <AdminEmpty v-else art="blocks" title="No content blocks yet">
        <p>Add a text block to start writing the case study.</p>
      </AdminEmpty>
      <button type="button" class="btn btn-secondary" @click="add"><i class="icon-plus" aria-hidden="true"></i>Add content block</button>
    </div>
  </section>
</template>
