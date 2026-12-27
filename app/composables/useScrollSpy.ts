// A section menu that follows the page: the section nearest the top of the window is the active one,
// and clicking an item scrolls to that section and marks it active at once.
// ids: element ids of the sections, in page order (a function, so it can follow reactive data).
export function useScrollSpy(ids: () => string[], offset = 200) {
  const active = ref('')
  let lockUntil = 0

  function update() {
    if (Date.now() < lockUntil) return // a click is scrolling: keep the item that was clicked
    const list = ids()
    if (!list.length) return
    let cur = list[0]!
    for (const id of list) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= offset) cur = id
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
    if (atBottom && window.scrollY > 0) cur = list[list.length - 1]!
    active.value = cur
  }

  function go(id: string, before?: () => void) {
    before?.()
    active.value = id
    lockUntil = Date.now() + 800
    nextTick(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  onMounted(() => {
    nextTick(update)
    setTimeout(update, 300) // after the form has drawn its fields
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
  })
  watch(() => ids().join('|'), () => nextTick(update))

  return { active, go, update }
}
