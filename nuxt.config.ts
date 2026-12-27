// Nuxt configuration.
// Public pages are rendered on the server and ship NO Vue JavaScript (same as the old site: plain HTML + the
// scripts in /public/js). The admin (/admin) is a normal single-page Vue app.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['nuxt-auth-utils'],
  devtools: { enabled: false },
  telemetry: false,
  css: [],
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'UTF-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      ],
    },
  },
  routeRules: {
    '/**': { noScripts: true },
    '/admin/**': { ssr: false, noScripts: false },
  },
  runtimeConfig: {
    session: { maxAge: 60 * 60 * 24 * 14 },
    emailHost: '',
    emailPort: 587,
    emailUser: '',
    emailPassword: '',
    emailFrom: '',
    contactNotificationEmail: '',
    whatsappNumber: '',
    whatsappApiKey: '',
  },
  nitro: {
    publicAssets: [{ baseURL: '/vendor/three', dir: 'node_modules/three/build' }],
    experimental: { openAPI: false },
  },
})
