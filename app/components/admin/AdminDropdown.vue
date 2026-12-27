<script setup lang="ts">
// A small popup menu. Put a button in the "trigger" slot and menu items (role="menuitem") in the default slot.
const props = withDefaults(defineProps<{ align?: 'left' | 'right'; up?: boolean }>(), { align: 'left', up: false })
const open = defineModel<boolean>('open', { default: false })
const root = ref<HTMLElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)
const pos = ref<Record<string, string>>({ position: 'fixed', top: '0px', left: '0px', visibility: 'hidden' })
const GAP = 6, EDGE = 8

// The menu is drawn on <body> and placed against the trigger, so no table, card or panel can clip or hide it.
// It opens in the direction that has room, stays inside the window and scrolls if the window is very short.
function place() {
  const trigger = root.value, menu = menuEl.value
  if (!trigger || !menu) return
  const r = trigger.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight
  const w = menu.offsetWidth, h = menu.scrollHeight
  const below = vh - r.bottom - GAP - EDGE, above = r.top - GAP - EDGE
  const goUp = props.up ? (above >= h || above >= below) : (below < h && above > below)
  const room = Math.max(120, goUp ? above : below)
  const height = Math.min(h, room)
  const top = goUp ? r.top - GAP - height : r.bottom + GAP
  let left = props.align === 'right' ? r.right - w : r.left
  left = Math.min(Math.max(EDGE, left), Math.max(EDGE, vw - w - EDGE))
  pos.value = { position: 'fixed', top: Math.round(top) + 'px', left: Math.round(left) + 'px', maxHeight: Math.round(room) + 'px', overflowY: 'auto' }
}

function close(refocus = false) {
  open.value = false
  if (refocus) root.value?.querySelector<HTMLElement>('[data-trigger]')?.focus()
}
function toggle() { open.value = !open.value }
function items() { return [...(root.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])] }
watch(open, async (v) => {
  if (!v) return
  pos.value = { position: 'fixed', top: '0px', left: '0px', visibility: 'hidden' }
  await nextTick()
  place()
  items()[0]?.focus({ preventScroll: true })
})

function onDoc(e: MouseEvent) {
  const t = e.target as Node
  if (open.value && root.value && !root.value.contains(t) && !menuEl.value?.contains(t)) open.value = false
}
function onMove() { if (open.value) place() }
function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') { e.stopPropagation(); close(true); return }
  if (e.key === 'Tab') { open.value = false; return }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
  e.preventDefault()
  const list = items()
  const at = list.indexOf(document.activeElement as HTMLElement)
  list[(at + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus()
}
function onMenuClick(e: MouseEvent) { if ((e.target as HTMLElement).closest('[role="menuitem"]')) close(true) }
onMounted(() => {
  document.addEventListener('mousedown', onDoc)
  window.addEventListener('resize', onMove)
  window.addEventListener('scroll', onMove, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDoc)
  window.removeEventListener('resize', onMove)
  window.removeEventListener('scroll', onMove, true)
})
</script>

<template>
  <div ref="root" class="dropdown" @keydown="onKey">
    <slot name="trigger" :open="open" :toggle="toggle" />
    <Teleport to="body">
      <div v-if="open" ref="menuEl" class="menu" :style="pos" role="menu" @click="onMenuClick" @keydown="onKey">
        <slot :close="close" />
      </div>
    </Teleport>
  </div>
</template>
