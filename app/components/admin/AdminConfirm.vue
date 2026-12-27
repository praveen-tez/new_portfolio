<script setup lang="ts">
// The "are you sure?" box. Rendered once by the admin layout; open it with useAdminUi().confirm().
const ui = useAdminUi()
const el = ref<HTMLDialogElement | null>(null)
watch(() => ui.dialog.value, (d) => {
  if (!el.value) return
  if (d && !el.value.open) el.value.showModal()
  if (!d && el.value.open) el.value.close()
})
const danger = computed(() => {
  const d = ui.dialog.value
  return !!d && (d.danger ?? /delet|remov/i.test(d.yes || ''))
})
</script>

<template>
  <dialog ref="el" class="dialog" aria-labelledby="confirm-title" @cancel.prevent="ui.answer(false)" @click.self="ui.answer(false)">
    <template v-if="ui.dialog.value">
      <div class="dialog-head"><h2 id="confirm-title">{{ ui.dialog.value.title }}</h2></div>
      <div v-if="ui.dialog.value.what || ui.dialog.value.where" class="dialog-body">
        <p v-if="ui.dialog.value.what"><strong>{{ ui.dialog.value.what }}</strong></p>
        <p v-if="ui.dialog.value.where">{{ ui.dialog.value.where }}</p>
      </div>
      <div class="dialog-foot">
        <button type="button" class="btn btn-secondary" data-no @click="ui.answer(false)">{{ ui.dialog.value.no || 'Cancel' }}</button>
        <button type="button" class="btn" :class="danger ? 'btn-danger-solid' : 'btn-primary'" data-yes autofocus @click="ui.answer(true)">{{ ui.dialog.value.yes || 'Confirm' }}</button>
      </div>
    </template>
  </dialog>
</template>
