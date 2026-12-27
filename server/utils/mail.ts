// The email the site owner gets when someone sends the contact form (port of contact_mail.py + emails/contact.*).
import nodemailer from 'nodemailer'
import { escapeHtml } from './text'

// topic: [label in the email, heading, subject start, reply button, accent colour]
const TOPICS: Record<string, [string, string, string, string, string]> = {
  job: ['A full-time role', 'New role enquiry', 'Job enquiry', 'Reply about the role', '#d9b84a'],
  freelance: ['Contract or freelance work', 'New contract brief', 'Freelance brief', 'Reply to the brief', '#d03a40'],
  portfolio: ['Your portfolio or a case study', 'A note on your work', 'Portfolio note', 'Reply with thanks', '#d9b84a'],
  hello: ['Just saying hello', 'Someone said hello', 'Hello', 'Say hello back', '#d9b84a'],
}
const DEFAULT: [string, string, string, string, string] = ['General enquiry', 'New message', 'New message', 'Reply', '#d03a40']

// checked in this order; the first that matches wins
const CLUES: [string, RegExp][] = [
  ['job', /\b(hiring|full[ -]?time|job|position|vacancy|recruit\w*|interview|opening)\b/],
  ['freelance', /\b(freelanc\w*|contract|budget|quote|consult\w*|our (project|app|website|product))\b/],
  ['portfolio', /\b(portfolio|case stud(y|ies)|your (work|designs?|website|site))\b/],
]

/** Sort a message by its own words. Anything unclear gets the default email. */
export function guessTopic(message: string) {
  const text = message.toLowerCase()
  for (const [key, re] of CLUES) if (re.test(text)) return key
  if (text.length < 120 && /^\s*(hi|hello|hey|namaste)\b/.test(text)) return 'hello'
  return ''
}

const br = (s: string) => escapeHtml(s).replace(/\r\n|\r|\n/g, '<br>')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type Entry = { name: string; email: string; phone: string; message: string; created_at: string }

export function renderContactEmail(entry: Entry, topic: string, adminUrl: string) {
  const [label, heading, subjectStart, button, accent] = TOPICS[topic] || DEFAULT
  const name = entry.name.split(/\s+/).filter(Boolean).join(' ') // a line break would be rejected in an email header
  const subject = `${subjectStart} from ${name}`
  const d = new Date(entry.created_at)
  const received = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`
  const text = `${heading}\n\nAbout: ${label}\nName: ${name}\nEmail: ${entry.email}${entry.phone ? `\nPhone: ${entry.phone}` : ''}\n\n${entry.message}\n\nAll messages: ${adminUrl}`
  const e = escapeHtml
  const messageLabel = topic === 'job' ? 'About the role' : topic === 'freelance' ? 'The brief' : 'Message'
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(subject)}</title></head>
<body style="margin:0;padding:0;background:#0b0c0e;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0c0e;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#e9e1cf;border-top:6px solid ${accent};">
  <tr><td style="padding:28px 30px 6px;">
    <p style="margin:0 0 10px;font:600 12px 'Courier New',monospace;letter-spacing:2px;text-transform:uppercase;color:#8f1d22;">${e(label)}</p>
    <h1 style="margin:0;font:400 32px/1.15 Georgia,serif;color:#211d16;">${e(heading)}</h1>
    <p style="margin:8px 0 0;font:15px/1.5 Arial,sans-serif;color:#6b6454;">From <strong style="color:#211d16;">${e(name)}</strong></p>
  </td></tr>
${topic === 'hello' ? `  <tr><td style="padding:18px 30px 4px;font:400 20px/1.6 Georgia,serif;color:#211d16;">${br(entry.message)}</td></tr>\n` : ''}  <tr><td style="padding:18px 30px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font:14px/1.5 Arial,sans-serif;color:#211d16;">
      <tr><td width="90" style="padding:10px 0;border-top:1px solid #c9c1ac;color:#6b6454;">Email</td><td style="padding:10px 0;border-top:1px solid #c9c1ac;word-break:break-all;"><a href="mailto:${e(entry.email)}" style="color:#211d16;">${e(entry.email)}</a></td></tr>
      ${entry.phone ? `<tr><td style="padding:10px 0;border-top:1px solid #c9c1ac;color:#6b6454;">Phone</td><td style="padding:10px 0;border-top:1px solid #c9c1ac;">${e(entry.phone)}</td></tr>` : ''}
      <tr><td style="padding:10px 0;border-top:1px solid #c9c1ac;border-bottom:1px solid #c9c1ac;color:#6b6454;">Received</td><td style="padding:10px 0;border-top:1px solid #c9c1ac;border-bottom:1px solid #c9c1ac;">${received}</td></tr>
    </table>
  </td></tr>
${topic !== 'hello' ? `  <tr><td style="padding:20px 30px 0;">
    <p style="margin:0 0 8px;font:600 11px 'Courier New',monospace;letter-spacing:2px;text-transform:uppercase;color:#8f1d22;">${messageLabel}</p>
    <div style="padding:16px 18px;background:#f4eee0;border-left:4px solid ${accent};font:15px/1.65 Arial,sans-serif;color:#211d16;">${br(entry.message)}</div>
  </td></tr>
` : ''}  <tr><td style="padding:24px 30px 30px;">
    <a href="mailto:${e(entry.email)}" style="display:inline-block;padding:13px 24px;background:#211d16;color:#f2ecdc;font:700 14px Arial,sans-serif;text-decoration:none;">${e(button)}</a>
    <p style="margin:18px 0 0;font:13px Arial,sans-serif;color:#6b6454;"><a href="${e(adminUrl)}" style="color:#6b6454;">See all messages in your admin</a></p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`
  return { subject, text, html }
}

/** Email the owner. Pressing reply answers the person who wrote. Without an email password the mail is only logged (like the standard console backend). */
export async function sendNotification(to: string, entry: Entry, topic: string, adminUrl: string) {
  const cfg = useRuntimeConfig()
  const from = (cfg.emailFrom as string) || (cfg.emailUser as string)
  const { subject, text, html } = renderContactEmail(entry, topic, adminUrl)
  if (!cfg.emailPassword) {
    console.log(`[Contact mail, not sent: no email password set]\nTo: ${to}\nSubject: ${subject}\n\n${text}`)
    return
  }
  const transport = nodemailer.createTransport({
    host: cfg.emailHost as string, port: Number(cfg.emailPort) || 587, secure: Number(cfg.emailPort) === 465,
    auth: { user: cfg.emailUser as string, pass: cfg.emailPassword as string },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  })
  await transport.sendMail({ from, to, replyTo: entry.email, subject, text, html })
}
