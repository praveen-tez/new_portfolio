// The Site settings form: fields, groups, and rules. Port of SiteSettingsAdmin / SiteSettingsForm / SiteSettings.clean().
import { SANS_FONTS, SERIF_FONTS, MONO_FONTS } from './site'
import { checkFields, type Field, type Fieldset, type FieldType } from './projectForm'

const f = (name: string, label: string, type: FieldType, extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra })
const choices = (names: string[]): [string, string][] => names.map((n) => [n, n])

export const SETTINGS_FIELDS: Field[] = [
  f('site_name', 'Your name', 'text', { required: true, max: 120, help: 'Shown to search engines and when the site is shared.' }),
  f('job_title', 'What you do', 'text', { required: true, max: 120, help: 'e.g. Senior Product Designer' }),
  f('logo_url', 'Logo (top of every page)', 'text', { required: true, max: 255, help: 'Pick a file or type its path. A light logo works best on the dark header.' }),
  f('favicon_url', 'Browser tab icon', 'text', { required: true, max: 255, help: 'The small icon in the browser tab.' }),
  f('site_url', 'Website address', 'text', { required: true, max: 200, help: 'The live address of this site, e.g. https://yourname.com' }),

  f('font_heading', 'Headings font', 'select', { required: true, choices: choices([...SANS_FONTS, ...SERIF_FONTS]) }),
  f('font_body', 'Text font', 'select', { required: true, choices: choices(SANS_FONTS) }),
  f('font_serif', 'Big display font', 'select', { required: true, choices: choices(SERIF_FONTS), help: 'Used for your large name and key words.' }),
  f('font_label', 'Small labels font', 'select', { required: true, choices: choices(MONO_FONTS), help: 'Used for small tags, numbers and captions.' }),
  f('color_accent', 'Accent color', 'color', { required: true, max: 7, help: 'Highlights, buttons and underlines.' }),
  f('color_background', 'Background color', 'color', { required: true, max: 7, help: 'The page background. Keep it dark: the text is light.' }),
  f('color_text', 'Text color', 'color', { required: true, max: 7 }),
  f('color_paper', 'Paper color', 'color', { required: true, max: 7, help: 'The light, paper-like cards.' }),

  f('hero_title', 'Hero title', 'text', { required: true, max: 255 }),
  f('hero_subtitle', 'Hero subtitle', 'text', { required: true, max: 255 }),
  f('hero_description', 'Hero description', 'text', { required: true, max: 255 }),
  f('availability_text', 'Availability text', 'text', { max: 120, help: "Short status pill in the hero, e.g. 'Open to senior product design roles'. Leave empty to hide." }),
  f('hero_company_name', 'Hero company name', 'text', { max: 100, help: 'e.g. LDEV' }),
  f('hero_company_url', 'Hero company url', 'url'),
  f('hero_company_role', 'Hero company role', 'text', { max: 255 }),

  ...[1, 2, 3, 4].flatMap((n) => [
    f(`stat_${n}_number`, `Stat ${n} number`, 'text', { required: true, max: 20, ...(n === 1 ? { help: 'e.g. 10M+' } : {}) }),
    f(`stat_${n}_label`, `Stat ${n} label`, 'text', { required: true, max: 50 }),
  ]),

  f('resume_url', 'Resume url', 'text', { required: true, max: 500, help: 'URL or relative path to resume PDF' }),
  f('linkedin_url', 'Linkedin url', 'url', { required: true }),
  f('instagram_url', 'Instagram url', 'url', { required: true }),
  f('behance_url', 'Behance url', 'url', { required: true }),
  f('featured_projects_title', 'Featured projects title', 'text', { required: true, max: 200 }),
  f('featured_projects_description', 'Featured projects description', 'textarea', { required: true }),
  f('footer_text', 'Footer text', 'text', { required: true, max: 255 }),

  f('whatsapp_number', 'Whatsapp number', 'text', { max: 30, help: 'WhatsApp phone number with country code (e.g. 919876543210)' }),
  f('whatsapp_api_key', 'Whatsapp api key', 'text', { max: 100, help: 'CallMeBot free API key for automated WhatsApp messages' }),
  f('contact_email', 'Contact email', 'text', { required: true, help: 'Email where contact form notifications will be received' }),

  f('seo_title', 'Seo title', 'text', { required: true, max: 255 }),
  f('seo_description', 'Seo description', 'textarea', { required: true }),
  f('seo_keywords', 'Search keywords', 'textarea', { help: 'Words people might search for, separated by commas.' }),
  f('share_image_url', 'Picture when the site is shared', 'text', { required: true, max: 255, help: 'Shown in WhatsApp, LinkedIn and Google when someone shares a link.' }),
  f('google_analytics_id', 'Google analytics id', 'text', { max: 50, help: 'e.g. G-XXXXXXXXXX' }),
]

const WHATSAPP_HELP = '<b>To get WhatsApp alerts on your phone:</b><br>'
  + '1. Enter your WhatsApp number with country code (e.g. <b>919876543210</b>).<br>'
  + '2. On your phone, add <b>+34 623 91 22 04</b> to WhatsApp contacts (name it <i>CallMeBot</i>).<br>'
  + '3. Send that contact this WhatsApp message: <b>I allow callmebot to send me messages</b>.<br>'
  + '4. CallMeBot replies with your API key within seconds. Paste it below.<br>'
  + '5. Save, then use the "Send a test alert" button to check it works.'

export const SETTINGS_FIELDSETS: Fieldset[] = [
  { title: 'Your name and logo', description: 'Who the website belongs to. The logo and name appear on every page.',
    rows: [['site_name', 'job_title'], ['logo_url', 'favicon_url'], ['site_url']] },
  { title: 'Fonts and colors', description: 'Change how the whole website looks. Leave them as they are to keep the current design.',
    rows: [['font_heading', 'font_body'], ['font_serif', 'font_label'], ['color_accent', 'color_background'], ['color_text', 'color_paper']] },
  { title: 'Homepage top', description: 'The first thing visitors read on the homepage.',
    rows: [['hero_title', 'hero_subtitle'], ['hero_description'], ['availability_text'], ['hero_company_name', 'hero_company_role'], ['hero_company_url']] },
  { title: 'Numbers on the homepage', description: 'The four big numbers shown on the homepage, each with a short label under it.', rows: [['stat_1_number', 'stat_1_label'], ['stat_2_number', 'stat_2_label'], ['stat_3_number', 'stat_3_label'], ['stat_4_number', 'stat_4_label']] },
  { title: 'Links and resume', description: 'Where visitors find your resume and your profiles on other sites.', rows: [['resume_url'], ['linkedin_url', 'instagram_url'], ['behance_url']] },
  { title: 'Featured projects and footer', description: 'The heading above your featured projects, and the line at the very bottom of every page.', rows: [['featured_projects_title', 'footer_text'], ['featured_projects_description']] },
  { title: 'Alerts when someone writes to you', collapse: true, description: WHATSAPP_HELP, rows: [['whatsapp_number', 'whatsapp_api_key'], ['contact_email']] },
  { title: 'Search engines and sharing', collapse: true, description: 'How the site looks on Google and when someone shares a link.',
    rows: [['seo_title', 'google_analytics_id'], ['seo_description'], ['seo_keywords', 'share_image_url']] },
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Check every settings field (colours must be #rrggbb, email must look like an email). Returns {field: [messages]}. */
export function checkSettings(values: Record<string, any>) {
  const errors = checkFields(SETTINGS_FIELDS, values)
  const email = String(values.contact_email ?? '').trim()
  if (email && !EMAIL.test(email)) (errors.contact_email ||= []).push('Enter a valid email address.')
  return errors
}

/** The digits of a phone number ("+91 98765-43210" -> "919876543210"). */
export const digitsOnly = (v: unknown) => String(v ?? '').replace(/\D/g, '')

/** What the WhatsApp test button should do, decided from the saved settings. Returns a warning, or null when ready to send. */
export function whatsappTestProblem(number: unknown, key: unknown): string | null {
  if (!digitsOnly(number)) return 'WhatsApp Number is not configured. Please enter your phone number with country code (e.g. 919876543210) and save first.'
  if (!String(key ?? '').trim()) return "WhatsApp API Key is missing. Send 'I allow callmebot to send me messages' to +34 623 91 22 04 on WhatsApp to get your free key, enter it below, and save."
  return null
}

export const WHATSAPP_TEST_MESSAGE = '🚀 *Test WhatsApp Notification*\n\nCongratulations! Your portfolio WhatsApp alert system is 100% active and working.\nWhenever a visitor submits the contact form, you will receive their inquiry instantly here!'

/** Send one message through the free CallMeBot gateway. Returns [ok, detail]. Never throws. */
export async function sendCallMeBot(phone: string, message: string, apiKey: string): Promise<[boolean, string]> {
  const clean = digitsOnly(phone)
  if (!clean) return [false, 'No phone number provided']
  if (!apiKey) return [false, 'No CallMeBot API key provided']
  try {
    const url = `https://api.callmebot.com/whatsapp.php?phone=+${clean}&text=${encodeURIComponent(message)}&apikey=${apiKey.trim()}`
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)' }, signal: AbortSignal.timeout(12000) })
    const body = await res.text()
    return body.toLowerCase().includes('error') ? [false, body] : [true, body]
  } catch (e: any) {
    return [false, String(e?.message || e)]
  }
}
