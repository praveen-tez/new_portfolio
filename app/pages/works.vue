<script setup lang="ts">
// Works page: the case archive (port of pages/common/works.html). Filtering is done by /js/archive.js.
const { t, site } = await useSite()
const route = useRoute()
const { data } = await useAsyncData('works', () => $fetch('/api/site/works', { headers: useRequestHeaders(['cookie']), query: 'preview' in route.query ? { preview: '' } : {} }))
const w = data.value!

useHead({
  title: 'Case studies | ' + site.site_name,
  meta: [{ property: 'og:title', content: site.seo_title }],
  link: [
    { rel: 'stylesheet', href: '/css/bureau/board.css?v=6' },
    { rel: 'stylesheet', href: '/css/bureau/works.css?v=2' },
  ],
  script: [{ src: '/js/archive.js?v=3', defer: true, tagPosition: 'bodyClose', tagPriority: 101 }],
})
</script>

<template>
  <SitePageHero :status="t('ui.case_archives', 'Case archives')" :title="t('works.heading', 'Selected work')" :lead="t('works.intro', 'Explore my projects by industry.') + ' <a href=&quot;/investigation/?view=board&quot;>Explore the investigation board ↗</a>'" :stats="w.hero_stats" />
  <div class="b-wrap work-list" id="archive">

    <form class="arch-bar" role="search" hidden>
      <label class="archive-search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Search projects" placeholder="Search projects, roles or tools" />
      </label>
      <select aria-label="Industry">
        <option value="all">All industries</option>
        <option v-for="f in w.filters" :key="f[0]" :value="f[0]">{{ f[1] }} ({{ f[2] }})</option>
      </select>
      <div class="archive-views" role="group" aria-label="Project layout">
        <button type="button" data-layout="files" aria-label="Case folders" aria-pressed="true" title="Case folders">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z"/></svg>
        </button>
        <button type="button" data-layout="list" aria-label="Compact list" aria-pressed="false" title="Compact list">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 4h3m2 0h13M1 10h3m2 0h13M1 16h3m2 0h13"/></svg>
        </button>
      </div>
      <div class="archive-status">
        <p role="status"><span data-shown>{{ w.total }}</span> of {{ w.total }} projects</p>
        <button type="reset" hidden>Clear filters</button>
      </div>
    </form>

    <ol class="arch-list">
      <li v-for="p in w.projects" :key="p.id" class="arch-entry" :data-category="p.filter_group"
          :data-keywords="[p.title, p.works_title, p.category, p.my_role, p.platform, p.tools, p.tagline, p.works_description].join(' ')">
        <article class="arch-row">
          <div class="file-label">
            <span>Case {{ p.case_no }}</span>
            <span>{{ p.category }}</span>
          </div>
          <div class="file-body">
            <div class="project-id">
              <img v-if="p.works_image_src" :src="p.works_image_src" alt="" loading="lazy" draggable="false"
                   :class="['no-shimmer', { 'project-symbol': p.works_image_src.includes('/projects/files/') }]" />
              <div>
                <h2 class="arch-name">
                  <a v-if="p.has_page" :href="p.card_link" class="arch-open">{{ p.works_title || p.title }}</a>
                  <span v-else>{{ p.works_title || p.title }}</span>
                </h2>
                <p class="work-role">{{ p.my_role }}<template v-if="p.timeline"> · {{ p.timeline }}</template></p>
              </div>
            </div>
            <p class="arch-summary">{{ p.tagline || p.works_description || p.card_description }}</p>
            <div class="file-actions">
              <span v-if="p.has_page">{{ p.file_type === 'Case study' ? 'Read case study' : 'View project' }}<template v-if="p.is_protected"> (password needed)</template> →</span>
              <span v-else-if="!p.external_url">{{ t('ui.coming_soon', 'Case study coming soon') }}</span>
              <a v-if="p.external_url" :href="p.external_url" target="_blank" rel="noopener" :aria-label="'Live site for ' + (p.works_title || p.title) + ' (opens in a new tab)'">Live site ↗</a>
            </div>
          </div>
        </article>
      </li>
    </ol>
    <p class="arch-empty" hidden>No matching projects. Try another keyword or clear the filters.</p>
    <aside class="arch-close">
      <h2 v-html="t('works.closing', 'Have a problem worth investigating?')"></h2>
      <a href="/contact/" class="b-btn b-btn--primary" v-html="t('works.closing_button', 'Discuss a project')"></a>
    </aside>
  </div>
</template>
