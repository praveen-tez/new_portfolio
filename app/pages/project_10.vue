<script setup lang="ts">
// /project_10/ - ZORA travel app case study, content copied unchanged from the old template.
const { data } = await useAsyncData('project10', () => $fetch('/api/site/project10'))
const d = data.value!
useHead({
  link: [
    { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css' },
    { rel: 'stylesheet', href: '/css/case2.css' },
  ],
  script: d.scripts.map((s: any) => (s.src ? { src: s.src, tagPosition: 'bodyClose' as const } : { innerHTML: s.inner, tagPosition: 'bodyClose' as const })),
})
</script>

<template>
  <div style="display: contents" v-html="d.html"></div>
</template>
