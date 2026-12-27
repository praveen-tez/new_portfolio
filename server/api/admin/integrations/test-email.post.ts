// Sends one sample contact-form email to the saved notification address, so the owner can see it arrives and how it looks.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const cfg = useRuntimeConfig()
  const s: any = await getSettings()
  const to = String(s.contact_email || '').trim()
  if (!to) return { level: 'error', message: 'Add the address that should receive messages first (Settings, Email notifications).' }
  if (!cfg.emailPassword) return { level: 'error', message: 'The mail server password is not set yet, so no email can be sent. Add it to the server settings (NUXT_EMAIL_PASSWORD), then try again.' }
  const sample = { name: 'Sample Visitor', email: to, phone: '', message: 'This is a test message from your website, to show how new messages look in your inbox.', created_at: new Date().toISOString() }
  try {
    await sendNotification(to, sample, '', getRequestURL(event).origin + '/admin/messages/')
    return { level: 'success', message: 'Test email sent to ' + to + '. Check your inbox (and spam).' }
  } catch (e: any) {
    console.error('Test email failed', e)
    return { level: 'error', message: 'The email could not be sent: ' + String(e?.message || e).slice(0, 160) }
  }
})
