<script setup lang="ts">
// My profile: your name and email, and a way to change your password.
definePageMeta({ layout: 'admin' })
useAdminScreens()
const api = useAdminApi()
const ui = useAdminUi()

const { data } = await useAsyncData('admin-profile', () => api('/profile') as Promise<any>)
const p = reactive({ first_name: data.value?.first_name || '', last_name: data.value?.last_name || '', email: data.value?.email || '' })
const errors = ref<Record<string, string>>({})
const saving = ref(false)
async function saveProfile() {
  saving.value = true
  errors.value = {}
  try {
    await api('/profile', { method: 'PUT', body: { ...p } })
    ui.toast('Profile saved.', 'success')
  } catch (e) {
    errors.value = api.errors(e)
    ui.toast(errors.value._form || 'Please fix the marked field.', 'error')
  } finally { saving.value = false }
}

const pw = reactive({ current: '', password: '', again: '' })
const pwErrors = ref<Record<string, string>>({})
const pwBusy = ref(false)
async function changePassword() {
  pwErrors.value = {}
  if (pw.password !== pw.again) { pwErrors.value = { again: 'The two new passwords do not match.' }; return }
  pwBusy.value = true
  try {
    await api('/password', { method: 'POST', body: { current: pw.current, password: pw.password } })
    Object.assign(pw, { current: '', password: '', again: '' })
    ui.toast('Password changed.', 'success')
  } catch (e) {
    pwErrors.value = api.errors(e)
  } finally { pwBusy.value = false }
}
const fmt = (s?: string | null) => (s ? new Date(s).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Not yet')
const initial = computed(() => (p.first_name || data.value?.username || '?').slice(0, 1).toUpperCase())
</script>

<template>
  <AdminPage title="My profile" place="" wide>
    <div class="s-page">
      <AdminSpecialHead title="My profile" sub="Your details for this admin, and your password." />
      <div class="pf">
        <section class="pf-card">
          <div class="pf-who">
            <span class="pf-avatar" aria-hidden="true">{{ initial }}</span>
            <div><b>{{ [p.first_name, p.last_name].filter(Boolean).join(' ') || data.username }}</b><small>Username: {{ data.username }}</small><small>Last signed in: {{ fmt(data.last_login) }}</small></div>
          </div>
          <form class="pf-form" @submit.prevent="saveProfile">
            <div class="pf-two">
              <div class="field"><label class="field-label" for="pf-first">First name</label><input id="pf-first" v-model="p.first_name" class="input" type="text" autocomplete="given-name" /></div>
              <div class="field"><label class="field-label" for="pf-last">Last name</label><input id="pf-last" v-model="p.last_name" class="input" type="text" autocomplete="family-name" /></div>
            </div>
            <div class="field" :class="{ 'field-error-state': errors.email }">
              <label class="field-label" for="pf-email">Email</label>
              <input id="pf-email" v-model="p.email" class="input" type="email" autocomplete="email" />
              <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
            </div>
            <div><button type="submit" class="btn btn-primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save profile' }}</button></div>
          </form>
        </section>

        <section class="pf-card">
          <h2>Change password</h2>
          <form class="pf-form" @submit.prevent="changePassword">
            <div class="field" :class="{ 'field-error-state': pwErrors.current }">
              <label class="field-label" for="pf-cur">Current password</label>
              <input id="pf-cur" v-model="pw.current" class="input" type="password" autocomplete="current-password" required />
              <p v-if="pwErrors.current" class="field-error">{{ pwErrors.current }}</p>
            </div>
            <div class="pf-two">
              <div class="field" :class="{ 'field-error-state': pwErrors.password }">
                <label class="field-label" for="pf-new">New password</label>
                <input id="pf-new" v-model="pw.password" class="input" type="password" autocomplete="new-password" required />
                <p v-if="pwErrors.password" class="field-error">{{ pwErrors.password }}</p>
                <p v-else class="field-help">At least 8 characters.</p>
              </div>
              <div class="field" :class="{ 'field-error-state': pwErrors.again }">
                <label class="field-label" for="pf-again">New password again</label>
                <input id="pf-again" v-model="pw.again" class="input" type="password" autocomplete="new-password" required />
                <p v-if="pwErrors.again" class="field-error">{{ pwErrors.again }}</p>
              </div>
            </div>
            <p v-if="pwErrors._form && !pwErrors.current && !pwErrors.password && !pwErrors.again" class="field-error">{{ pwErrors._form }}</p>
            <div><button type="submit" class="btn btn-primary" :disabled="pwBusy">{{ pwBusy ? 'Changing…' : 'Change password' }}</button></div>
          </form>
        </section>
      </div>
    </div>
  </AdminPage>
</template>

<style>
.pf{display:grid;gap:1.1rem;max-width:720px;margin-top:1.1rem}
.pf-card{padding:clamp(1.1rem,2.5vw,1.75rem);border:1px solid var(--line);border-radius:14px;background:var(--surface)}
.pf-card h2{margin:0 0 1rem;font-size:1.05rem;font-weight:650}
.pf-who{display:flex;align-items:center;gap:1rem;margin-bottom:1.3rem;padding-bottom:1.2rem;border-bottom:1px solid var(--line)}
.pf-who b{display:block;font-size:1.05rem}
.pf-who small{display:block;color:var(--muted);font-size:.85rem;margin-top:.1rem}
.pf-avatar{flex:none;display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--accent-soft);color:var(--accent-text);font-size:1.3rem;font-weight:700}
.pf-form{display:grid;gap:1rem}
.pf-two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
@media (max-width:640px){.pf-two{grid-template-columns:1fr}}
</style>
