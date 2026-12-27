// The Projects (case study) form: which fields exist, how they are grouped, and the rules applied when saving.
// Port of CaseStudyAdmin / CaseStudyAdminForm / CaseStudy.save() / ContentBlockInline from the previous admin.
// The screen is drawn from this description (GET /api/admin/projects/schema), so the wording lives only here.
import { slugify } from './text'

export type FieldType = 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'url' | 'slug' | 'image' | 'color' | 'password'

export interface Field {
  name: string
  label: string
  type: FieldType
  help?: string
  required?: boolean
  max?: number
  choices?: [string, string][]
  /** Shown but not editable (the "Page status" line). */
  readonly?: boolean
  /** An image field that can also be uploaded: the upload is stored in this column, the text path in another. */
  folder?: string
  /** A slug field that fills itself from this other field while it is still empty. */
  slugFrom?: string
}
/** A row of the form: one or more fields shown side by side. */
export type Row = string[]
export interface Fieldset { title: string; description?: string; collapse?: boolean; rows: Row[] }

const f = (name: string, label: string, type: FieldType, extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra })

export const ACCESS_CHOICES: [string, string][] = [
  ['public', 'Public - anyone can read it'],
  ['password', 'Password protected - visitors must enter the password'],
]
export const BLOCK_TYPES: [string, string][] = [
  ['text', 'Text section (heading + rich text)'], ['image', 'Image with caption'], ['gallery', 'Image gallery'],
  ['kpis', 'KPI / metric cards'], ['cards', 'Learning / insight cards'], ['personas', 'User personas'], ['table', 'Comparison table (two or more columns)'],
  ['compare', 'Before / after slider'], ['quote', 'Quote / callout'], ['embed', 'Embed (Figma, YouTube, Loom)'],
  ['button', 'Button link'], ['html', 'Raw HTML (advanced / imported)'],
]
export const BLOCK_STAGES: [string, string][] = [
  ['', '---------'],
  ['briefing', 'Case briefing'], ['evidence', 'Evidence collection'], ['problem', 'Problem identification'],
  ['analysis', 'Forensic analysis'], ['findings', 'Investigation findings'], ['strategy', 'Hypothesis and design strategy'],
  ['solution', 'Solution reconstruction'], ['validation', 'Prototyping and validation'],
  ['report', 'Final investigation report'], ['outcomes', 'Outcomes and learnings'],
]

const PLAIN = 'Plain text. New lines become paragraphs.'

/** Every editable field of a project, in the order the old form listed them. */
export const PROJECT_FIELDS: Field[] = [
  f('title', 'Title', 'text', { required: true, max: 200 }),
  f('slug', 'Slug', 'slug', { required: true, max: 200, slugFrom: 'title', help: "URL slug for the case study, e.g. 'itnt-hub'" }),
  f('category', 'Category', 'text', { max: 60, help: 'Industry tag, e.g. GovTech, AgriTech. Becomes a filter pill on the Works page.' }),
  f('tagline', 'Tagline', 'text', { max: 220, help: "ONE sentence with the outcome. e.g. 'Cut onboarding from 9 steps to 3 and lifted completion by 40%.' This is the first thing a reviewer reads." }),
  f('card_description', 'Card description', 'textarea', { required: true, help: 'Short description for the homepage card' }),
  f('card_image', 'Card image', 'image', { folder: 'projects', help: 'The picture used on the homepage, board and Works page.' }),
  f('cover_image', 'Cover image', 'image', { folder: 'projects', help: 'The large picture at the top of the project page.' }),

  f('page_status', 'Page status', 'text', { readonly: true }),
  f('is_published', 'Published', 'bool', { help: 'Master switch. Off = hidden everywhere (home, works, direct URL).' }),
  f('show_on_board', 'Board', 'bool', { help: 'Pin on the homepage investigation board.' }),
  f('show_on_home', 'Homepage', 'bool', { help: "Show as a card in the homepage 'Featured projects' stack." }),
  f('show_on_works', 'Works page', 'bool', { help: 'Show in the Works list.' }),
  f('access', 'Access', 'select', { choices: ACCESS_CHOICES }),
  f('new_password', 'Set / change password', 'password', { help: 'Type a password to protect this case study (used when Access = Password). Leave empty to keep the current one.' }),
  f('clear_password', 'Remove the password', 'bool'),

  f('my_role', 'My role', 'text', { max: 160, help: "Your exact role, e.g. 'Lead product designer (sole designer)'." }),
  f('team', 'Team', 'text', { max: 200, help: "Who you worked with, e.g. '1 PM, 4 engineers, 1 researcher'." }),
  f('timeline', 'Timeline', 'text', { max: 120, help: "e.g. '6 months, Jan to Jun 2024'." }),
  f('platform', 'Platform', 'text', { max: 120, help: "e.g. 'Web + Android'." }),
  f('tools', 'Tools', 'text', { max: 200, help: "e.g. 'Figma, FigJam, Maze'." }),

  f('metrics', 'Metrics', 'textarea', { help: 'One per line: value | label | how it was measured.  Example:  65% | faster task completion | usability test, 12 users, before vs after' }),
  f('decisions', 'Decisions', 'textarea', { help: 'Your key design decisions, one per line: Decision | What I chose | What I rejected | Why.  Example:  Navigation | Bottom tab bar | Hamburger menu | Field users missed hidden menus in testing' }),
  f('accessibility_notes', 'Accessibility notes', 'textarea', { help: 'Concrete accessibility work: contrast, text size, language support, screen-reader or low-literacy considerations.' }),
  f('reflection', 'Reflection', 'textarea', { help: 'What you would do differently, and what did not work. Honest reflection reads as seniority.' }),

  f('order', 'Order', 'number'),
  f('works_order', 'Works order', 'number', { help: "Order in the Works list (lower first). The 'order' field above controls the homepage." }),
  f('page_title', 'Page title', 'text', { max: 200, help: 'Big title on the case-study page. Falls back to the project title.' }),
  f('works_title', 'Works title', 'text', { max: 200, help: 'Shorter title for the Works list. Falls back to the project title.' }),
  f('works_description', 'Works description', 'textarea', { help: 'Short blurb on the Works page card. Falls back to the homepage description.' }),
  f('filter_group', 'Filter group', 'slug', { max: 40, help: 'Which filter pill this belongs to on the Works page, e.g. govtech, agritech, edtech, healthtech, ecommerce, automobile.' }),
  f('external_url', 'External url', 'url', { help: 'Optional live product link (shown as the eye icon on the Works page).' }),
  f('works_image', 'Works image', 'image', { folder: 'projects', help: 'Works page thumbnail (falls back to the homepage card image).' }),
  f('works_image_url', 'Works image url', 'text', { max: 255, help: 'Path for the Works thumbnail, e.g. /assets/projects/...' }),
  f('card_image_url', 'Card image url', 'text', { max: 255, help: 'Relative path to image, e.g. /assets/projects/...' }),
  f('cover_image_url', 'Cover image url', 'text', { max: 255, help: 'Relative path to cover image' }),
  f('card_theme_class', 'Card theme class', 'text', { max: 50, help: 'e.g. card-theme-light-peach, card-theme-dark' }),
  f('works_gradient', 'Works gradient', 'text', { max: 40, help: 'Card background class, e.g. gradient-govtech. Leave empty for the default.' }),
  f('use_legacy_page', 'Use legacy page', 'bool', { help: 'On = cards open the old hand-built page. Off = cards open the dynamic page built from the sections below.' }),
  f('legacy_url', 'Legacy url', 'text', { max: 200, help: "Old hand-built page, e.g. /project_4/. Used only when 'Use legacy page' is on." }),

  f('overview', 'Overview', 'textarea', { help: 'Plain text. New lines become paragraphs.' }),
  f('role_and_timeline', 'Role and timeline', 'textarea', { help: PLAIN }),
  f('problem_statement', 'Problem statement', 'textarea', { help: 'Who is the user, what was broken, and what evidence showed it? Plain text; new lines become paragraphs.' }),
  f('challenges', 'Challenges', 'textarea', { help: PLAIN }),
  f('goals', 'Goals', 'textarea', { help: PLAIN }),
  f('research', 'Research', 'textarea', { help: 'Method, sample size, and the 2 or 3 insights that changed the design. Plain text; new lines become paragraphs.' }),
  f('approach_and_ia', 'Approach and ia', 'textarea', { help: PLAIN }),
  f('wireframes', 'Wireframes', 'textarea', { help: PLAIN }),
  f('visual_design', 'Visual design', 'textarea', { help: PLAIN }),
  f('testing_and_impact', 'Testing and impact', 'textarea', { help: 'What you tested, what failed, what you changed, and the result. Plain text; new lines become paragraphs.' }),
  f('conclusion_and_learnings', 'Conclusion and learnings', 'textarea', { help: PLAIN }),
  f('prototype_link', 'Prototype link', 'url', { help: 'Optional URL to Figma prototype' }),
  f('website_link', 'Website link', 'url'),
]

/** How the form is grouped (CaseStudyAdmin.fieldsets, after get_fieldsets dropped the fields that do not exist). */
export const PROJECT_FIELDSETS: Fieldset[] = [
  { title: 'The project', description: 'This is all a new project needs. Add the report itself under Content blocks at the bottom of this page.',
    rows: [['title'], ['slug'], ['category'], ['tagline'], ['card_description'], ['card_image'], ['cover_image']] },
  { title: 'Where it appears', description: 'Locked projects still show their card (with a lock) and ask for the password when opened.',
    rows: [['page_status'], ['is_published'], ['show_on_board', 'show_on_home', 'show_on_works'], ['access'], ['new_password'], ['clear_password']] },
  { title: 'Case file facts (shown at the top of the page)', description: 'Exact role, team size, dates. Say what you personally owned. Empty fields are hidden on the page.',
    rows: [['my_role'], ['team'], ['timeline'], ['platform'], ['tools']] },
  { title: 'Results, decisions and reflection', description: 'Real facts only. Metrics: <code>value | label | how it was measured</code>, one per line. Decisions: <code>Decision | What I chose | What I rejected | Why</code>. Each shows as its own section on the case-study page.',
    rows: [['metrics'], ['decisions'], ['accessibility_notes'], ['reflection']] },
  { title: 'Optional overrides', collapse: true,
    rows: [['order'], ['works_order'], ['page_title'], ['works_title'], ['works_description'], ['filter_group'], ['external_url'], ['works_image', 'works_image_url'],
      ['card_image_url'], ['cover_image_url'], ['card_theme_class'], ['works_gradient'], ['use_legacy_page'], ['legacy_url']] },
  { title: 'Old text fields (used only if there are no content blocks)', collapse: true,
    rows: [['overview'], ['role_and_timeline'], ['problem_statement'], ['challenges'], ['goals'], ['research'], ['approach_and_ia'], ['wireframes'], ['visual_design'],
      ['testing_and_impact'], ['conclusion_and_learnings'], ['prototype_link'], ['website_link']] },
]

/** The fields of one content block (ContentBlockInline). */
export const BLOCK_FIELDS: Field[] = [
  f('order', 'Order', 'number', { help: 'Lower numbers appear first.' }),
  f('enabled', 'Enabled', 'bool', { help: 'Untick to hide this block without deleting it.' }),
  f('block_type', 'Block type', 'select', { choices: BLOCK_TYPES }),
  f('stage', 'Stage', 'select', { choices: BLOCK_STAGES, help: 'Which stage of the investigation report this block belongs to. Blocks with no stage continue the previous one.' }),
  f('nav_label', 'Nav label', 'text', { max: 80, help: 'Starts a NEW section and adds this label to the side navigation. Leave empty to continue the previous section.' }),
  f('anchor', 'Anchor', 'slug', { max: 80, help: "Optional URL anchor for the section, e.g. 'research'. Auto-made from the side-nav label if empty." }),
  f('heading', 'Heading', 'text', { max: 200, help: 'Heading shown above the content.' }),
  f('body', 'Body', 'textarea', { help: "Text. Blank line = new paragraph. HTML such as <b>, <ul>, <a> is allowed. For 'Raw HTML' blocks this is the whole content." }),
  f('image', 'Image', 'image', { folder: 'casestudies' }),
  f('image_url', 'Image url', 'text', { max: 300, help: 'Path/URL if you are not uploading, e.g. /assets/projects/...' }),
  f('image2', 'Image2', 'image', { folder: 'casestudies', help: "'After' image for before/after sliders." }),
  f('image2_url', 'Image2 url', 'text', { max: 300 }),
  f('caption', 'Caption', 'text', { max: 300 }),
  f('items', 'Items', 'textarea', { help: 'One item per line. KPIs: Title | Text | #colour(optional). Cards: Title | Text. Personas use Role | Name | Situation | Goal | Friction | Design idea. Gallery: image path | caption. Table: first line = column titles, split by |.' }),
  f('link_label', 'Link label', 'text', { max: 80 }),
  f('link_url', 'Link url', 'text', { max: 500, help: 'Button link, or the embed URL.' }),
]
export const BLOCK_FIELDSETS: Fieldset[] = [
  { title: '', description: "Stage = which of the ten investigation-report chapters this block sits in. Leave it empty to continue the previous block's stage. Chapters with no blocks are hidden automatically.",
    rows: [['order', 'enabled', 'block_type', 'stage'], ['nav_label', 'anchor'], ['heading'], ['body']] },
  { title: 'Media, items and links', collapse: true, rows: [['image', 'image_url'], ['image2', 'image2_url'], ['caption'], ['items'], ['link_label', 'link_url']] },
]

// ---------------------------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------------------------

const SLUG = /^[-a-zA-Z0-9_]+$/
const URL_OK = /^https?:\/\/[^\s/$.?#][^\s]*$/i
const HEX = /^#[0-9a-fA-F]{6}$/

/** Check one value against its field definition. Returns an error message or '' when fine. */
export function checkField(field: Field, value: unknown): string {
  if (field.type === 'bool') return ''
  if (field.type === 'number') {
    if (value === '' || value === null || value === undefined) return field.required ? 'This field is required.' : ''
    return Number.isInteger(Number(value)) ? '' : 'Enter a whole number.'
  }
  const text = typeof value === 'string' ? value : value == null ? '' : String(value)
  if (!text.trim()) return field.required ? 'This field is required.' : ''
  if (field.max && text.length > field.max) return `Ensure this value has at most ${field.max} characters (it has ${text.length}).`
  if (field.type === 'slug' && !SLUG.test(text)) return 'Enter a valid "slug" consisting of letters, numbers, underscores or hyphens.'
  if (field.type === 'url' && !URL_OK.test(text)) return 'Enter a valid URL.'
  if (field.type === 'color' && !HEX.test(text)) return 'Pick a color with the color box.'
  if (field.type === 'select' && field.choices && !field.choices.some(([v]) => v === text)) return `Select a valid choice. ${text} is not one of the available choices.`
  return ''
}

export type Errors = Record<string, string[]>

/** Check a whole object of values against a list of fields; only fields present in the object are checked, plus required ones. */
export function checkFields(fields: Field[], values: Record<string, any>, errors: Errors = {}, prefix = ''): Errors {
  for (const field of fields) {
    if (field.readonly) continue
    const bad = checkField(field, values[field.name])
    if (bad) (errors[prefix + field.name] ||= []).push(bad)
  }
  return errors
}

/** Highest numbers already used, from the existing projects. */
export interface Highest { order: number | null; works_order: number | null }

/** A new project goes after the existing ones unless a position was typed (CaseStudy.save when adding). */
export function nextOrders(values: { order?: number | null; works_order?: number | null }, highest: Highest) {
  const out = { order: values.order || 0, works_order: values.works_order || 0 }
  if (!out.order && highest.order !== null) out.order = highest.order + 1
  if (!out.works_order && highest.works_order !== null) out.works_order = highest.works_order + 1
  return out
}

/** Fill "filter_group" from the category when it is empty (CaseStudy.save). Other projects of the same category win. */
export function fillFilterGroup(category: string, filterGroup: string, others: { category: string; filter_group: string; order: number }[]): string {
  if (!category || filterGroup) return filterGroup
  const same = others
    .filter((o) => o.filter_group !== '' && o.category.toLowerCase() === category.toLowerCase())
    .sort((a, b) => a.order - b.order)[0]
  return same ? same.filter_group : slugify(category).slice(0, 40)
}

/** The password rule of the form: Access = Password needs a password (new, or one already stored). */
export function passwordProblem(v: { access?: string; new_password?: string; clear_password?: boolean }, existingHash: string): string {
  if (v.access === 'password' && !v.new_password && !v.clear_password && !existingHash) return 'Set a password, or switch Access back to Public.'
  return ''
}

/** The "Page status" line shown on the project form. */
export function pageStatus(enabledBlocks: number, p: { tagline: string; my_role: string; metrics: string; decisions: string }) {
  const missing = ([['tagline', p.tagline], ['role', p.my_role], ['metrics', p.metrics], ['decisions', p.decisions]] as const).filter(([, v]) => !v).map(([l]) => l)
  if (enabledBlocks >= 3 && !missing.length) return 'Ready to publish.'
  const parts = [...(enabledBlocks < 3 ? [`only ${enabledBlocks} content block(s)`] : []), ...missing.map((m) => `no ${m}`)]
  return 'Not ready: ' + parts.join(', ') + '.'
}

/** The bulk actions of the project list. */
export const BULK_ACTIONS: Record<string, { label: string; set: Record<string, any> }> = {
  publish: { label: 'Publish selected', set: { is_published: true } },
  hide: { label: 'Hide selected (unpublish)', set: { is_published: false } },
  make_public: { label: 'Make selected public', set: { access: 'public' } },
}
