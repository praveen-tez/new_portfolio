// Tick boxes you can drag through: press on the box of one row and slide up or down over other rows to tick (or untick) them all.
// Rows must carry data-rid="<id>". Works with a plain click too.
export function useDragSelect(selected: Ref<number[]>) {
  const picking = ref(false)
  let mode = true
  const set = (id: number) => {
    const has = selected.value.includes(id)
    if (mode && !has) selected.value = [...selected.value, id]
    else if (!mode && has) selected.value = selected.value.filter((x) => x !== id)
  }
  function onMove(e: PointerEvent) {
    const tr = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('tr[data-rid]') as HTMLElement | null
    if (tr) set(Number(tr.dataset.rid))
  }
  function stop() {
    picking.value = false
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', stop)
    window.removeEventListener('pointercancel', stop)
  }
  function start(id: number, e?: PointerEvent | MouseEvent) {
    if (e && 'button' in e && e.button !== 0) return
    mode = !selected.value.includes(id)
    picking.value = true
    set(id)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }
  onBeforeUnmount(stop)
  return { picking, start, toggle: (id: number) => { mode = !selected.value.includes(id); set(id) } }
}
