<script setup lang="ts">
// A side panel that shows a page of your portfolio as visitors see it, without leaving the admin.
const props = defineProps<{ url: string; title: string }>()
const emit = defineEmits<{ close: [] }>()
const device = ref<'desktop' | 'phone'>('desktop')
const loading = ref(true)
const stamp = ref(0)
const src = computed(() => props.url + (props.url.includes('#') ? '' : '') )
const frame = ref<HTMLIFrameElement>()
function reload() { loading.value = true; stamp.value++ }
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') emit('close') }
onMounted(() => { document.addEventListener('keydown', onKey); document.documentElement.classList.add('preview-open') })
onBeforeUnmount(() => { document.removeEventListener('keydown', onKey); document.documentElement.classList.remove('preview-open') })
</script>

<template>
  <Teleport to="body">
    <div class="pv-scrim" @click="emit('close')"></div>
    <aside class="pv" role="dialog" aria-modal="true" :aria-label="'Preview: ' + title">
      <header class="pv-bar">
        <div class="pv-title"><i class="icon-eye" aria-hidden="true"></i><b>{{ title }}</b><span>Live preview</span></div>
        <div class="pv-devices" role="group" aria-label="Screen size">
          <button type="button" :class="{ 'is-on': device === 'desktop' }" :aria-pressed="device === 'desktop'" title="Desktop" @click="device = 'desktop'"><i class="icon-monitor" aria-hidden="true"></i></button>
          <button type="button" :class="{ 'is-on': device === 'phone' }" :aria-pressed="device === 'phone'" title="Phone" @click="device = 'phone'"><i class="icon-smartphone" aria-hidden="true"></i></button>
        </div>
        <button type="button" class="btn btn-ghost btn-icon btn-sm" title="Reload" aria-label="Reload preview" @click="reload"><i class="icon-refresh-cw" aria-hidden="true"></i></button>
        <a class="btn btn-ghost btn-icon btn-sm" :href="url" target="_blank" rel="noopener" title="Open in a new tab" aria-label="Open in a new tab"><i class="icon-external-link" aria-hidden="true"></i></a>
        <button type="button" class="btn btn-secondary btn-icon btn-sm" aria-label="Close preview" @click="emit('close')"><i class="icon-x" aria-hidden="true"></i></button>
      </header>
      <div class="pv-stage" :class="'is-' + device">
        <div class="pv-device">
          <span v-if="loading" class="pv-loading"><i class="icon-loader-circle" aria-hidden="true"></i>Loading</span>
          <iframe :key="stamp" ref="frame" :src="src" :title="'Preview of ' + title" @load="loading = false"></iframe>
        </div>
      </div>
    </aside>
  </Teleport>
</template>
