<script setup lang="ts">
// 404 / error page (port of 404.html).
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
const site = await useSite()
const { t } = site
useHead({ title: 'Page not found · ' + site.site.site_name, link: [{ rel: 'stylesheet', href: '/css/bureau/desk.css?v=1' }] })
</script>

<template>
  <NuxtLayout>
    <section class="b-wrap util">
      <p class="b-eyebrow" v-html="t('ui.error_404_missing_file', 'Error 404 · Missing file')"></p>
      <h1 v-html="t('ui.this_page_is_not_in_the_archive', 'This page is <em>not in the archive.</em>')"></h1>
      <p class="b-lead" v-html="t('ui.the_link_may_be_old_or_mistyped_start_from_headquarters_and_', 'The link may be old or mistyped. Start from headquarters and work back, or pick a drawer below.')"></p>
      <div class="util-act">
        <a href="/" class="b-btn b-btn--primary" v-html="t('ui.investigation_headquarters', 'Investigation Headquarters')"></a>
        <a href="/works/" class="b-btn" v-html="t('ui.case_archives_2', 'Case Archives')"></a>
        <a href="/contact/" class="b-btn" v-html="t('ui.report_a_broken_link', 'Report a broken link')"></a>
      </div>
    </section>
  </NuxtLayout>
</template>
