// v-fit on a table wrapper: adds "is-wide" when the table does not fit its card, so it can scroll sideways instead of being cut off.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('fit', {
    mounted(el: HTMLElement & { __fit?: ResizeObserver }) {
      // Switching "is-wide" changes the table's own width (the drag column), which fires the observer again.
      // A gap between "turn on" and "turn off" stops it flipping back and forth (that was a visible flicker),
      // and the check runs once per frame at most.
      let queued = false
      const measure = () => {
        queued = false
        const t = el.querySelector('table') as HTMLElement | null
        if (!t) return
        const over = Math.max(t.scrollWidth, el.scrollWidth) - el.clientWidth
        const wide = el.classList.contains('is-wide')
        if (!wide && over > 1) el.classList.add('is-wide')
        else if (wide && over < -48) el.classList.remove('is-wide')
      }
      const check = () => { if (!queued) { queued = true; requestAnimationFrame(measure) } }
      el.__fit = new ResizeObserver(check)
      el.__fit.observe(el)
      const t = el.querySelector('table'); if (t) el.__fit.observe(t)
      requestAnimationFrame(check)
      const mo = new MutationObserver(() => { const tt = el.querySelector('table'); if (tt) el.__fit?.observe(tt); check() })
      mo.observe(el, { childList: true, subtree: true })
      ;(el as any).__mo = mo
    },
    unmounted(el: HTMLElement & { __fit?: ResizeObserver }) { el.__fit?.disconnect(); (el as any).__mo?.disconnect() },
  })
})
