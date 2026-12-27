<script setup lang="ts">
// A list of sections you can drag to reorder (the Home and About screens). The order is saved when you drop.
// Each row's buttons come from the "actions" slot, so the two screens can differ.
const props = defineProps<{ items: any[]; reorderUrl: string; empty?: string }>()
const emit = defineEmits<{ (e: 'saved', ok: boolean): void }>()
const api = useAdminApi()
const ui = useAdminUi()
const list = ref<any[]>([])
watch(() => props.items, (v) => { list.value = [...v] }, { immediate: true })

const dragging = ref<number | null>(null)

function over(e: DragEvent, index: number) {
  if (dragging.value === null || dragging.value === index) return
  e.preventDefault()
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  // move the dragged row before or after the row under the pointer
  const target = e.clientY < r.top + r.height / 2 ? index : index + 1
  const [moved] = list.value.splice(dragging.value, 1)
  const at = target > dragging.value ? target - 1 : target
  list.value.splice(at, 0, moved)
  dragging.value = at
}

async function drop() {
  if (dragging.value === null) return
  dragging.value = null
  try {
    await api(props.reorderUrl, { method: 'POST', body: { ids: list.value.map((x) => x.id) } })
    ui.saved('Saved. Your website is updated.')
    emit('saved', true)
  } catch {
    ui.toast('Could not save the order. Reload and try again.', 'error')
    emit('saved', false)
  }
}
</script>

<template>
  <ol class="list s-sections">
    <li v-for="(s, i) in list" :key="s.id" class="list-row" draggable="true" :class="{ 's-off': !s.on, 's-dragging': dragging === i }"
        @dragstart="dragging = i; ($event.dataTransfer as DataTransfer).effectAllowed = 'move'; ($event.dataTransfer as DataTransfer).setData('text/plain', '')"
        @dragover="over($event, i)" @dragend="drop">
      <span class="drag-handle" title="Drag to reorder" aria-hidden="true"><i class="icon-grip-vertical"></i></span>
      <div class="s-row-main">
        <p class="cell-title">{{ s.name }} <span class="badge" :class="s.on ? 'badge-ok' : 'badge-muted'">{{ s.on ? 'Showing' : 'Hidden' }}</span></p>
        <p class="cell-muted">{{ s.what }}<template v-if="s.count !== null && s.count !== undefined"> {{ s.count }} {{ s.unit }}.</template></p>
      </div>
      <div class="s-row-acts"><slot name="actions" :s="s" /></div>
    </li>
    <li v-if="!list.length" style="list-style: none"><AdminEmpty art="blocks"><p>{{ empty || 'Nothing here yet. Add the first one.' }}</p></AdminEmpty></li>
  </ol>
</template>
