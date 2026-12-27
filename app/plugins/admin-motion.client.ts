// v-countup: numbers on the metric cards count up from 0 when they appear and tick to the new value when it changes.
// It only changes the text of the existing node, so Vue keeps updating it normally. Skipped for "reduce motion".
export default defineNuxtPlugin((nuxt) => {
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  type St = { final: number; shown: number; raf: number }
  const run = (el: any, from: number) => {
    const node = el.firstChild as Text | null
    const st: St = el.__cu
    if (!node || reduce() || from === st.final) { st.shown = st.final; return }
    cancelAnimationFrame(st.raf)
    const t0 = performance.now(); const dur = Math.min(900, 350 + Math.abs(st.final - from) * 4)
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3)
      st.shown = Math.round(from + (st.final - from) * e)
      node.nodeValue = String(st.shown)
      if (p < 1) st.raf = requestAnimationFrame(tick)
    }
    st.raf = requestAnimationFrame(tick)
  }
  const read = (el: any) => { const t = el.firstChild?.nodeValue?.trim() ?? ''; return /^\d+$/.test(t) ? Number(t) : null }
  nuxt.vueApp.directive('countup', {
    mounted(el: any) { const n = read(el); if (n === null) return; el.__cu = { final: n, shown: 0, raf: 0 }; run(el, 0) },
    updated(el: any) {
      const n = read(el); if (n === null) return
      if (!el.__cu) { el.__cu = { final: n, shown: n, raf: 0 }; return }
      if (n === el.__cu.final) return // our own animation frames
      const from = el.__cu.shown; el.__cu.final = n; run(el, from)
    },
    unmounted(el: any) { if (el.__cu) cancelAnimationFrame(el.__cu.raf) },
  })
})
