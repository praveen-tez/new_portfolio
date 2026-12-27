<script setup lang="ts">
// Short page header for Works and Products: title and lead on the left, three figures on the right.
defineProps<{ status: string; title: string; lead: string; stats: [number, string][] }>()
</script>

<template>
  <header class="b-wrap ph">
    <div>
      <p class="ph-status"><i aria-hidden="true"></i><SiteRaw :html="status" /></p>
      <h1 v-html="title"></h1>
      <p class="ph-lead" v-html="lead"></p>
    </div>
    <slot />
  </header>
</template>
