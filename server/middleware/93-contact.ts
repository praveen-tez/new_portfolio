// Contact form: POST /contact/ (port of the POST half of contact_view).
// Honeypot, validation, length caps, save the message, tell the owner by email + WhatsApp (failures are logged, never shown),
// then redirect to /thank-you/. A validation error is handed to the page (event.context.contactError, status 400).
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  if (event.method !== 'POST' || event.path.split('?')[0] !== '/contact/') return
  const db = useDb()
  const pg = db.select().from(schema.page).where(eq(schema.page.slug, 'contact')).get()
  if (pg && !pg.is_published && !(await isStaff(event) && event.path.includes('preview'))) return // the page will answer 404

  const form = ((await readBody(event).catch(() => ({}))) || {}) as Record<string, any>
  const str = (k: string) => (typeof form[k] === 'string' ? form[k] : '')
  if (str('bot-field')) return sendRedirect(event, '/thank-you/', 302) // honeypot: silently drop bots
  const name = str('name').trim()
  const email = str('email').trim()
  const phone = str('fullPhone') || str('phone').trim()
  const message = str('message').trim()
  if (!(name && email && message)) {
    event.context.contactError = 'Add your name, email and a message.'
    return
  }
  const entry = { name: name.slice(0, 200), email: email.slice(0, 254), phone: phone.slice(0, 40), message: message.slice(0, 5000), created_at: new Date().toISOString() }
  db.insert(schema.contactMessage).values(entry).run()

  const cfg = useRuntimeConfig()
  const s = await getSettings()
  const to = s.contact_email || (cfg.contactNotificationEmail as string) || ''
  if (!to) console.error('Contact form: no notification email set in site settings')
  try {
    await sendNotification(to, entry, guessTopic(entry.message), getRequestURL(event).origin + '/admin/messages/')
  } catch (e) { console.error('Contact form email failed', e) }

  const waNumber = String(s.whatsapp_number || cfg.whatsappNumber || '').replace(/\D/g, '')
  const waKey = s.whatsapp_api_key || (cfg.whatsappApiKey as string) || ''
  if (waNumber && waKey) {
    const text = `🔔 *New Portfolio Inquiry*\n\n👤 *Name:* ${entry.name}\n📧 *Email:* ${entry.email}\n📱 *Phone:* ${entry.phone}\n\n💬 *Message:*\n${entry.message}`
    const [ok, detail] = await sendAutomatedWhatsapp(waNumber, text, waKey)
    if (!ok) console.error('[Contact Form] Automated WhatsApp notification failed:', detail)
  }
  return sendRedirect(event, '/thank-you/', 302)
})
