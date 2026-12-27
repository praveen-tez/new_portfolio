<script setup lang="ts">
// Placeholder shapes shown while a screen loads, so the page never flashes blank.
defineProps<{ kind?: 'dashboard' | 'table' | 'form' }>()
</script>

<template>
  <div class="s-skel" aria-hidden="true">
    <div class="s-skel-line s-skel-title"></div>
    <div class="s-skel-line s-skel-sub"></div>
    <template v-if="kind === 'dashboard'">
      <div class="s-skel-strip"><div v-for="n in 4" :key="n" class="s-skel-box"></div></div>
      <div class="s-skel-chart"></div>
    </template>
    <template v-else-if="kind === 'form'">
      <div v-for="n in 3" :key="n" class="s-skel-chart"></div>
    </template>
    <template v-else>
      <div class="s-skel-line s-skel-bar"></div>
      <div v-for="n in 6" :key="n" class="s-skel-line s-skel-row"></div>
    </template>
  </div>
</template>
