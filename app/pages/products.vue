<script setup lang="ts">
// Products page: the experimental lab (port of pages/common/products.html).
const { t, site } = await useSite()
const route = useRoute()
const { data } = await useAsyncData('products', () => $fetch('/api/site/products', { headers: useRequestHeaders(['cookie']), query: 'preview' in route.query ? { preview: '' } : {} }))
const pr = data.value!

useHead({
  title: 'Products | ' + site.site_name,
  meta: [{ property: 'og:title', content: site.seo_title }],
  link: [
    { rel: 'stylesheet', href: '/css/bureau/archive.css?v=7' },
    { rel: 'stylesheet', href: '/css/bureau/board.css?v=6' },
    { rel: 'stylesheet', href: '/css/bureau/products.css?v=2' },
  ],
  script: [{
    innerHTML: "(function(){\n  var btns=document.querySelectorAll('.lab-filters-row button'),specs=document.querySelectorAll('.ex'),none=document.getElementById('labNone');\n  btns.forEach(function(b){b.addEventListener('click',function(){\n    var f=b.dataset.f,n=0;\n    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});\n    specs.forEach(function(s){var show=f==='all'||s.dataset.status===f;s.hidden=!show;if(show)n++});\n    if(none)none.hidden=n>0;\n  })});\n})();",
    tagPosition: 'bodyClose', tagPriority: 101,
  }],
})
</script>

<template>
  <SitePageHero :status="t('ui.experimental_lab', 'Experimental lab')" :title="t('products.heading', 'Products and experiments')" :lead="t('products.intro', 'Each specimen below started as a question. Here is the objective, the build, and where you can try it.')" :stats="pr.hero_stats" />

  <section class="arch b-wrap" id="lab" aria-label="Products">
    <div v-if="pr.products.length > 4" class="arch-bar">
      <div class="arch-filters lab-filters-row" role="group" aria-label="Filter specimens">
        <button type="button" class="arch-chip" data-f="all" aria-pressed="true" v-html="t('ui.all', 'All')"></button>
        <button type="button" class="arch-chip" data-f="live" aria-pressed="false" v-html="t('ui.live', 'Live')"></button>
        <button type="button" class="arch-chip" data-f="beta" aria-pressed="false" v-html="t('ui.beta', 'Beta')"></button>
        <button type="button" class="arch-chip" data-f="building" aria-pressed="false" v-html="t('ui.in_build', 'In build')"></button>
      </div>
    </div>

    <ul class="ex-grid">
      <li v-for="p in pr.products" :key="p.id" class="ex" :data-status="p.status">
        <figure class="ex-shot">

          <img class="no-shimmer" v-if="p.image_url" :src="p.image_url === '/assets/projects/wo.webp' && p.slug === 'zenny-ai' ? '/assets/projects/zenny/cover.svg' : p.image_url" alt="" loading="lazy">
          <div v-else class="bd-blank" aria-hidden="true">
            <svg viewBox="0 0 120 72" width="132" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="6" y="4" width="108" height="64" rx="5" />
              <path d="M6 18h108M24 18v50M34 32h22M34 45h22M34 58h22M68 32h18M81 45h22M66 58h11" />
            </svg>
          </div>
        </figure>
        <p class="ex-meta"><span>{{ p.kind_label }}</span><span :class="['ex-status', 'ex-status--' + p.status]">{{ p.status_label }}</span></p>
        <h2>{{ p.name }}</h2>
        <p v-if="p.tagline && !p.description" class="ex-tag">{{ p.tagline }}</p>
        <p v-if="p.objective" class="ex-more"><b><SiteRaw :html="t('ui.objective', 'Objective')" />:</b> {{ p.objective }}</p>
        <p v-if="p.description" class="ex-more">{{ p.description }}</p>
        <p v-if="p.tech_list.length && !p.description" class="ex-tech"><span v-for="x in p.tech_list" :key="x">{{ x }}</span></p>
        <div class="ex-act">
          <a v-if="p.live_url" class="ex-btn ex-btn--solid" :href="p.live_url" target="_blank" rel="noopener">Open {{ p.name }}</a>
          <a v-if="p.store_url" class="ex-btn" :href="p.store_url" target="_blank" rel="noopener" v-html="t('ui.get_the_app', 'Get the app')"></a>
          <a v-if="p.case_study_slug" class="ex-btn" :href="'/case-studies/' + p.case_study_slug + '/?from=products'" v-html="t('ui.read_the_case_file', 'Read the case file')"></a>
          <a v-if="p.source_url" class="ex-btn" :href="p.source_url" target="_blank" rel="noopener" v-html="t('ui.view_source', 'View source')"></a>
        </div>
      </li>
      <li v-if="!pr.products.length" class="arch-empty" v-html="t('ui.the_lab_is_between_experiments_new_specimens_soon', 'The lab is between experiments. New specimens soon.')"></li>
    </ul>
    <p class="arch-empty" id="labNone" hidden v-html="t('ui.no_specimens_with_that_status_yet', 'No specimens with that status yet.')"></p>
  </section>
</template>
