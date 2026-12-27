<script setup lang="ts">
// /case-studies/<slug>/ - the investigation report, or the password card for a private case
// (port of case_study_detail.html + case_study_locked.html).
const route = useRoute()
const slug = String(route.params.slug)
// Opened from the Products page? Then "back" goes to Products, not to the works archive.
const fromProducts = route.query.from === 'products'
const parent = fromProducts ? { href: '/products/', name: 'Products', back: 'Back to products' } : { href: '/works/', name: 'All projects', back: '' }
const event = useRequestEvent()
const { data, error } = await useAsyncData(`case-${slug}`, () => useRequestFetch()(`/api/site/case-study/${slug}`))
if (error.value || !data.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const site = await useSite()
const { t } = site
const d = data.value as any
const caseNumber = (n: number) => String(n).padStart(3, '0')

if (d.locked) {
  // the answer to the password form (wrong password = 401, too many tries = 429)
  const lock = event?.context.lockResult as { error: string; status: number } | undefined
  if (lock && event) setResponseStatus(event, lock.status)
  useHead({
    title: `${d.title} (private)`,
    meta: [{ property: 'og:title', content: site.site.seo_title }, { name: 'robots', content: 'noindex, nofollow' }],
    link: [{ rel: 'stylesheet', href: '/css/bureau/report.css?v=1' }],
  })
} else {
  const c = d.case_study
  useHead({
    title: (c.title.length + site.site.site_name.length + 3 > 60) ? c.title : `${c.title} | ${site.site.site_name}`,
    meta: [{ property: 'og:title', content: c.title }, ...((c.tagline || c.card_description) ? [{ name: 'description', content: c.tagline || c.card_description }, { property: 'og:description', content: c.tagline || c.card_description }] : []), ...(d.preview || c.is_protected ? [{ name: 'robots', content: 'noindex, nofollow' }] : [])],
    link: [{ rel: 'stylesheet', href: '/css/bureau/report.css?v=26' }],
    script: [{ src: '/js/report.js?v=4', tagPosition: 'bodyClose' }],
  })
}
const lockError = (event?.context.lockResult as { error: string } | undefined)?.error || ''
</script>

<template>
  <section v-if="d.locked" class="rp-lock b-wrap">
    <div class="rp-lock-card b-paper">
      <span class="b-pin" aria-hidden="true"></span>
      <p class="b-mono rp-lock-tag" v-html="t('ui.restricted_file', 'Restricted file')"></p>
      <h1>{{ d.title }}</h1>
      <p v-html="t('ui.this_case_file_is_private_enter_the_password_i_shared_to_ope', 'This case file is private. Enter the password I shared to open the full report.')"></p>
      <form method="post" novalidate>
        <label for="cs-pass" class="b-mono" v-html="t('ui.password', 'Password')"></label>
        <input id="cs-pass" name="password" type="password" required autofocus autocomplete="off" />
        <button type="submit" class="rp-lock-btn" v-html="t('ui.unlock_file', 'Unlock file')"></button>
        <p v-if="lockError" class="rp-lock-error" role="alert">{{ lockError }}</p>
      </form>
      <p class="rp-lock-help" v-html="t('ui.no_password', 'No password?') + ' <a href=&quot;/contact/&quot;>' + t('ui.ask_for_access', 'Ask for access') + '</a> ' + t('ui.or', 'or') + ' <a href=&quot;/works/&quot;>' + t('ui.see_other_cases', 'see other cases') + '</a>.'"></p>
    </div>
  </section>

  <article v-else class="rp">
    <div v-if="d.preview" class="rp-preview b-mono" v-html="t('ui.preview_visitors_cant_see_this_yet', 'Preview. Visitors can’t see this yet.')"></div>

    <header class="rp-head b-wrap">
      <nav class="case-crumbs" aria-label="Breadcrumb">
        <a class="case-back" :href="parent.href">← {{ parent.name }}</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{{ d.case_study.page_title || d.case_study.title }}</span>
      </nav>
      <p class="b-eyebrow"><span>{{ d.case_study.category || d.case_study.file_type }}<template v-if="d.case_no"> &middot; Case {{ caseNumber(d.case_no) }}</template></span></p>
      <h1>{{ d.case_study.page_title || d.case_study.title }}</h1>
      <p v-if="d.case_study.tagline" class="rp-tagline b-serif">{{ d.case_study.tagline }}</p>
      <p v-if="d.case_study.is_protected" class="rp-tags">Private</p>
      <dl v-if="d.case_study.facts.length" class="rp-facts">
        <div v-for="[k, v] in d.case_study.facts" :key="k"><dt class="b-mono">{{ k }}</dt><dd>{{ v }}</dd></div>
      </dl>
      <div v-if="d.case_study.external_url" class="case-links">
        <a :href="d.case_study.external_url" target="_blank" rel="noopener">Visit live site ↗</a>
      </div>
      <p v-if="d.case_study.metric_rows.length" class="case-source">
        {{ slug === 'zora' ? 'Survey findings from 20+ travelers aged 22–35. These describe planning habits before the concept was designed.' : 'Reported project outcomes across the team’s work. The figures include changes beyond my design contribution.' }}
      </p>
      <ul v-if="d.case_study.metric_rows.length" class="rp-metrics" aria-label="Results">
        <li v-for="(m, i) in d.case_study.metric_rows" :key="i"><strong>{{ m[0] }}</strong><span>{{ m[1] }}</span><small v-if="m[2]" class="b-mono">{{ m[2] }}</small></li>
      </ul>
      <figure v-if="d.case_study.cover_src" class="rp-cover b-paper"><img class="no-shimmer" :src="d.case_study.cover_src" :alt="d.case_study.title" /></figure>
    </header>

    <div class="rp-body b-wrap">
      <nav v-if="d.stages.length > 1" class="rp-nav" aria-label="Report stages">
        <p class="rp-nav-title b-mono" v-html="t('ui.stages', 'Stages')"></p>
        <ol>
          <li v-for="g in d.stages" :key="g.id"><a :href="'#' + g.id" :data-stage="g.id"><i class="b-mono">{{ String(g.n).padStart(2, '0') }}</i><span>{{ g.name }}</span></a></li>
        </ol>
      </nav>

      <div class="rp-main">
        <section v-for="g in d.stages" :key="g.id" class="rp-stage" :id="g.id" :aria-labelledby="g.id + '-h'">
          <header class="rp-stage-head">
            <span class="rp-stage-no b-mono">Stage {{ String(g.n).padStart(2, '0') }}</span>
            <h2 :id="g.id + '-h'">{{ g.name }}</h2>
          </header>
          <div class="rp-flow">
            <template v-for="(it, i) in g.items" :key="i">
              <div v-if="it.raw" class="rp-raw" v-html="it.b.body"></div>
              <CaseBlock v-else :b="it.b" :exhibit="it.exhibit" :title="d.case_study.title" />
            </template>

            <template v-for="x in g.extras" :key="x">
              <template v-if="x === 'decisions'">
                <h3 class="rp-h3" v-html="t('ui.key_decisions', 'Key decisions')"></h3>
                <ul class="rp-decisions">
                  <li v-for="(r, i) in d.case_study.decision_rows" :key="i" class="b-paper"><h4>{{ r[0] }}</h4>
                    <p><span class="b-mono" v-html="t('ui.chose', 'Chose')"></span>{{ r[1] }}</p>
                    <p v-if="r[2]"><span class="b-mono" v-html="t('ui.rejected', 'Rejected')"></span>{{ r[2] }}</p>
                    <p v-if="r[3]"><span class="b-mono" v-html="t('ui.why', 'Why')"></span>{{ r[3] }}</p></li>
                </ul>
              </template>
              <template v-else-if="x === 'accessibility'">
                <h3 class="rp-h3" v-html="t('ui.accessibility', 'Accessibility')"></h3><div class="rp-text" v-html="d.accessibility_html"></div>
              </template>
              <template v-else-if="x === 'reflection'">
                <h3 class="rp-h3" v-html="t('ui.what_i_would_do_differently', 'What I would do differently')"></h3><div class="rp-text" v-html="d.reflection_html"></div>
              </template>
            </template>
          </div>
        </section>
      </div>
    </div>

      <aside v-if="slug === 'zenny-ai'" class="case-note b-wrap">
        <h2>What I’d test next</h2>
        <p>What happens when a receipt scan mistakes the subtotal for the total? I’d test a review step that shows both the receipt and the extracted amount, lets people correct it before saving, and offers manual entry if the scan fails. I’d compare correction rates and time to log a purchase against typing it in.</p>
      </aside>
    <footer class="rp-foot b-wrap">
      <a v-if="d.next_case" class="rp-next" :href="'/case-studies/' + d.next_case.slug + '/'">
        <span class="b-mono" v-html="t('ui.next_case', 'Next case')"></span>
        <strong class="b-serif">{{ d.next_case.title }}</strong>
        <em v-html="t('ui.open_the_file', 'Open the file') + ' &rarr;'"></em>
      </a>
      <a class="b-link" :href="parent.href" v-html="'&larr; ' + (fromProducts ? parent.back : t('ui.back_to_the_case_archives', 'Back to the case archives'))"></a>
    </footer>
  </article>
</template>
