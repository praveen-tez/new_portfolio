<script setup lang="ts">
// Page navigation under every list: which rows you see, rows per page, and page numbers.
const props = defineProps<{ total: number; page: number; perPage: number }>()
const emit = defineEmits<{ page: [n: number]; size: [n: number] }>()
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)))
const from = computed(() => (props.total ? (props.page - 1) * props.perPage + 1 : 0))
const to = computed(() => Math.min(props.total, props.page * props.perPage))
const numbers = computed(() => {
  const out: (number | '…')[] = []
  for (let n = 1; n <= pages.value; n++) {
    if (n === 1 || n === pages.value || Math.abs(n - props.page) <= 1) out.push(n)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
})
const SIZES: [string, string][] = [['10', '10 per page'], ['25', '25 per page'], ['50', '50 per page'], ['100', '100 per page']]
</script>

<template>
  <nav v-if="total > 0" class="pager" aria-label="Pages">
    <span class="pager-info">Showing <b>{{ from }}–{{ to }}</b> of <b>{{ total }}</b></span>
    <div class="pager-right">
      <AdminSelect small up :model-value="String(perPage)" :options="SIZES" aria-label="Rows per page" @change="(v: string) => emit('size', Number(v))" />
      <div class="pager-pages">
        <button type="button" class="btn btn-ghost btn-icon btn-sm" :disabled="page <= 1" aria-label="Previous page" @click="emit('page', page - 1)"><i class="icon-chevron-left" aria-hidden="true"></i></button>
        <template v-for="(n, i) in numbers" :key="i">
          <span v-if="n === '…'" class="pager-gap">…</span>
          <button v-else type="button" class="pager-num" :class="{ 'is-current': n === page }" :aria-current="n === page ? 'page' : undefined" @click="emit('page', n)">{{ n }}</button>
        </template>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" :disabled="page >= pages" aria-label="Next page" @click="emit('page', page + 1)"><i class="icon-chevron-right" aria-hidden="true"></i></button>
      </div>
    </div>
  </nav>
</template>
