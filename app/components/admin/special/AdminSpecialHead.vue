<script setup lang="ts">
// The header every special screen prints: title, one-line description, an optional back button and the page actions on the right.
defineProps<{ title: string; sub?: string; back?: string; backLabel?: string }>()
useAdminScreens()
</script>

<template>
  <header class="page-head" :class="{ 'has-back': back }">
    <NuxtLink v-if="back" class="df-back" :to="back" :aria-label="backLabel || 'Back'" :title="backLabel || 'Back'"><i class="icon-arrow-left" aria-hidden="true"></i></NuxtLink>
    <div class="page-head-main">
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="sub" class="page-sub">{{ firstSentence(sub) }}</p>
    </div>
    <div v-if="$slots.default" class="page-actions"><slot /></div>
  </header>
</template>
