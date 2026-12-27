<script setup lang="ts">
// "How every case runs": the ten investigation steps.
defineProps<{ steps: { n: number; label: string; text: string }[] }>()
const { t } = await useSite()
</script>

<template>
  <section class="b-wrap b-method" aria-labelledby="m-h">
    <div class="m-head">
      <h2 id="m-h" class="m-h2" v-html="t('method.heading', 'How every case runs')"></h2>
      <p class="m-sub" v-html="t('method.intro', 'Ten steps from the first call to the final result. Case reports are filed under these headings.')"></p>
    </div>
    <ol class="m-steps">
      <li v-for="s in steps" :key="s.n" class="m-step"><span class="m-n">{{ pad(s.n, 2) }}</span><b>{{ s.label }}</b><span>{{ s.text }}</span></li>
    </ol>
  </section>
</template>
