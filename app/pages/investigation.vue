<script setup lang="ts">
const { site } = await useSite()
const boardView = useRoute().query.view === 'board'
const home = boardView ? (await useAsyncData('board-home', () => $fetch('/api/site/home'))).data.value : null
const works = boardView ? null : (await useAsyncData('investigation', () => $fetch('/api/site/works'))).data.value
const cases = (works?.projects || []).map((p: any) => ({
  no: p.case_no,
  title: p.works_title || p.title,
  category: p.category,
  group: p.category_slug || p.filter_group,
  tagline: p.tagline || p.card_description || '',
  image: p.works_image_src || p.card_image_src || '',
  link: p.has_page ? p.card_link : '',
  external: p.external_url || p.website_link || '',
  facts: p.facts || [],
}))
const wall: any[] = home?.wall || []
const heroStats: [number, string][] = boardView
  ? [[wall.length, 'Case files'], [new Set(wall.map((c: any) => c.category)).size, 'Industries']]
  : [[cases.length, 'Case files'], [new Set(cases.map((c: any) => c.category)).size, 'Industries']]
// JSON inside a script tag: keep a "<" from ever closing it
const json = JSON.stringify(cases).replace(/</g, String.fromCharCode(92) + 'u003c')

useHead({
  title: (boardView ? 'Investigation board' : 'Investigation room') + ' | ' + site.site_name,
  meta: [
    { name: 'description', content: boardView ? 'Follow the threads between projects on the interactive investigation board.' : 'A 3D room where every case file is pinned to the wall. Look around, pick a case and read the problem, evidence, solution and result.' },
    { property: 'og:title', content: (boardView ? 'Investigation board' : 'Investigation room') + ' | ' + site.site_name },
  ],
  link: [{ rel: 'stylesheet', href: '/css/bureau/archive.css?v=7' }, { rel: 'stylesheet', href: '/css/bureau/board.css?v=6' }, { rel: 'stylesheet', href: '/css/investigation.css?v=9' }, ...(boardView ? [{ rel: 'stylesheet', href: '/css/bureau/crimeboard.css?v=25' }] : [])],
  script: boardView ? [{ src: '/js/crimeboard.js?v=4', defer: true }] : [
    { id: 'inv-data', type: 'application/json', innerHTML: json },
    { src: '/js/investigation.js?v=6', type: 'module', tagPosition: 'bodyClose', tagPriority: 101 },
  ],
})
</script>

<template>
  <div class="inv">
    <SitePageHero
      :status="'Agent TEZ · ' + (boardView ? home?.wall.length : cases.length) + ' case files'"
      :title="'Investigation ' + (boardView ? 'board' : 'room')"
      :lead="boardView ? 'Follow the threads between projects. Point to trace a connection, select a case to open its file.' : 'Look around the room and select a photo to explore a project.'"
      :stats="heroStats">
      <nav class="inv-views" aria-label="Investigation view">
      <a href="/investigation/" :aria-current="boardView ? undefined : 'page'">3D room</a>
      <a href="/investigation/?view=board" :aria-current="boardView ? 'page' : undefined">Thread board</a>
    </nav>
    </SitePageHero>
    <SiteCrimeBoard v-if="home" :home="home" :name="site.hero_title.replace(/^Hi, I[’']m /, '')" />
    <section v-else class="inv-stage" aria-label="3D investigation room">
      <div class="inv-loading" role="status">
        <p>Explore the cases in 3D or follow the threads on the board.</p>
        <a href="/investigation/?view=board">Open the thread board →</a>
        <a href="/works/">Go to Works →</a>
      </div>
      <div class="inv-scene">
        <div class="inv-canvas" data-inv-canvas></div>
        <aside class="inv-panel" data-inv-panel aria-label="Case preview" hidden></aside>
      </div>
      <div class="inv-controls">
        <button type="button" data-prev aria-label="Previous case">←</button>
        <p role="status" data-inv-hint>Choose a photo or use the arrows to explore</p>
        <button type="button" data-next aria-label="Next case">→</button>
      </div>
    </section>
  </div>
</template>
