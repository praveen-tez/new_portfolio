// What is connected: one entry per integration, with a plain "connected" flag (secrets are never sent).
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s: any = await getSettings()
  const cfg = useRuntimeConfig()
  const mailReady = !!cfg.emailPassword
  const has = (v: unknown) => typeof v === 'string' && v.trim().length > 0
  return {
    items: [
      { key: 'analytics', name: 'Google Analytics', what: 'See visits in your Google Analytics account.', icon: 'icon-chart-line', connected: has(s.google_analytics_id), detail: has(s.google_analytics_id) ? 'Measurement ID: ' + s.google_analytics_id : 'Not connected. Add your measurement ID, like G-XXXXXXXXXX.', section: 'fs-Search-engines-and-sharing', action: 'Set up' },
      { key: 'whatsapp', name: 'WhatsApp alerts', what: 'A WhatsApp message to you whenever someone writes through the contact form.', icon: 'icon-bell', connected: has(s.whatsapp_number) && has(s.whatsapp_api_key), detail: has(s.whatsapp_number) && has(s.whatsapp_api_key) ? 'Alerts go to your WhatsApp number.' : 'Not connected. Needs your WhatsApp number and a free CallMeBot key.', section: 'fs-Alerts-when-someone-writes-to-you', action: 'Set up' },
      { key: 'email', name: 'Email notifications', what: 'An email to you whenever someone writes through the contact form.', icon: 'icon-mail', connected: has(s.contact_email) && mailReady, detail: !has(s.contact_email) ? 'Not connected. Add the address that should receive messages.' : mailReady ? 'Messages go to ' + s.contact_email : 'Address saved (' + s.contact_email + '), but the mail server password is not set, so no email is sent yet.', section: 'fs-Alerts-when-someone-writes-to-you', action: 'Set up', test: 'email' },
      { key: 'import', name: 'Medium and LinkedIn import', what: 'Bring your articles from Medium or LinkedIn into your blog.', icon: 'icon-download', connected: null, detail: 'Run it whenever you publish something new elsewhere.', to: '/admin/blog-import/', action: 'Open importer' },
    ],
  }
})
