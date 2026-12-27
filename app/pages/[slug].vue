<script setup lang="ts">
// Every other page: about, thank-you, coming-soon and any page made in admin (port of page_detail_view).
const { t, site } = await useSite()
const route = useRoute()
const slug = String(route.params.slug)
const { data, error } = await useAsyncData('page-' + slug, () => $fetch('/api/site/page/' + encodeURIComponent(slug), { headers: useRequestHeaders(['cookie']), query: 'preview' in route.query ? { preview: '' } : {} }))
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const d = data.value as any
const kind: string = d.kind

const css = (href: string) => ({ rel: 'stylesheet', href })
if (kind === 'about') {
  useHead({ title: 'About | ' + site.site_name, meta: [{ property: 'og:title', content: site.seo_title }], link: [css('/css/bureau/dossier.css?v=23'), css('/css/bureau/about.css?v=18')] })
} else if (kind === 'thank-you') {
  useHead({ title: 'Message received | ' + site.site_name, meta: [{ property: 'og:title', content: site.seo_title }], link: [css('/css/bureau/desk.css?v=4')] })
} else if (kind === 'coming-soon') {
  useHead({ title: 'Coming soon | ' + site.site_name, meta: [{ property: 'og:title', content: site.seo_title }], link: [css('/css/bureau/desk.css?v=1')] })
} else {
  useHead({ title: d.page.title + ' | ' + site.site_name, meta: [{ property: 'og:title', content: site.seo_title }], link: [css('/css/bureau/dossier.css?v=1'), css('/css/bureau/report.css?v=1')] })
}
</script>

<template>
  <SiteAbout v-if="kind === 'about'" :d="d" />

  <div v-else-if="kind === 'thank-you'" class="b-wrap">
    <section class="filed">
      <p class="filed-stamp" v-html="t('thanks.stamp', 'Received')"></p>
      <h1 v-html="t('thanks.heading', 'Received. <em>I’ll reply personally.</em>')"></h1>
      <p class="filed-lead" v-html="t('thanks.text', 'Your message is in my inbox. Expect an answer from me, not an auto-responder.')"></p>
      <ol class="filed-steps">
        <li><span v-html="t('thanks.now', 'Done')"></span><SiteRaw :html="t('thanks.step1', 'Your case is filed')" /></li>
        <li><span v-html="t('thanks.next', 'Next')"></span><SiteRaw :html="t('thanks.step2', 'I read it myself')" /></li>
        <li><span v-html="t('thanks.then', 'Then')"></span><SiteRaw :html="t('thanks.step3', 'I write back to you')" /></li>
      </ol>
      <div class="util-act">
        <a href="/" class="b-btn b-btn--primary" v-html="t('ui.back_to_headquarters', 'Back to headquarters')"></a>
        <a href="/works/" class="b-btn" v-html="t('ui.browse_case_archives', 'Browse case archives')"></a>
      </div>
    </section>
  </div>

  <section v-else-if="kind === 'coming-soon'" class="b-wrap util">
    <p class="b-eyebrow" v-html="t('ui.case_file_in_progress', 'Case file · In progress')"></p>
    <h1 v-html="t('ui.still_being_written_up', 'Still being <em>written up.</em>')"></h1>
    <p class="b-lead" v-html="t('ui.im_documenting_this_one_properly_from_the_first_question_to_', 'I’m documenting this one properly, from the first question to the result. Check back soon.')"></p>
    <div class="util-act">
      <a href="/works/" class="b-btn b-btn--primary" v-html="t('ui.other_case_files', 'Other case files')"></a>
      <a href="/" class="b-btn" v-html="t('ui.back_home', 'Back home')"></a>
    </div>
  </section>

  <article v-else class="b-wrap d-doc">
    <header class="d-doc-head">
      <h1 v-if="d.page.heading" class="d-doc-title" v-html="d.page.heading"></h1>
      <h1 v-else class="d-doc-title">{{ d.page.title }}</h1>
    </header>

    <div :class="['d-doc-body', { 'has-photo': d.page.profile_image_url }]">
      <figure v-if="d.page.profile_image_url" class="d-photo b-paper d-photo--small">
        <span class="d-clip" aria-hidden="true"></span>
        <img :src="d.page.profile_image_url" :alt="d.page.title" loading="lazy" />
      </figure>
      <div class="d-prose" v-html="d.page.content_rich"></div>
    </div>

    <section v-for="(b, i) in d.blocks" :key="b.id" class="d-doc-body" :id="b.anchor_id">
      <div v-if="b.block_type === 'html'" style="display: contents" v-html="b.body"></div>
      <CaseBlock v-else :b="b" :exhibit="i + 1" title="" />
    </section>

    <figure v-if="d.page.quote" class="d-note b-paper d-note--doc"><span class="d-tape" aria-hidden="true"></span><blockquote><p v-html="d.page.quote"></p></blockquote></figure>
  </article>
</template>
