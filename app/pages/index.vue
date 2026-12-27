<script setup lang="ts">
const { t, hs, site: s } = await useSite()
const { data } = await useAsyncData('home', () => $fetch('/api/site/home'))
const h = data.value!
const name = s.hero_title.replace(/^Hi, I[’']m /, '')
const recent = h.wall.filter(c => c.has_page).slice(0, 4)
const evidence = h.case_studies.filter(c => c.metric_rows.length && !recent.some(r => r.id === c.id)).slice(0, 2)
// Interleave the original four columns into two tracks that also fit phones.
const clientTracks = [0, 1].map(i => [...h.logo_cols[i], ...h.logo_cols[i + 2]].sort((a, b) => a.order - b.order))
useHead({
  script: [
    { src: '/js/quotes.js?v=1', defer: true },
    { src: '/js/skills.js?v=2', defer: true },
  ],
  link: [
    { rel: 'stylesheet', href: '/css/bureau/hero.css?v=31' },
    { rel: 'stylesheet', href: '/css/bureau/skills.css?v=2' },
  ],
})
</script>

<template>
  <div class="b-wrap portfolio">
    <header v-if="hs.hero.enabled" class="hf">
      <div>
        <p v-if="s.availability_text" class="hf-status"><i aria-hidden="true"></i>{{ s.availability_text }}</p>
        <h1 class="hf-name">{{ name }}</h1>
        <p class="hf-role">{{ s.hero_subtitle }}</p>
        <p class="hf-lead"><SiteRaw :html="t('hero.lead', s.hero_description)" /></p>
        <p class="home-location"><SiteRaw :html="t('profile.location')" /> · UTC+5:30</p>
        <div class="hf-cta">
          <a :href="hs.work.enabled && recent.length ? '#cases' : '/works/'" class="hf-btn hf-btn--primary">View work</a>
          <a href="/contact/" class="hf-btn">Contact me</a>
          <a v-if="s.resume_url" href="/resume/" class="hf-btn hero-resume">Resume</a>
        </div>
      </div>
      <div class="home-print" aria-hidden="true">
        <div class="hf-print"><SiteFingerprint /><em></em></div>
        <span class="b-mono">Agent TEZ &nbsp; / &nbsp; Identity confirmed</span>
      </div>
    </header>

    <section v-if="hs.work.enabled && recent.length" id="cases" class="home-section">
      <header class="home-head">
        <h2>Selected work</h2>
        <a href="/works/">All projects →</a>
      </header>
      <ol class="home-files">
        <li v-for="c in recent" :key="c.id">
          <a :href="c.card_link">
            <div class="file-heading">
              <img v-if="c.shot" :src="c.shot" alt="" class="no-shimmer" :class="{ 'file-seal': c.shot.includes('/projects/files/') }" width="80" height="80" />
              <div>
                <span class="b-mono">Case {{ pad(c.no, 3) }} · {{ c.category }}</span>
                <h3>{{ c.works_title || c.title }}</h3>
              </div>
            </div>
            <p>{{ c.tagline || c.card_description }}</p>
            <span class="file-open">Read case study <span aria-hidden="true">↗</span></span>
          </a>
        </li>
      </ol>
    </section>

    <section v-if="hs.work.enabled && evidence.length" id="priority" class="home-section outcomes" aria-labelledby="outcomes-heading">
      <h2 id="outcomes-heading">Project outcomes</h2>
      <div class="outcome-list">
        <a v-for="c in evidence" :key="c.id" :href="c.card_link">
          <h3>{{ c.works_title || c.title }} <span aria-hidden="true">↗</span></h3>
          <p v-if="c.slug === 'itnt-hub' && c.metric_rows[0][1] === 'registrations'">
            Registrations grew <strong>{{ c.metric_rows[0][0].replace(/^\+/, '') }}</strong> in four months.
          </p>
          <p v-else><strong>{{ c.metric_rows[0][0] }}</strong> {{ c.metric_rows[0][1] }}</p>
          <span v-if="c.slug === 'itnt-hub'">I replaced one sign-up form with separate paths for five user groups.</span>
          <span v-else-if="c.slug === 'agrihitha-mobile'">I designed three apps for farmers, pilots and field agents.</span>
        </a>
      </div>
    </section>

    <a v-if="h.wall.length" id="xboard" class="home-board" href="/investigation/?view=board">
      <svg width="74" height="44" viewBox="0 0 74 44" aria-hidden="true">
        <path d="M6 31L26 8L45 34L68 12L6 31" fill="none" stroke="var(--thread)" stroke-width="2"/>
        <g fill="currentColor"><circle cx="6" cy="31" r="4"/><circle cx="26" cy="8" r="4"/><circle cx="45" cy="34" r="4"/><circle cx="68" cy="12" r="4"/></g>
      </svg>
      <span>Explore the investigation board</span><span aria-hidden="true">→</span>
    </a>

    <section v-if="hs.ticker.enabled && h.ticker_lines.length" class="skill-tapes" aria-label="Skills">
      <div v-for="line in h.ticker_lines" :key="line.id" :class="['skill-strip', line.style]">
        <div class="skill-track">
          <span v-for="n in 4" :key="n" :aria-hidden="n > 1 ? 'true' : undefined">{{ line.text }}</span>
        </div>
      </div>
    </section>

    <section v-if="hs.stats.enabled || s.hero_company_name" class="home-section experience">
      <header class="home-head">
        <h2>Experience</h2>
        <a href="/about/#experience">Full work history →</a>
      </header>
      <div class="career-summary">
        <div v-if="s.hero_company_name">
          <p class="career-label">Current role</p>
          <h3>{{ s.hero_company_role }}</h3>
          <p>{{ s.hero_company_name }}</p>
        </div>
        <dl v-if="hs.stats.enabled && h.stats.length">
          <div v-for="st in h.stats.slice(0, 3)" :key="st.id"><dt>{{ st.value }}</dt><dd>{{ st.label }}</dd></div>
        </dl>
      </div>
    </section>
    <section v-if="hs.values.enabled && h.value_cards.length" class="home-section values-deck" aria-labelledby="values-heading">
      <header class="home-head">
        <h2 id="values-heading">{{ hs.values.heading || 'My core values' }}</h2>
        <p>Choose a card to flip it.</p>
      </header>
      <div class="value-cards">
        <button v-for="card in h.value_cards" :key="card.id" type="button" class="value-card"
          :aria-label="card.title + ' — ' + card.tagline" aria-pressed="false">
          <span class="value-faces">
            <img class="no-shimmer" :src="card.front_src" alt="" loading="lazy" draggable="false" />
            <img class="no-shimmer" :src="card.back_src" alt="" loading="lazy" draggable="false" />
          </span>
          <span class="value-label">{{ card.title }}</span>
        </button>
      </div>
    </section>

    <section v-if="hs.clients.enabled && clientTracks[0].length" class="home-section oc" aria-labelledby="oc-h">
      <div class="oc-text">
        <h2 id="oc-h">{{ hs.clients.heading || 'Organizations I’ve worked with' }}</h2>
        <p v-if="hs.clients.description">{{ hs.clients.description }}</p>
      </div>
      <div class="oc-cols">
        <div v-for="(track, i) in clientTracks" :key="i" class="oc-col">
          <div class="oc-track">
            <ul v-for="copy in 2" :key="copy" :aria-hidden="copy === 2 ? 'true' : undefined">
              <li v-for="client in track" :key="client.id">
                <img v-if="client.src" class="no-shimmer" :src="client.src" :alt="copy === 1 ? client.name : ''" draggable="false" />
                <span v-else>{{ client.name }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section v-if="hs.testimonials.enabled && h.testimonials.length" class="home-section">
      <header class="home-head">
        <h2>From collaborators</h2>
        <div class="quote-controls" hidden>
          <button type="button" aria-label="Previous testimonial">←</button>
          <span role="status"></span>
          <button type="button" aria-label="Next testimonial">→</button>
        </div>
      </header>
      <div class="home-quotes" role="region" aria-label="Testimonials" tabindex="0">
        <figure v-for="tm in h.testimonials" :key="tm.id">
          <figcaption>
            <img v-if="tm.photo_src" class="no-shimmer" :src="tm.photo_src" width="60" height="60" alt="" draggable="false" loading="lazy" />
            <span><strong>{{ tm.name }}</strong>{{ tm.role }}</span>
          </figcaption>
          <blockquote>“{{ tm.quote }}”</blockquote>
        </figure>
      </div>
    </section>
    <section v-if="hs.cta.enabled" class="home-section home-head">
      <h2>Let’s work together</h2>
      <a :href="'mailto:' + s.contact_email">{{ s.contact_email }} ↗</a>
      <a v-if="s.linkedin_url" :href="s.linkedin_url">LinkedIn ↗</a>
      <a href="/contact/">Contact form →</a>
    </section>
  </div>
</template>
