<script setup lang="ts">
// The About page, "Agent profile" dossier (port of pages/common/whyme.html).
const props = defineProps<{ d: any }>()
const d = props.d
const { t, site } = await useSite()
const name = (site.hero_title || '').replaceAll('Hi, I’m ', '').replaceAll("Hi, I'm ", '')
const resume = site.resume_url || '/assets/Teja_Alamanda_Product_Designer_Resume.pdf'
const about = d.about
const hasPhotos = (section: { live_activities: { image_list: unknown[] }[] }) =>
  section.live_activities.some(activity => activity.image_list.length > 0)
</script>

<template>
  <div class="ab">

    <!-- ===== Agent profile ===== -->
    <header class="ag">
      <div class="ag-slab" aria-hidden="true"></div>
      <p class="ag-ghost" aria-hidden="true" v-html="t('about.codename', 'TEZ')"></p>
      <div class="ag-grid b-wrap">
        <div class="ag-id">
          <h1><strong>{{ name }}</strong><span>Agent TEZ</span></h1>
          <dl>
            <div><dt v-html="t('about.role_label', 'Role')"></dt><dd>{{ site.hero_subtitle }}</dd></div>
            <div><dt v-html="t('about.base_label', 'Base')"></dt><dd v-html="t('profile.city', 'Hyderabad')"></dd></div>
            <div v-if="site.availability_text"><dt v-html="t('about.status_label', 'Status')"></dt><dd>{{ site.availability_text }}</dd></div>
          </dl>
          <div class="ag-actions">
            <a class="b-btn b-btn--primary" href="/contact/" v-html="t('about.card_contact', 'Bring me a case')"></a>
            <a class="b-btn" :href="resume" target="_blank" rel="noopener" v-html="t('about.card_resume', 'Read my résumé (PDF)')"></a>
          </div>
        </div>
        <div class="ag-figure"><img :src="about.photo_src" :alt="name + ', sitting cross-legged in thought'" width="600" height="900" fetchpriority="high" /></div>
      </div>
    </header>

    <div class="b-wrap dossier-body">
      <section class="profile-intro" aria-labelledby="br-h">
        <div>
          <h2 id="br-h" v-html="t('about.title', 'Behind the badge')"></h2>
          <div class="profile-copy" v-html="d.about_body_rich"></div>
        </div>
        <aside v-if="about.quote" class="creed-card" aria-labelledby="cr-h">
          <h3 id="cr-h"><SiteRaw :html="t('about.rule_heading', 'Agent’s creed')" /></h3>
          <div class="creed-copy" v-html="d.about_quote_rich"></div>
        </aside>
      </section>

      <section v-if="d.about_experience.length || d.about_education.length || d.about_certifications.length" id="experience" aria-labelledby="d-exp">
        <header class="record-heading">
          <h2 id="d-exp" v-html="t('ui.experience', 'Experience')"></h2>
          <a :href="resume" target="_blank" rel="noopener">Résumé (PDF) ↗</a>
        </header>
        <ol class="career-log">
          <li v-for="e in d.about_experience" :key="e.id">
            <span class="record-date">{{ e.period }}</span>
            <div>
              <h3>{{ e.title }}</h3>
              <p v-if="e.organisation">{{ e.organisation }}</p>
            </div>
            <div v-if="e.description" class="record-copy" v-html="e.description_rich"></div>
          </li>
        </ol>
        <template v-for="group in [
          { label: t('ui.education', 'Education'), entries: d.about_education },
          { label: t('ui.certifications', 'Certifications'), entries: d.about_certifications }
        ]" :key="group.label">
          <div v-if="group.entries.length" class="qualifications">
            <h3>{{ group.label }}</h3>
            <div v-for="e in group.entries" :key="e.id">
              <strong>{{ e.title }}</strong>
              <p v-if="e.organisation">{{ e.organisation }}</p>
              <span v-if="e.period" class="record-date">{{ e.period }}</span>
              <div v-if="e.description" class="record-copy" v-html="e.description_rich"></div>
            </div>
          </div>
        </template>
      </section>

      <section class="fieldwork" aria-label="Design process and case studies">
        <template v-for="sec in d.about_sections" :key="sec.id">
          <div v-if="!hasPhotos(sec)">
            <h2>{{ sec.heading }}</h2>
            <p v-if="sec.subtitle" class="chapter-intro">{{ sec.subtitle }}</p>
            <ol class="investigation-steps">
              <li v-for="(act, i) in sec.live_activities" :key="act.id">
                <span aria-hidden="true">{{ pad(Number(i) + 1, 2) }}</span>
                <div>
                  <h3 v-if="act.title">{{ act.title }}</h3>
                  <div v-if="act.body" class="record-copy" v-html="act.body_rich"></div>
                </div>
              </li>
            </ol>
          </div>
        </template>
        <nav v-if="d.about_cases.length" class="case-log" aria-labelledby="d-log">
          <h2 id="d-log" v-html="t('ui.case_log', 'Case log')"></h2>
          <a v-for="(c, i) in d.about_cases" :key="c.id" :href="c.card_link">
            <span class="b-mono">{{ pad(Number(i) + 1, 3) }}</span>
            <span>{{ c.works_title || c.title }}<small>{{ c.category }}</small></span>
            <span aria-hidden="true">↗</span>
          </a>
          <a href="/works/">All projects →</a>
        </nav>
      </section>

      <template v-for="sec in d.about_sections" :key="sec.id">
        <section v-if="hasPhotos(sec)" class="off-duty">
          <h2>{{ sec.heading }}</h2>
          <p v-if="sec.subtitle" class="chapter-intro">{{ sec.subtitle }}</p>
          <article v-for="act in sec.live_activities" :key="act.id">
            <div v-if="act.title || act.body">
              <h3 v-if="act.title">{{ act.title }}</h3>
              <div v-if="act.body" class="record-copy" v-html="act.body_rich"></div>
            </div>
            <div v-if="act.image_list.length" class="contact-sheet">
              <figure v-for="(im, i) in act.image_list" :key="i">
                <img :src="im[0]" :alt="im[1] || act.title || sec.heading" loading="lazy" />
              </figure>
            </div>
          </article>
        </section>
      </template>

      <section class="profile-contact" aria-labelledby="fin-h">
        <div>
          <h2 id="fin-h" v-html="t('about.end_heading', 'Have a product challenge in mind?')"></h2>
          <p v-html="t('about.end_text', 'Tell me about the problem.')"></p>
        </div>
        <a class="b-btn b-btn--primary" href="/contact/" v-html="t('about.card_contact', 'Get in touch')"></a>
      </section>
    </div>
  </div>
</template>
