<script setup lang="ts">
// Resume page. Every word comes from Site text > Resume in the admin (group "Resume"); nothing personal lives in the code.
const { t, site } = await useSite()
const pdf = site.resume_url || ''
const name = site.site_name
const linkedin = (site.social_links || []).find((l: any) => /linkedin/i.test(l.url || l.name))?.url || ''

let doc: any = {}
try { doc = JSON.parse(t('resume.data', '{}')) } catch { doc = {} }
const tagline = doc.tagline || site.job_title || ''
const location = doc.location || ''
const phone = doc.phone || ''
const summary = doc.summary || ''
const jobs: any[] = doc.jobs || []
const initiativesIntro = doc.initiativesIntro || ''
const initiatives: any[] = doc.initiatives || []
const skills: any[] = doc.skills || []
const tools: any[] = doc.tools || []
const education: any[] = doc.education || []
const certs: any[] = doc.certs || []
const firstPage = 3

useHead({
  title: 'Resume | ' + name,
  meta: [
    { name: 'description', content: t('seo.desc.resume', '') },
    { property: 'og:title', content: 'Resume | ' + name },
  ],
  link: [{ rel: 'stylesheet', href: '/css/bureau/archive.css?v=7' }, { rel: 'stylesheet', href: '/css/bureau/board.css?v=6' }],
})
</script>

<template>
  <div class="rsm">
    <SitePageHero :status="t('resume.hero_status', 'Resume')" :title="t('resume.hero_title', 'Resume')" :lead="t('resume.hero_lead', '')">
      <a v-if="pdf" class="rsm-btn" :href="pdf" download>{{ t('resume.download', 'Download PDF') }}</a>
    </SitePageHero>

    <div class="rsm-sheets">
      <article class="rsm-page" aria-label="Resume, page 1">
        <header class="rsm-head">
          <h2 class="rsm-name">{{ name }}</h2>
          <p class="rsm-role">{{ tagline }}</p>
          <p class="rsm-contact">
            <span v-if="location">{{ location }}</span>
            <a v-if="phone" :href="'tel:' + phone.replace(/[^+\d]/g, '')">{{ phone }}</a>
            <a :href="'mailto:' + site.contact_email">{{ site.contact_email }}</a>
            <a v-if="linkedin" :href="linkedin" target="_blank" rel="noopener">LinkedIn</a>
            <a href="/">Portfolio</a>
          </p>
        </header>

        <section v-if="summary" aria-labelledby="rsm-sum">
          <h3 id="rsm-sum">Professional Summary</h3>
          <p>{{ summary }}</p>
        </section>

        <section aria-labelledby="rsm-exp">
          <h3 id="rsm-exp">Professional Experience</h3>
          <div v-for="j in jobs.slice(0, firstPage)" :key="j.title + j.when" class="rsm-job">
            <div class="rsm-row"><h4>{{ j.title }}<template v-if="j.org"> <i>|</i> {{ j.org }}</template><template v-if="j.place"> <i>|</i> {{ j.place }}</template></h4><span>{{ j.when }}</span></div>
            <ul><li v-for="p in j.points" :key="p">{{ p }}</li></ul>
            <template v-if="j.projects.length">
              <h5>Key Projects</h5>
              <ul><li v-for="p in j.projects" :key="p.name"><b>{{ p.name }}:</b> {{ p.text }}</li></ul>
            </template>
            <p v-if="j.extra" class="rsm-extra"><b>Additional Projects:</b> {{ j.extra }}</p>
          </div>
        </section>
      </article>

      <article class="rsm-page" aria-label="Resume, page 2">
        <section v-if="jobs.length > firstPage" aria-labelledby="rsm-exp2">
          <h3 id="rsm-exp2" class="rsm-vh">More experience</h3>
          <div v-for="j in jobs.slice(firstPage)" :key="j.title + j.when" class="rsm-job">
            <div class="rsm-row"><h4>{{ j.title }}<template v-if="j.org"> <i>|</i> {{ j.org }}</template><template v-if="j.place"> <i>|</i> {{ j.place }}</template></h4><span>{{ j.when }}</span></div>
            <ul><li v-for="p in j.points" :key="p">{{ p }}</li></ul>
          </div>
        </section>

        <section v-if="initiatives.length" aria-labelledby="rsm-init">
          <h3 id="rsm-init">Product Initiatives</h3>
          <p v-if="initiativesIntro">{{ initiativesIntro }}</p>
          <ul><li v-for="p in initiatives" :key="p.name"><b>{{ p.name }}:</b> {{ p.text }}</li></ul>
        </section>

        <section v-if="skills.length" aria-labelledby="rsm-skill">
          <h3 id="rsm-skill">Core Skills</h3>
          <p v-for="s in skills" :key="s.label" class="rsm-line"><b>{{ s.label }}:</b> {{ s.text }}</p>
        </section>

        <section v-if="tools.length" aria-labelledby="rsm-tools">
          <h3 id="rsm-tools">Tools &amp; Technologies</h3>
          <p v-for="s in tools" :key="s.label" class="rsm-line"><b>{{ s.label }}:</b> {{ s.text }}</p>
        </section>

        <section v-if="education.length" aria-labelledby="rsm-edu">
          <h3 id="rsm-edu">Education</h3>
          <div v-for="e in education" :key="e.title" class="rsm-job">
            <div class="rsm-row"><h4>{{ e.title }}</h4><span>{{ e.when }}</span></div>
            <p>{{ e.school }}</p>
          </div>
        </section>

        <section v-if="certs.length" aria-labelledby="rsm-cert">
          <h3 id="rsm-cert">Licenses &amp; Certifications</h3>
          <ul class="rsm-certs"><li v-for="c in certs" :key="c.title"><b>{{ c.title }}</b> <span>{{ c.issuer }}<template v-if="c.date"> · {{ c.date }}</template></span></li></ul>
        </section>
      </article>
    </div>
  </div>
</template>

<style>
.rsm-sheets{display:grid;gap:1.5rem;justify-items:center;padding:1rem 0 3rem}
.rsm .ph .rsm-btn{margin-left:auto}
.rsm-btn{display:inline-flex;align-items:center;min-height:44px;padding:0 1.2rem;border:1px solid var(--paper);border-radius:3px;background:var(--paper);color:var(--ink);text-decoration:none;font:600 .92rem var(--f-body)}
.rsm-btn:hover,.rsm-btn:focus-visible{background:var(--yellow);border-color:var(--yellow);color:var(--ink)}
/* the paper sheets */
.rsm-page{box-sizing:border-box;width:min(9.2in,100% - 2*var(--gutter));background:#fff;color:#1b1f27;padding:clamp(1.6rem,5vw,.85in) clamp(1.4rem,5vw,.7in);font:400 .98rem/1.55 var(--f-body);box-shadow:0 26px 50px -26px #000}
.rsm-page :is(h2,h3,h4,h5,p,ul){margin:0;font-family:var(--f-body);letter-spacing:0;color:#10141c}
.rsm-page b{font-weight:650;color:#10141c}
.rsm-page i{font-style:normal;color:#9aa1ad;margin-inline:.15em}
.rsm-head{padding-bottom:1.3rem;border-bottom:3px solid #10141c}
#main .rsm-page .rsm-name{font-size:clamp(2rem,4.5vw,2.7rem);font-weight:800;line-height:1.1;letter-spacing:-.02em}
.rsm-role{margin-top:.35rem!important;font-weight:600;font-size:1.05rem;color:#3b4252!important}
.rsm-contact{margin-top:.75rem!important;display:flex;flex-wrap:wrap;gap:.3rem 1.4rem;font-size:.92rem;color:#3b4252!important}
.rsm-contact a{color:#1d4ed8;text-decoration:none}.rsm-contact a:hover{text-decoration:underline}
.rsm-page section{margin-top:1.7rem}
#main .rsm-page h3{margin-bottom:.7rem;padding-bottom:.35rem;border-bottom:1px solid #e4c9cb;font-size:.8rem;font-weight:800;line-height:1.3;letter-spacing:.16em;text-transform:uppercase;color:#b8222b}
.rsm-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:-1px;padding:0;border:0}
.rsm-job{margin-bottom:1.5rem}
.rsm-row{display:flex;justify-content:space-between;gap:.2rem 1rem;flex-wrap:wrap;align-items:baseline}
#main .rsm-page h4{font-size:1.05rem;font-weight:700;line-height:1.3}
.rsm-row span{font-size:.88rem;font-weight:600;color:#5b6475;white-space:nowrap}
#main .rsm-page h5{margin:.9rem 0 .3rem;font-size:.76rem;font-weight:800;line-height:1.3;letter-spacing:.1em;text-transform:uppercase;color:#5b6475}
.rsm-page ul{padding-left:1.05rem;display:grid;gap:.4rem;margin-top:.45rem}
.rsm-page li::marker{color:#b8222b}
.rsm-extra{margin-top:.5rem!important}
.rsm-line{margin-bottom:.55rem!important}
.rsm-certs{list-style:none;padding:0!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem 2rem!important}
.rsm-certs span{display:block;color:#5b6475;font-size:.88rem}
@media (max-width:640px){.rsm-certs{grid-template-columns:1fr}}
@media print{
 @page{size:letter;margin:0}
 .b-nav,header.b-nav,.b-foot,.b-path,.b-consent,.rsm .ph,#loader{display:none!important}
 html,body,.rsm{background:#fff!important}
 .rsm-sheets{padding:0;gap:0}
 .rsm-page{box-shadow:none;width:8.5in;min-height:11in;page-break-after:always;padding:.55in .65in;font-size:.9rem}
}
/* Inter on the sheets only: the site's heading rule (Syne) must not reach inside them */
#main .rsm-page,#main .rsm-page *{font-family:var(--f-body)!important}
/* page header on this page also in Inter, as asked */
#main .rsm .ph :is(h1,.ph-status,.ph-lead,a){font-family:var(--f-body)!important}
#main .rsm .ph h1{font-weight:700;letter-spacing:-.02em}
</style>
