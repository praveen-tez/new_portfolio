<script setup lang="ts">
// The page frame shared by every public page (port of base.html).
// A page can tweak it with definePageMeta({ bodyClass, hideHeader, hideFooter, hideMobileNav }).
const route = useRoute()
const site = await useSite()
const { t } = site
const s = site.site

const bodyClass = computed(() => (route.meta.bodyClass as string) || 'body')
const hideHeader = computed(() => !!route.meta.hideHeader)
const hideFooter = computed(() => !!route.meta.hideFooter)
const hideMobileNav = computed(() => !!route.meta.hideMobileNav)

// The iris-scan intro: on the homepage only. The script plays it once per browser tab (add ?intro to replay it).
const showIntro = route.path === '/'
const canonical = computed(() => site.site_url + route.path)

// Each page gets its own description (search results show it); case studies and posts add theirs from their own data.
const DESCRIPTION_KEYS: Record<string, string> = {
  '/about/': 'seo.desc.about', '/works/': 'seo.desc.works', '/products/': 'seo.desc.products', '/contact/': 'seo.desc.contact',
  '/blog/': 'seo.desc.blog', '/privacy-policy/': 'seo.desc.privacy', '/terms/': 'seo.desc.terms', '/resume/': 'seo.desc.resume',
}
const pageDescription = computed(() => (DESCRIPTION_KEYS[route.path] && t(DESCRIPTION_KEYS[route.path], '')) || s.seo_description)

useHead({
  bodyAttrs: { class: bodyClass },
  title: s.seo_title,
  meta: [
    { name: 'description', content: pageDescription },
    { name: 'keywords', content: s.seo_keywords },
    { name: 'author', content: s.site_name },
    { property: 'og:title', content: s.seo_title },
    { property: 'og:description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: site.share_image },
    { name: 'twitter:image', content: site.share_image },
    { name: 'theme-color', content: '#060912' },
    { property: 'og:url', content: canonical },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [
    { rel: 'icon', href: s.favicon_url },
    { rel: 'apple-touch-icon', href: s.favicon_url },
    { rel: 'canonical', href: canonical },
    ...['inter', 'syne'].map(name => ({ rel: 'preload', href: '/fonts/' + name + '.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' as const })),
    { rel: 'preconnect', href: 'https://cdn.jsdelivr.net' },
    { rel: 'stylesheet', href: 'https://cdn.boxicons.com/fonts/basic/boxicons.min.css' },
    { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css' },
    { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/intl-tel-input@17/build/css/intlTelInput.min.css' },
    { rel: 'stylesheet', href: '/css/styles.css?v=11' },
    { rel: 'stylesheet', href: '/css/bureau/core.css?v=25' },
    ...(s.fonts_url ? [{ rel: 'stylesheet', href: s.fonts_url }] : []),
    { rel: 'stylesheet', href: '/css/bureau/loader.css?v=5', tagPriority: 'low' as const },
    { rel: 'stylesheet', href: '/css/bureau/reading.css?v=3', tagPriority: 'low' as const },
    { rel: 'stylesheet', href: '/css/bureau/viewer.css?v=3', tagPriority: 'low' as const },
  ],
  style: s.look_css ? [{ innerHTML: s.look_css }] : [],
  script: [
    { type: 'application/ld+json', innerHTML: s.jsonld },
    // Google Analytics: loads only after the visitor accepts (js/consent.js)
    ...(s.google_analytics_id ? [{ src: '/js/consent.js?v=3', 'data-ga': s.google_analytics_id, defer: true }] : []),
    ...(route.path === '/contact/' ? [{ src: 'https://cdn.jsdelivr.net/npm/intl-tel-input@17/build/js/intlTelInput.min.js', tagPosition: 'bodyClose' as const }] : []),
    { src: '/js/script.js?v=4', tagPosition: 'bodyClose' },
    { src: '/js/ux-enhancements.js?v=3', tagPosition: 'bodyClose' },
    { src: '/js/viewer.js?v=3', tagPosition: 'bodyClose' },    { src: '/js/copy-email.js?v=1', tagPosition: 'bodyClose' },
  ],
})

// Mobile menu toggle (sits right after the header, as in the old base.html)
const menuScript = "<script>\nconst menuButton = document.getElementById('menu-button'); const navMenu = document.getElementById('nav-menu'); if (menuButton && navMenu) { menuButton.addEventListener('click', () => { const open = navMenu.classList.toggle('is-open'); menuButton.setAttribute('aria-expanded', open); }); }\n<\/script>"
const ldLooking = t('loader.looking', 'Align your eye')
const ldScanning = t('loader.scanning', 'Verifying identity')
const ldFound = t('loader.found', 'Access granted')
</script>

<template>
  <div class="site-frame" style="display: contents">
    <template v-if="showIntro">
    <div id="loader" class="ld" role="status" aria-label="Loading portfolio" :data-looking="ldLooking" :data-scanning="ldScanning" :data-found="ldFound" hidden>
      <canvas aria-hidden="true"></canvas>
      <p class="ld-msg" v-html="ldLooking"></p>
    </div>
    <component :is="'script'" src="/js/loader.js?v=13"></component>
    </template>

    <a href="#main" class="skip-content">Skip to content</a>
    <header v-if="!hideHeader" id="navbar" class="b-nav">
      <div class="b-wrap">
        <a href="/" class="b-brand" aria-label="Home"><img :src="s.logo_url" :alt="s.site_name" height="34"></a>
        <nav id="nav-menu" class="b-menu" aria-label="Primary">
          <template v-for="n in site.nav_header" :key="n.url + n.label">
            <a v-if="n.url !== '/'" :href="n.url" :aria-current="route.path === n.url ? 'page' : undefined" :target="n.open_in_new_tab ? '_blank' : undefined" :rel="n.open_in_new_tab ? 'noopener' : undefined"><b>{{ n.label }}</b></a>
          </template>
        </nav>
        <a v-if="s.resume_url" class="compact-resume" href="/resume/">Résumé</a>
        <button id="menu-button" class="b-burger" aria-label="Toggle navigation" aria-controls="nav-menu" aria-expanded="false"><i></i></button>
      </div>
    </header>

    <!-- Mobile menu toggle -->
    <SiteRaw :html="menuScript" />

    <main id="main" tabindex="-1" class="smoothscroll-wrapper">
      <slot />

      <footer v-if="!hideFooter" class="b-foot">
        <div class="b-wrap">
          <div class="b-foot-note"><SiteRaw :html="t('footer.copyright', '© Teja Praveen Alamanda')" /><template v-if="s.footer_text">. {{ s.footer_text }}</template></div>
          <div class="b-foot-social">
            <button v-if="s.contact_email" type="button" class="b-copy-mail" :data-copy-email="s.contact_email" :title="'Copy ' + s.contact_email" aria-label="Copy email address"><i class="bx bx-envelope" aria-hidden="true"></i><span>Copy email</span></button>
            <a v-if="s.linkedin_url" :href="s.linkedin_url">LinkedIn ↗</a>
            <a v-if="route.path === '/'" href="/?intro">Play intro</a>
          </div>
          <nav class="b-foot-legal" aria-label="Footer">
            <a v-for="n in site.nav_footer" :key="n.url + n.label" :href="n.url" :target="n.open_in_new_tab ? '_blank' : undefined" :rel="n.open_in_new_tab ? 'noopener' : undefined">{{ n.label }}</a>

            <a v-for="n in site.nav_legal" :key="n.url + n.label" :href="n.url">{{ n.label }}</a>
            <button v-if="s.google_analytics_id" type="button" class="b-cookie-link" data-cookie-settings v-html="t('ui.cookie_settings', 'Cookie settings')"></button>
          </nav>
        </div>
      </footer>
    </main>

    <template v-if="!hideMobileNav">
      <!-- Mobile bottom navigation -->
      <nav class="mobile-bottom-nav" aria-label="Mobile navigation">
        <a v-for="link in site.mobile_nav_links.slice(0, 4)" :key="link.id" :href="link.url" class="bottom-nav-item" :aria-current="route.path === link.url ? 'page' : undefined">
          <i :class="link.icon_class"></i>
          <span>{{ link.name }}</span>
        </a>
        <button v-if="site.mobile_nav_links.length > 4" type="button" id="more-nav-button" class="bottom-nav-item" aria-controls="mobile-more-menu" aria-haspopup="dialog">
          <i class="bx bx-menu" aria-hidden="true"></i>
          <span v-html="t('ui.more', 'More')"></span>
        </button>
      </nav>
      <dialog id="mobile-more-menu" aria-labelledby="more-heading">
        <div class="more-sheet-content">
          <div class="more-sheet-header">
            <h3 id="more-heading" v-html="t('ui.more_links', 'More links')"></h3>
            <button type="button" class="close-more" aria-label="Close menu" autofocus>×</button>
          </div>
          <div class="more-sheet-links">
            <a v-if="site.nav_header.some(n => n.url === '/investigation/') && !site.mobile_nav_links.some(n => n.url === '/investigation/')" class="more-sheet-item" href="/investigation/">Investigation room</a>
            <a v-for="link in site.mobile_nav_links.slice(4)" :key="link.id" :href="link.url" class="more-sheet-item">
              <i :class="link.icon_class"></i>
              <span>{{ link.name }}</span>
            </a>
          </div>
        </div>
      </dialog>
    </template>
  </div>
</template>
