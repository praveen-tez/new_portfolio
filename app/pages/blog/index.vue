<script setup lang="ts">
// /blog/ - the list of posts (port of blog.html). Filters by ?tag= and pages with ?page=
const route = useRoute()
const { data } = await useAsyncData('blog-list', () => useRequestFetch()('/api/site/blog', { query: { tag: route.query.tag, page: route.query.page } }), { watch: [() => route.fullPath] })
const d = data.value as any
const site = await useSite()
const { t } = site
useHead({
  title: `Blog | ${site.site.site_name}`,
  link: [
    { rel: 'stylesheet', href: '/css/bureau/board.css?v=6' },
    { rel: 'stylesheet', href: '/css/bureau/blog.css?v=9' },
    { rel: 'alternate', type: 'application/rss+xml', title: 'Blog', href: '/blog/feed/' },
  ],
})
// Python-style urlencode for tag links (everything but letters, digits and _.-~/ is escaped)
const enc = (s: string) => encodeURIComponent(s).replace(/%2F/g, '/').replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
const pageLink = (n: number) => '?' + (d.chosen ? 'tag=' + enc(d.chosen) + '&' : '') + 'page=' + n
</script>

<template>
  <header class="b-wrap ph">
    <div>
      <h1 v-html="t('blog.heading', 'Design field notes')"></h1>
      <p class="ph-lead" v-html="t('blog.intro', 'Notes on product design, research and interaction.')"></p>
    </div>
  </header>

  <section class="bl b-wrap">
    <nav v-if="d.chosen || d.posts.length > 4" class="bl-filter" aria-label="Filter by topic">
      <a href="/blog/" :aria-current="!d.chosen ? 'true' : undefined">All</a>
      <a v-for="tg in d.tags" :key="tg" :href="'/blog/?tag=' + enc(tg)" :aria-current="tg === d.chosen ? 'true' : undefined">{{ tg }}</a>
    </nav>

    <a v-for="p in d.featured" :key="p.id" class="bl-feature" :href="p.url">
      <span class="bl-art"><img v-if="p.cover_image_url" :src="p.cover_image_url" alt="" /><em class="bl-flag">Latest</em></span>
      <span class="bl-text">
        <strong>{{ p.title }}</strong>
        <span class="bl-sum">{{ p.summary }}</span>
        <span class="bl-foot"><span>{{ p.date_short }} · {{ p.minutes }} min read<template v-if="!p.is_published"> · Draft</template></span><b>Read the post <i aria-hidden="true">→</i></b></span>
      </span>
    </a>

    <template v-if="d.posts.length">
      <h2 v-if="d.featured.length" class="bl-sub">{{ d.chosen || 'More posts' }}</h2>
      <h2 v-else-if="d.chosen" class="bl-sub">{{ d.chosen }}</h2>
      <ol class="bl-grid">
        <li v-for="p in d.posts" :key="p.id"><a class="bl-card" :href="p.url">
          <span class="bl-thumb"><img v-if="p.cover_image_url" :src="p.cover_image_url" alt="" loading="lazy" /></span>
          <span class="bl-body-card">
            <strong>{{ p.title }}</strong>
            <span class="bl-sum">{{ p.summary }}</span>
            <span class="bl-foot"><span>{{ p.date_short }} · {{ p.minutes }} min read<template v-if="!p.is_published"> · Draft</template></span><b>Read <i aria-hidden="true">→</i></b></span>
          </span>
        </a></li>
      </ol>
    </template>

    <nav v-if="d.page.has_other" class="bl-pages" aria-label="Pages of posts">
      <a v-if="d.page.has_previous" :href="pageLink(d.page.number - 1)">← Newer</a><span v-else></span>
      <span>Page {{ d.page.number }} of {{ d.page.num_pages }}</span>
      <a v-if="d.page.has_next" :href="pageLink(d.page.number + 1)">Older →</a><span v-else></span>
    </nav>
    <p v-if="!d.featured.length && !d.posts.length" class="bl-empty">Nothing here yet.</p>
  </section>
</template>
