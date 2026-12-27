// Instant tooltips for the admin. The browser's own "title" tooltip waits about a second before it shows;
// this shows the same text at once, on hover and on keyboard focus, and keeps it inside the window.
export default defineNuxtPlugin(() => {
  let tip: HTMLDivElement | null = null
  let current: HTMLElement | null = null

  function ensure() {
    if (tip) return tip
    tip = document.createElement('div')
    tip.className = 'tip'
    tip.setAttribute('role', 'tooltip')
    tip.setAttribute('popover', 'manual') // top layer: also visible above dialogs
    document.body.appendChild(tip)
    return tip
  }

  function hide() {
    current = null
    if (!tip) return
    tip.classList.remove('is-on')
    try { tip.hidePopover() } catch { /* not open */ }
  }

  function place(el: HTMLElement) {
    const t = ensure(), r = el.getBoundingClientRect(), vw = window.innerWidth
    const w = t.offsetWidth, h = t.offsetHeight
    let top = r.top - h - 8
    if (top < 8) top = r.bottom + 8
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8)
    t.style.top = Math.round(top) + 'px'
    t.style.left = Math.round(left) + 'px'
  }

  function show(el: HTMLElement) {
    const text = el.getAttribute('data-tip')
    if (!text) return hide()
    current = el
    const t = ensure()
    t.textContent = text
    try { t.showPopover() } catch { /* already open */ }
    place(el)
    t.classList.add('is-on')
  }

  // take over the native title: keep the text in data-tip so the slow browser tooltip never appears
  function adopt(el: HTMLElement) {
    const title = el.getAttribute('title')
    if (title === null) return
    if (title.trim()) {
      el.setAttribute('data-tip', title)
      if (!el.hasAttribute('aria-label') && !el.textContent?.trim()) el.setAttribute('aria-label', title)
    }
    el.removeAttribute('title')
  }

  function over(e: Event) {
    const el = (e.target as HTMLElement | null)?.closest?.('[title], [data-tip]') as HTMLElement | null
    if (!el || !el.closest('.app, dialog, .dialog')) return hide()
    adopt(el)
    if (el !== current) show(el)
  }

  document.addEventListener('mouseover', over)
  document.addEventListener('focusin', over)
  document.addEventListener('mouseout', (e) => { if (current && !current.contains((e as MouseEvent).relatedTarget as Node | null)) hide() })
  document.addEventListener('focusout', hide)
  document.addEventListener('mousedown', hide)
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide() })
  window.addEventListener('scroll', hide, true)
  window.addEventListener('resize', hide)
})
