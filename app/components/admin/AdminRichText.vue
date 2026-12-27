<script setup lang="ts">
// A small writing box with a Bold button, so nobody has to type HTML. It keeps only paragraphs, bold, italic and line breaks.
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{ label?: string; single?: boolean; minHeight?: string }>(), { minHeight: '7rem' })
const el = ref<HTMLElement>()
const id = 'rt-' + Math.random().toString(36).slice(2, 8)
let last: string | null = null

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Inline content of a node: text, bold, italic, line breaks. */
function inline(node: Node): string {
  let out = ''
  node.childNodes.forEach((c) => {
    if (c.nodeType === 3) out += esc(c.textContent || '')
    else if (c.nodeType === 1) {
      const t = (c as Element).tagName.toLowerCase()
      const inner = inline(c)
      if (t === 'b' || t === 'strong') out += inner ? '<strong>' + inner + '</strong>' : ''
      else if (t === 'i' || t === 'em') out += inner ? '<em>' + inner + '</em>' : ''
      else if (t === 'br') out += '<br>'
      else out += inner
    }
  })
  return out
}
const BLOCKS = new Set(['p', 'div', 'li', 'h1', 'h2', 'h3'])
/** The editor's content as clean paragraphs. */
function serialize(root: HTMLElement): string {
  const paras: string[] = []
  let loose = ''
  const flushLoose = () => { if (loose.replace(/<br>/g, '').trim()) paras.push(loose); loose = '' }
  root.childNodes.forEach((c) => {
    if (c.nodeType === 1 && BLOCKS.has((c as Element).tagName.toLowerCase())) { flushLoose(); const s = inline(c); if (s.replace(/<br>/g, '').trim()) paras.push(s) }
    else if (c.nodeType === 3) loose += esc(c.textContent || '')
    else if (c.nodeType === 1) loose += inline({ childNodes: [c] } as any)
  })
  flushLoose()
  return props.single ? paras.join('<br>') : paras.map((p) => '<p>' + p + '</p>').join('')
}
/** What the box shows for a saved value: plain text with blank lines, or HTML. */
function toHtml(v: string): string {
  if (!v) return '<p><br></p>'
  if (/<[a-z][\s\S]*>/i.test(v)) {
    const d = document.createElement('div'); d.innerHTML = v
    const html = d.querySelector('p') ? '' : '<p>' + inline(d) + '</p>'
    if (html) return html
    const paras: string[] = []
    d.childNodes.forEach((c) => { if (c.nodeType === 1 && (c as Element).tagName.toLowerCase() === 'p') paras.push('<p>' + inline(c) + '</p>') })
    return paras.join('') || '<p><br></p>'
  }
  return v.split(/\n\s*\n/).map((p) => '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>').join('')
}

function emit() { if (!el.value) return; last = serialize(el.value); model.value = last }
function cmd(c: string) { el.value?.focus(); document.execCommand(c); emit() }
function paste(e: ClipboardEvent) { e.preventDefault(); const t = e.clipboardData?.getData('text/plain') || ''; document.execCommand('insertText', false, t) }
function key(e: KeyboardEvent) { if (props.single && e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak') } }

onMounted(() => { if (el.value) el.value.innerHTML = toHtml(model.value || ''); last = model.value || '' })
watch(model, (v) => { if (el.value && (v || '') !== last) { el.value.innerHTML = toHtml(v || ''); last = v || '' } })
</script>

<template>
  <div class="rt">
    <div v-if="label" :id="id + '-l'" class="rt-label">{{ label }}</div>
    <div class="rt-bar" role="toolbar" aria-label="Text style">
      <button type="button" class="rt-btn" title="Bold (Cmd/Ctrl + B)" aria-label="Bold" @mousedown.prevent @click="cmd('bold')"><b>B</b></button>
      <button type="button" class="rt-btn" title="Italic (Cmd/Ctrl + I)" aria-label="Italic" @mousedown.prevent @click="cmd('italic')"><i>I</i></button>
      <span class="rt-tip">Select words, then press B to make them bold.</span>
    </div>
    <div ref="el" class="rt-box" contenteditable="true" role="textbox" aria-multiline="true" :aria-labelledby="label ? id + '-l' : undefined" :style="{ minHeight }" @input="emit" @paste="paste" @keydown="key"></div>
  </div>
</template>

<style>
.rt-label{font-size:.82rem;font-weight:600;margin-bottom:.35rem}
.rt-bar{display:flex;align-items:center;gap:.3rem;padding:.3rem .4rem;border:1px solid var(--border,#d9dde4);border-bottom:0;border-radius:8px 8px 0 0;background:var(--surface-2,rgba(127,127,127,.08))}
.rt-btn{width:30px;height:30px;border:1px solid transparent;border-radius:6px;background:transparent;color:inherit;cursor:pointer;font-size:.95rem}
.rt-btn:hover{border-color:var(--border,#d9dde4);background:var(--surface,rgba(127,127,127,.12))}
.rt-tip{margin-left:.4rem;font-size:.78rem;color:var(--muted,#6b7280)}
.rt-box{padding:.7rem .8rem;border:1px solid var(--border,#d9dde4);border-radius:0 0 8px 8px;line-height:1.6;outline:0;background:var(--input-bg,transparent);overflow-wrap:anywhere}
.rt-box:focus{border-color:#3b6fe0;box-shadow:0 0 0 3px rgba(59,111,224,.18)}
.rt-box p{margin:0 0 .8em}.rt-box p:last-child{margin-bottom:0}
.rt-box strong{font-weight:700}
</style>
