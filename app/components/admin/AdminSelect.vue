<script setup lang="ts">
// A dropdown that opens below its button and floats over the page (not the operating system's own list).
// options: [value, label] pairs. Used for filters, form fields and inline table editing.
const props = defineProps<{ modelValue: string | number | null | undefined; options: [string, string][]; ariaLabel?: string; id?: string; name?: string; small?: boolean; invalid?: boolean; up?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()
const open = ref(false)
const current = computed(() => String(props.modelValue ?? ''))
const label = computed(() => props.options.find(([v]) => v === current.value)?.[1] ?? props.options[0]?.[1] ?? '')
function pick(v: string) {
  open.value = false
  if (v === current.value) return
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<template>
  <AdminDropdown v-model:open="open" class="asel" :up="up">
    <template #trigger="{ toggle, open: isOpen }">
      <button type="button" class="select asel-btn" :class="{ 'select-sm': small, 'is-open': isOpen }" data-trigger aria-haspopup="menu" :aria-expanded="isOpen" :aria-label="ariaLabel" :aria-invalid="invalid || undefined" @click="toggle">
        <span>{{ label }}</span><i class="icon-chevron-down" aria-hidden="true"></i>
      </button>
      <input v-if="name" type="hidden" :name="name" :value="current">
    </template>
    <button v-for="[v, l] in options" :key="v" type="button" class="menu-item asel-item" :class="{ 'is-current': v === current }" role="menuitem" @click="pick(v)">
      <i :class="v === current ? 'icon-check' : ''" aria-hidden="true"></i>{{ l }}
    </button>
  </AdminDropdown>
</template>
