<script setup lang="ts">
// /contact/ - the Communication Desk (port of contact.html). The form posts to the server (server/middleware/93-contact.ts).
const route = useRoute()
const event = useRequestEvent()
const { error: pageError } = await useAsyncData('contact-page', () => useRequestFetch()('/api/site/contact', { query: route.query }))
if (pageError.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const site = await useSite()
const { t } = site
const s = site.site
const formError = (event?.context.contactError as string | undefined) || ''
if (formError && event) setResponseStatus(event, 400)
const mail = s.contact_email || ''
useHead({
  title: 'Contact | ' + site.site.site_name,
  link: [{ rel: 'stylesheet', href: '/css/bureau/board.css?v=6' }, { rel: 'stylesheet', href: '/css/bureau/desk.css?v=6' }],
})
</script>

<template>
  <div class="b-wrap desk">
    <header class="desk-side">
      <h1 v-html="t('contact.heading', 'Let’s build something worth using')"></h1>
      <p class="desk-intro" v-html="t('contact.intro', 'Hiring, or have a product that needs a sharper experience? Tell me where you are. I read every message.')"></p>

      <a class="desk-mail" :href="'mailto:' + mail">{{ mail }}</a>
      <dl class="desk-lines">
        <div><dt v-html="t('ui.based_in', 'Based in')"></dt><dd v-html="t('profile.location', 'Hyderabad, India')"></dd></div>
        <div><dt>Time zone</dt><dd>India Standard Time · UTC+5:30</dd></div>
      </dl>
      <ul class="desk-social"><li v-if="s.resume_url"><a href="/resume/">Resume</a></li><li v-for="sl in site.social_links" :key="sl.id"><a :href="sl.url" target="_blank" rel="noopener">{{ sl.name }}</a></li></ul>
    </header>

    <section class="desk-form" aria-labelledby="deskTitle">

      <h2 id="deskTitle" v-html="t('ui.open_a_new_file', 'Open a new file')"></h2>
      <p class="desk-sub" v-html="t('contact.form_intro', 'A few lines about the product and the problem is plenty.')"></p>
      <form method="POST" action="/contact/" id="contactForm" novalidate>
        <p v-if="formError" role="alert" class="desk-alert">{{ formError }}</p>
        <input type="hidden" name="form-name" value="contact" />
        <input type="hidden" name="bot-field" />
        <div class="desk-row">
          <div class="b-field"><label for="name" v-html="t('ui.name', 'Name')"></label><input type="text" name="name" id="name" aria-describedby="nameError" autocomplete="name" :placeholder="t('ui.your_name', 'Your name')" required /><span class="error-message" id="nameError"></span></div>
          <div class="b-field"><label for="email" v-html="t('ui.email', 'Email')"></label><input type="email" name="email" id="email" aria-describedby="emailError" autocomplete="email" :placeholder="t('ui.youexamplecom', 'you@example.com')" required /><span class="error-message" id="emailError"></span></div>
        </div>
        <div class="b-field"><label for="phone" v-html="t('ui.phone_optional', 'Phone (optional)')"></label><input type="tel" name="phone" id="phone" aria-describedby="phoneError" autocomplete="tel-national" :placeholder="t('ui.9876543210', '9876543210')" pattern="^[0-9]{7,15}$" /><span class="error-message" id="phoneError"></span></div>
        <div class="b-field"><label for="message" v-html="t('ui.message', 'Message')"></label><textarea name="message" id="message" aria-describedby="messageError" :placeholder="t('ui.what_are_you_building_and_where_can_design_help_most', 'What are you building, and where can design help most?')" required></textarea><span class="error-message" id="messageError"></span></div>
        <button type="submit" id="submitContactBtn" class="b-btn b-btn--primary" v-html="t('ui.send_message', 'Send message')"></button>
        <p class="legal-note" v-html="t('ui.your_details_are_used_only_to_reply_to_you_see_the', 'Your details are used only to reply to you. See the') + ' <a href=&quot;/privacy-policy/&quot;>' + t('ui.privacy_policy', 'Privacy Policy') + '</a>.'"></p>
      </form>
    </section>
  </div>
</template>
