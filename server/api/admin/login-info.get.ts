// What the login screen needs to look like the website (logo, fonts, saved colours). Public on purpose.
export default defineEventHandler(async () => {
  const s = await getSettings()
  return { logo_url: s.logo_url || '/assets/logos/TA Logo_White.webp', fonts_url: fontsUrl(s), look_css: lookCss(s) }
})
