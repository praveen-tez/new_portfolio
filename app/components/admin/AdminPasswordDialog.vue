<script setup lang="ts">
// "Change password" for the signed-in admin.
const open = defineModel<boolean>({ default: false })
const api = useAdminApi()
const ui = useAdminUi()
const el = ref<HTMLDialogElement | null>(null)
const form = reactive({ current: '', password: '', again: '' })
const errors = ref<Record<string, string>>({})
const busy = ref(false)

watch(open, (v) => {
  if (!el.value) return
  if (v && !el.value.open) { Object.assign(form, { current: '', password: '', again: '' }); errors.value = {}; el.value.showModal() }
  if (!v && el.value.open) el.value.close()
})

async function save() {
  errors.value = {}
  if (form.password !== form.again) { errors.value = { again: 'The two password fields didn’t match.' }; return }
  busy.value = true
  try {
    await api('/password', { method: 'POST', body: { current: form.current, password: form.password } })
    ui.toast('Password changed.')
    open.value = false
  } catch (e) {
    errors.value = api.errors(e)
  } finally { busy.value = false }
}
</script>

<template>
  <dialog ref="el" class="dialog" aria-labelledby="pw-title" @close="open = false" @click.self="open = false">
    <form @submit.prevent="save">
      <div class="dialog-head"><h2 id="pw-title">Change password</h2></div>
      <div class="dialog-body">
        <div class="field" :class="{ 'field-error-state': errors.current }">
          <label class="field-label" for="pw_current">Current password</label>
          <input id="pw_current" v-model="form.current" class="input" type="password" autocomplete="current-password" required>
          <p v-if="errors.current" class="field-error">{{ errors.current }}</p>
        </div>
        <div class="field" :class="{ 'field-error-state': errors.password }">
          <label class="field-label" for="pw_new">New password</label>
          <input id="pw_new" v-model="form.password" class="input" type="password" autocomplete="new-password" required>
          <p v-if="errors.password" class="field-error">{{ errors.password }}</p>
        </div>
        <div class="field" :class="{ 'field-error-state': errors.again }">
          <label class="field-label" for="pw_again">Repeat new password</label>
          <input id="pw_again" v-model="form.again" class="input" type="password" autocomplete="new-password" required>
          <p v-if="errors.again" class="field-error">{{ errors.again }}</p>
        </div>
        <p v-if="errors._form && !errors.current && !errors.password && !errors.again" class="field-error dialog-error">{{ errors._form }}</p>
      </div>
      <div class="dialog-foot">
        <button type="button" class="btn btn-secondary" @click="open = false">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="busy">Change password</button>
      </div>
    </form>
  </dialog>
</template>
