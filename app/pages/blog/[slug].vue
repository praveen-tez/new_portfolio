<script setup lang="ts">
// /blog/<slug>/ - one post (port of blog_post.html)
const route = useRoute()
const slug = String(route.params.slug)
const { data, error } = await useAsyncData(`blog-${slug}`, () => useRequestFetch()(`/api/site/blog/${slug}`, { query: route.query.preview ? { preview: 1 } : {} }))
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const d = data.value as any
const post = d.post
const site = await useSite()
useHead({
  title: (post.title.length + site.site.site_name.length + 3 > 60) ? post.title : `${post.title} | ${site.site.site_name}`,
  link: [
    { rel: 'stylesheet', href: '/css/bureau/blog.css?v=14' },
    ...(post.medium_url ? [{ rel: 'canonical', href: post.medium_url, key: 'post-canonical' }] : []),
  ],
  // the old page had a second description tag from the post summary; keep it as it was
  meta: [{ name: 'description', content: post.summary, key: 'post-description' }],
})
const enc = (s: string) => encodeURIComponent(s).replace(/%2F/g, '/').replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
// "In this post" menu: clicking glides to the section, and while you read the current section is highlighted
const spy = "(function(){var links=[].slice.call(document.querySelectorAll('.bl-toc a'));if(!links.length)return;var heads=links.map(function(a){return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))});function mark(){var y=window.innerHeight*0.28,cur=0;for(var i=0;i<heads.length;i++){if(heads[i]&&heads[i].getBoundingClientRect().top<=y)cur=i}var atEnd=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4;if(atEnd)cur=heads.length-1;links.forEach(function(a,i){a.classList.toggle('is-on',i===cur);if(i===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}links.forEach(function(a,i){a.addEventListener('click',function(e){var h=heads[i];if(!h)return;e.preventDefault();h.scrollIntoView({behavior:'smooth',block:'start'});history.replaceState(null,'',a.getAttribute('href'))})});addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark()})();"
// "Back to top" arrow: appears after you scroll down a little
const topBtn = "(function(){var b=document.querySelector('.bl-top-btn');if(!b)return;function f(){b.classList.toggle('is-on',window.scrollY>500)}addEventListener('scroll',f,{passive:true});f();b.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})})})();"
const progress = "(function(){var bar=document.querySelector('.bl-progress i');if(!bar)return;function f(){var h=document.documentElement,max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?h.scrollTop/max*100:0)+'%'}addEventListener('scroll',f,{passive:true});f()})();"
</script>

<template>
  <div class="bl-progress" aria-hidden="true"><i></i></div>
  <article class="bl b-wrap bl-post">
    <nav class="bl-crumbs" aria-label="Breadcrumb"><a href="/blog/">← Field notes</a></nav>
    <header class="bl-top">
      <p class="bl-tags"><a v-for="tg in post.tag_list" :key="tg" :href="'/blog/?tag=' + enc(tg)">{{ tg }}</a></p>
      <h1>{{ post.title }}</h1>
      <p v-if="post.summary" class="bl-lead">{{ post.summary }}</p>
      <p class="bl-meta">{{ post.date_long }} · {{ post.minutes }} min read<template v-if="!post.is_published"> · Draft, only you can see this</template></p>
    </header>
    <img v-if="post.cover_image_url" class="bl-cover" :src="post.cover_image_url" alt="" />

    <div class="bl-layout">
      <aside v-if="d.toc.length > 3" class="bl-toc" aria-label="In this post"><b>In this post</b>
        <a v-for="[id, h] in d.toc" :key="id + h" :href="'#' + id" :title="h">{{ h }}</a>
      </aside>
      <div class="bl-body" v-html="post.body_html"></div>
    </div>

    <section v-if="d.older || d.newer" class="bl-keep" aria-label="Keep reading">
      <header><h2>Keep reading</h2><a href="/blog/">All posts <i aria-hidden="true">→</i></a></header>
      <div class="bl-keep-grid">
        <a v-if="d.older" class="bl-more" :href="d.older.url">
          <span class="bl-more-img"><img v-if="d.older.cover_image_url" :src="d.older.cover_image_url" alt="" loading="lazy" /></span>
          <small>Previous post · {{ d.older.minutes }} min read</small><b>{{ d.older.title }}</b><span>{{ d.older.summary }}</span></a>
        <a v-if="d.newer" class="bl-more" :href="d.newer.url">
          <span class="bl-more-img"><img v-if="d.newer.cover_image_url" :src="d.newer.cover_image_url" alt="" loading="lazy" /></span>
          <small>Next post · {{ d.newer.minutes }} min read</small><b>{{ d.newer.title }}</b><span>{{ d.newer.summary }}</span></a>
      </div>
    </section>
    <p v-else class="bl-all"><a href="/blog/">← All posts</a></p>
  </article>
  <component :is="'script'" :innerHTML="progress" />
  <button type="button" class="bl-top-btn" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
  <component :is="'script'" :innerHTML="spy" />
  <component :is="'script'" :innerHTML="topBtn" />
</template>
