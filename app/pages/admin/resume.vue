<script setup lang="ts">
// Resume: edit it like a document. One Save button; the public /resume/ page updates at once.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()

const { data } = await useAsyncData('admin-resume', () => api('/resume') as Promise<any>)
const doc = reactive<any>(JSON.parse(JSON.stringify(data.value?.doc || {})))
const saving = ref(false)
const dirty = ref(false)
const savedAt = ref('')
watch(doc, () => { dirty.value = true }, { deep: true })

const warn = (e: BeforeUnloadEvent) => { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save() } }
onMounted(() => { dirty.value = false; nextTick(growAll); window.addEventListener('keydown', onKey); window.addEventListener('beforeunload', warn) })
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', warn) })

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    await api('/resume', { method: 'PUT', body: { doc: JSON.parse(JSON.stringify(doc)) } })
    dirty.value = false
    savedAt.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    ui.toast('Resume saved. It is live on your website.', 'success')
  } catch (e) {
    ui.toast(api.errors(e)._form || 'Could not save the resume.', 'error')
  } finally { saving.value = false }
}

// text boxes grow with their text, like a document
function grow(el: HTMLTextAreaElement) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px' }
function growAll() { document.querySelectorAll<HTMLTextAreaElement>('.rd textarea').forEach(grow) }
const onInput = (e: Event) => grow(e.target as HTMLTextAreaElement)

const add = (list: any[], item: any) => { list.push(item); nextTick(growAll) }
const rm = (list: any[], i: number) => { list.splice(i, 1) }
const mv = (list: any[], i: number, d: number) => { const j = i + d; if (j < 0 || j >= list.length) return; const [x] = list.splice(i, 1); list.splice(j, 0, x) }
// section list on the left, the document scrolls on its own
const SECTIONS = [
  ['rb-top', 'Role and contact', 'icon-contact'], ['rb-summary', 'Summary', 'icon-text'], ['rb-exp', 'Experience', 'icon-briefcase'], ['rb-init', 'Product initiatives', 'icon-rocket'],
  ['rb-skills', 'Core skills', 'icon-sparkles'], ['rb-tools', 'Tools', 'icon-wrench'], ['rb-edu', 'Education', 'icon-graduation-cap'], ['rb-certs', 'Certifications', 'icon-award'],
]
const scroller = ref<HTMLElement>()
const current = ref('rb-top')
function jump(id: string) { const t = document.getElementById(id); if (t && scroller.value) scroller.value.scrollTo({ top: t.offsetTop - scroller.value.offsetTop - 8, behavior: 'smooth' }) }
function spy() {
  const box = scroller.value; if (!box) return
  let found = SECTIONS[0]![0]
  for (const [id] of SECTIONS) { const t = document.getElementById(id); if (t && t.offsetTop - box.offsetTop - 24 <= box.scrollTop) found = id }
  current.value = found
}
const newJob = () => ({ title: '', org: '', place: '', when: '', points: [''], projects: [], extra: '' })
</script>

<template>
  <AdminPage title="Resume" place="resume" wide>
    <div class="s-page">
      <AdminSpecialHead title="Resume" sub="Write it like a document. Press Save once and your website's Resume page is updated.">
        <a class="btn btn-secondary" href="/resume/" target="_blank" rel="noopener"><i class="icon-external-link" aria-hidden="true"></i>View resume page</a>
        <button type="button" class="btn btn-primary" :disabled="saving" @click="save"><i class="icon-save" aria-hidden="true"></i>{{ saving ? 'Saving…' : 'Save' }}</button>
      </AdminSpecialHead>

      <p class="rd-status" role="status">{{ dirty ? 'You have unsaved changes. Press Save, or Cmd/Ctrl + S.' : savedAt ? 'All changes saved at ' + savedAt + '.' : 'No changes yet.' }}</p>

      <div class="rb">
        <nav class="ed-nav rb-nav" aria-label="Resume sections">
          <button v-for="s in SECTIONS" :key="s[0]" type="button" :aria-selected="current === s[0]" @click="jump(s[0]!)"><i :class="s[2]" aria-hidden="true"></i>{{ s[1] }}</button>
        </nav>
        <div ref="scroller" class="rb-scroll" tabindex="-1" @scroll.passive="spy">
      <div class="rd">
        <header id="rb-top" class="rd-head">
          <label class="rd-l">Role line<textarea v-model="doc.tagline" rows="1" placeholder="Senior Product Designer | …" @input="onInput"></textarea></label>
          <div class="rd-3">
            <label class="rd-l">Location<textarea v-model="doc.location" rows="1" @input="onInput"></textarea></label>
            <label class="rd-l">Phone<textarea v-model="doc.phone" rows="1" @input="onInput"></textarea></label>
          </div>
          <p class="rd-hint">Your name, email and LinkedIn come from Site settings.</p>
        </header>

        <section id="rb-summary" class="rd-sec">
          <h2>Professional summary</h2>
          <textarea v-model="doc.summary" rows="3" placeholder="Two or three lines about you." @input="onInput"></textarea>
        </section>

        <section id="rb-exp" class="rd-sec">
          <h2>Professional experience</h2>
          <div v-for="(j, ji) in doc.jobs" :key="ji" class="rd-card">
            <div class="rd-tools">
              <button type="button" :disabled="ji === 0" aria-label="Move job up" @click="mv(doc.jobs, ji, -1)"><i class="icon-arrow-up" aria-hidden="true"></i></button>
              <button type="button" :disabled="ji === doc.jobs.length - 1" aria-label="Move job down" @click="mv(doc.jobs, ji, 1)"><i class="icon-arrow-down" aria-hidden="true"></i></button>
              <button type="button" class="rd-del" aria-label="Delete job" @click="rm(doc.jobs, ji)"><i class="icon-trash-2" aria-hidden="true"></i></button>
            </div>
            <div class="rd-2">
              <label class="rd-l">Job title<textarea v-model="j.title" rows="1" @input="onInput"></textarea></label>
              <label class="rd-l">Dates<textarea v-model="j.when" rows="1" placeholder="Nov 2025 – Present" @input="onInput"></textarea></label>
              <label class="rd-l">Company<textarea v-model="j.org" rows="1" @input="onInput"></textarea></label>
              <label class="rd-l">Place<textarea v-model="j.place" rows="1" @input="onInput"></textarea></label>
            </div>
            <p class="rd-sub">What you did</p>
            <div v-for="(p, pi) in j.points" :key="'p' + pi" class="rd-line">
              <span class="rd-dot" aria-hidden="true">•</span>
              <textarea v-model="j.points[pi]" rows="1" :aria-label="'Bullet ' + (pi + 1)" @input="onInput"></textarea>
              <button type="button" class="rd-x" aria-label="Remove bullet" @click="rm(j.points, pi)"><i class="icon-x" aria-hidden="true"></i></button>
            </div>
            <button type="button" class="rd-add" @click="add(j.points, '')"><i class="icon-plus" aria-hidden="true"></i>Add bullet</button>

            <p class="rd-sub">Key projects</p>
            <div v-for="(p, pi) in j.projects" :key="'k' + pi" class="rd-line rd-line--pair">
              <textarea v-model="p.name" rows="1" placeholder="Project" aria-label="Project name" @input="onInput"></textarea>
              <textarea v-model="p.text" rows="1" placeholder="What you did on it" aria-label="Project description" @input="onInput"></textarea>
              <button type="button" class="rd-x" aria-label="Remove project" @click="rm(j.projects, pi)"><i class="icon-x" aria-hidden="true"></i></button>
            </div>
            <button type="button" class="rd-add" @click="add(j.projects, { name: '', text: '' })"><i class="icon-plus" aria-hidden="true"></i>Add project</button>
            <label class="rd-l rd-gap">Additional projects (one line)<textarea v-model="j.extra" rows="1" @input="onInput"></textarea></label>
          </div>
          <button type="button" class="rd-add rd-add--big" @click="add(doc.jobs, newJob())"><i class="icon-plus" aria-hidden="true"></i>Add a job</button>
        </section>

        <section id="rb-init" class="rd-sec">
          <h2>Product initiatives</h2>
          <textarea v-model="doc.initiativesIntro" rows="1" placeholder="One line about these" @input="onInput"></textarea>
          <div v-for="(p, i) in doc.initiatives" :key="'i' + i" class="rd-line rd-line--pair">
            <textarea v-model="p.name" rows="1" placeholder="Name" aria-label="Name" @input="onInput"></textarea>
            <textarea v-model="p.text" rows="1" placeholder="What it is" aria-label="Description" @input="onInput"></textarea>
            <button type="button" class="rd-x" aria-label="Remove" @click="rm(doc.initiatives, i)"><i class="icon-x" aria-hidden="true"></i></button>
          </div>
          <button type="button" class="rd-add" @click="add(doc.initiatives, { name: '', text: '' })"><i class="icon-plus" aria-hidden="true"></i>Add initiative</button>
        </section>

        <section id="rb-skills" class="rd-sec">
          <h2>Core skills</h2>
          <div v-for="(p, i) in doc.skills" :key="'s' + i" class="rd-line rd-line--pair">
            <textarea v-model="p.label" rows="1" placeholder="Group, e.g. Design Systems" aria-label="Skill group" @input="onInput"></textarea>
            <textarea v-model="p.text" rows="1" placeholder="Skills, separated by commas" aria-label="Skills" @input="onInput"></textarea>
            <button type="button" class="rd-x" aria-label="Remove" @click="rm(doc.skills, i)"><i class="icon-x" aria-hidden="true"></i></button>
          </div>
          <button type="button" class="rd-add" @click="add(doc.skills, { label: '', text: '' })"><i class="icon-plus" aria-hidden="true"></i>Add skill group</button>
        </section>

        <section id="rb-tools" class="rd-sec">
          <h2>Tools and technologies</h2>
          <div v-for="(p, i) in doc.tools" :key="'t' + i" class="rd-line rd-line--pair">
            <textarea v-model="p.label" rows="1" placeholder="Group, e.g. Design" aria-label="Tool group" @input="onInput"></textarea>
            <textarea v-model="p.text" rows="1" placeholder="Tools, separated by commas" aria-label="Tools" @input="onInput"></textarea>
            <button type="button" class="rd-x" aria-label="Remove" @click="rm(doc.tools, i)"><i class="icon-x" aria-hidden="true"></i></button>
          </div>
          <button type="button" class="rd-add" @click="add(doc.tools, { label: '', text: '' })"><i class="icon-plus" aria-hidden="true"></i>Add tool group</button>
        </section>

        <section id="rb-edu" class="rd-sec">
          <h2>Education</h2>
          <div v-for="(p, i) in doc.education" :key="'e' + i" class="rd-line rd-line--trio">
            <textarea v-model="p.title" rows="1" placeholder="Degree" aria-label="Degree" @input="onInput"></textarea>
            <textarea v-model="p.school" rows="1" placeholder="School" aria-label="School" @input="onInput"></textarea>
            <textarea v-model="p.when" rows="1" placeholder="Dates" aria-label="Dates" @input="onInput"></textarea>
            <button type="button" class="rd-x" aria-label="Remove" @click="rm(doc.education, i)"><i class="icon-x" aria-hidden="true"></i></button>
          </div>
          <button type="button" class="rd-add" @click="add(doc.education, { title: '', school: '', when: '' })"><i class="icon-plus" aria-hidden="true"></i>Add education</button>
        </section>

        <section id="rb-certs" class="rd-sec">
          <h2>Licenses and certifications</h2>
          <div v-for="(p, i) in doc.certs" :key="'c' + i" class="rd-line rd-line--trio">
            <textarea v-model="p.title" rows="1" placeholder="Certificate" aria-label="Certificate" @input="onInput"></textarea>
            <textarea v-model="p.issuer" rows="1" placeholder="Issued by" aria-label="Issued by" @input="onInput"></textarea>
            <textarea v-model="p.date" rows="1" placeholder="Date" aria-label="Date" @input="onInput"></textarea>
            <button type="button" class="rd-x" aria-label="Remove" @click="rm(doc.certs, i)"><i class="icon-x" aria-hidden="true"></i></button>
          </div>
          <button type="button" class="rd-add" @click="add(doc.certs, { title: '', issuer: '', date: '' })"><i class="icon-plus" aria-hidden="true"></i>Add certification</button>
        </section>
      </div>
        </div>
      </div>
    </div>
  </AdminPage>
</template>

<style>
.rb{display:grid;grid-template-columns:230px minmax(0,1fr);gap:1.25rem;align-items:start;height:calc(100dvh - 250px);min-height:420px}
.rb-nav{position:static;align-self:start}
.rb-scroll{height:100%;overflow-y:auto;overscroll-behavior:contain;padding-right:.4rem;scroll-behavior:smooth;scrollbar-width:thin}
.rb .rd{max-width:none;margin-bottom:2rem}
@media (max-width:900px){.rb{grid-template-columns:1fr;height:auto}.rb-nav{display:flex;overflow-x:auto}.rb-scroll{height:70dvh}}
.rd-status{margin:.2rem 0 1rem;font-size:.88rem;color:var(--muted,#6b7280)}
.rd{max-width:860px;background:#fff;color:#1b1f27;border:1px solid var(--border,#e5e7eb);border-radius:8px;padding:clamp(1rem,3vw,2rem);box-shadow:0 8px 30px -18px rgba(0,0,0,.35)}
.rd textarea{display:block;width:100%;box-sizing:border-box;resize:none;overflow:hidden;font:inherit;line-height:1.5;color:inherit;background:transparent;border:1px solid transparent;border-radius:4px;padding:.3rem .4rem;margin:0}
.rd textarea:hover{border-color:#d9dde4}
.rd textarea:focus{outline:0;border-color:#3b6fe0;background:#f7f9ff;box-shadow:0 0 0 3px rgba(59,111,224,.15)}
.rd-l{display:block;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b7280}
.rd-l textarea{margin-top:.15rem;text-transform:none;letter-spacing:0;font-size:.95rem;font-weight:400;color:#1b1f27}
.rd-3,.rd-2{display:grid;grid-template-columns:1fr 1fr;gap:.6rem 1rem}
.rd-3{margin-top:.6rem}
.rd-hint{margin:.6rem 0 0;font-size:.82rem;color:#6b7280}
.rd-head{padding-bottom:1rem;border-bottom:2px solid #1b1f27}
.rd-sec{margin-top:1.6rem}
.rd-sec h2{margin:0 0 .6rem;padding-bottom:.3rem;border-bottom:1px solid #e4c9cb;font-size:.8rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#b8222b}
.rd-card{position:relative;margin-bottom:1.1rem;padding:1rem;border:1px solid #e5e7eb;border-radius:8px;background:#fcfcfd}
.rd-tools{position:absolute;top:.5rem;right:.5rem;display:flex;gap:.2rem}
.rd-tools button,.rd-x{display:inline-grid;place-items:center;width:32px;height:32px;border:0;border-radius:6px;background:transparent;color:#6b7280;cursor:pointer}
.rd-tools button:hover:not(:disabled),.rd-x:hover{background:#eef0f4;color:#1b1f27}
.rd-tools button:disabled{opacity:.3;cursor:default}
.rd-del:hover{color:#b8222b!important}
.rd-card .rd-2{padding-right:6.5rem}
.rd-sub{margin:1rem 0 .3rem;font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#6b7280}
.rd-line{display:flex;align-items:flex-start;gap:.4rem;margin-bottom:.2rem}
.rd-dot{padding-top:.35rem;color:#b8222b}
.rd-line--pair textarea:first-child{flex:0 0 28%}
.rd-line--trio textarea:nth-child(1){flex:1.3}.rd-line--trio textarea:nth-child(2){flex:1.2}.rd-line--trio textarea:nth-child(3){flex:.7}
.rd-add{display:inline-flex;align-items:center;gap:.35rem;margin-top:.4rem;padding:.35rem .7rem;border:1px dashed #b9c0cc;border-radius:6px;background:transparent;color:#3b4252;font-weight:600;font-size:.85rem;cursor:pointer}
.rd-add:hover{border-color:#3b6fe0;color:#3b6fe0}
.rd-gap{margin-top:.9rem}
.rd-foot{max-width:860px;display:flex;justify-content:flex-end;padding:1rem 0 2rem}
@media (max-width:640px){.rd-2,.rd-3{grid-template-columns:1fr}.rd-card .rd-2{padding-right:0;margin-top:2rem}.rd-line--pair,.rd-line--trio{flex-wrap:wrap}.rd-line--pair textarea:first-child{flex:1 1 100%}}
</style>
