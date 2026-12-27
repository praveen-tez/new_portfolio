// The admin's resource definitions: which tables the admin edits, which fields each has, labels, help texts, choices and defaults.
// This file holds plain data only (no server imports), so the browser can use the same types.
// To add a new editable table: add an entry to `resources` below and its drizzle table to server/admin/registry.ts.

export type FieldType =
  | 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'color' | 'image'
  | 'url' | 'slug' | 'icon' | 'email' | 'date' | 'password'

export interface FieldDef {
  name: string
  label?: string
  type?: FieldType
  help?: string
  required?: boolean
  max?: number
  min?: number
  default?: string | number | boolean | null
  choices?: [string, string][]
  choicesFrom?: string
  nullable?: boolean
  unique?: boolean
  slugFrom?: string
  upload?: string
  rows?: number
  placeholder?: string
  readonly?: boolean
  wide?: boolean
  rail?: boolean
}

export interface Fieldset {
  title?: string
  description?: string
  collapse?: boolean
  rows: string[][]
}

export interface InlineDef {
  key: string          // property name in the JSON, e.g. 'blocks'
  resource: string     // the child resource (its table has the foreign key)
  fk: string           // foreign-key column on the child, e.g. 'page_id'
  name: string         // singular title, e.g. 'Content block'
  plural: string       // plural title, e.g. 'Content blocks'
}

export interface BulkAction { key: string; label: string; set: Record<string, unknown> }

export interface ResourceDef {
  key: string
  model: string
  name: string
  plural: string
  place: 'pages' | 'projects' | 'messages' | 'global'
  help?: string
  icon?: string
  fields: FieldDef[]
  fieldsets?: Fieldset[]
  /** How a row is called in messages and confirm boxes, e.g. '{value} {label}'. */
  labelTemplate: string
  labelMax?: number
  list: {
    columns: string[]
    /** Image fields to show as a picture next to the first column (first one with a value wins; "<name>_url" is the fallback). */
    thumb?: string[]
    /** Shape of that picture: round for people, wide for logos, square otherwise. */
    thumbShape?: 'avatar' | 'logo' | 'square'
    /** A field shown, shortened, under the first column's text. */
    sub?: string
    editable?: string[]
    filters?: string[]
    search?: string[]
    ordering?: string[]          // e.g. ['order', 'id'] or ['-published_on']
    draggable?: boolean          // rows can be dragged (needs an 'order' field)
    groupBy?: string
    tools?: { label: string; to: string; icon?: string; menu?: { label: string; to: string; icon?: string; hint?: string }[] }[]
  }
  singleton?: boolean
  noAdd?: boolean
  noDelete?: boolean
  actions?: BulkAction[]
  inlines?: InlineDef[]
  /** "View on site" link on the edit page, e.g. '/blog/{slug}/'. */
  viewUrl?: string
  /** Skip the "Save your changes?" question (used for the media library and users). */
  noConfirm?: boolean
  /** An inline-only resource is not shown in the menus and has no pages of its own. */
  inlineOnly?: boolean
  /** Fieldsets used when this resource is edited as an inline. */
  inlineFieldsets?: Fieldset[]
}

// ---------------------------------------------------------------- shared pieces

const order = (extra: Partial<FieldDef> = {}): FieldDef => ({ name: 'order', type: 'number', default: 0, ...extra })
const enabled = (extra: Partial<FieldDef> = {}): FieldDef => ({ name: 'enabled', type: 'bool', default: true, ...extra })

/** Icon + picture fields shared by navigation and social links (the previous site IconFields). */
const iconFields = (): FieldDef[] => [
  { name: 'icon_class', label: 'Icon class', type: 'icon', max: 100, default: '',
    help: "Icon font class, e.g. 'bx bx-home' (Boxicons) or 'fa-brands fa-linkedin' (Font Awesome). Pick from the suggestions." },
  { name: 'icon_image', label: 'Icon image', type: 'image', upload: 'icons', help: 'Or upload your own icon (SVG/PNG/WebP).' },
  { name: 'icon_image_url', label: 'Icon image url', type: 'text', max: 300, default: '', help: 'Or an existing image path/URL.' },
]

const PAGE_MENUS: [string, string][] = [['', 'Not in a menu'], ['header', 'Top menu'], ['footer', 'Footer'], ['legal', 'Legal links at the bottom']]
const NAV_LOCATIONS: [string, string][] = [['header', 'Top navigation'], ['footer', 'Footer links'], ['legal', 'Footer legal links']]
const SECTION_KEYS: [string, string][] = [
  ['hero', 'Hero'], ['stats', 'Impact stats'], ['work', 'Featured projects'], ['ticker', 'Skills tape'],
  ['values', 'Core values (flip cards)'], ['clients', 'Client logos'], ['testimonials', 'Testimonials'], ['cta', 'Closing call to action'],
]
const PRODUCT_STATUS: [string, string][] = [['live', 'Live'], ['beta', 'Beta'], ['building', 'In development'], ['archived', 'Archived']]
const PRODUCT_KIND: [string, string][] = [['web', 'Web app'], ['mobile', 'Mobile app'], ['tool', 'Tool / Plugin'], ['other', 'Other']]
export const BLOCK_TYPES: [string, string][] = [
  ['text', 'Text section (heading + rich text)'], ['image', 'Image with caption'], ['gallery', 'Image gallery'], ['kpis', 'KPI / metric cards'],
  ['cards', 'Learning / insight cards'], ['personas', 'User personas'], ['table', 'Comparison table (two or more columns)'], ['compare', 'Before / after slider'],
  ['quote', 'Quote / callout'], ['embed', 'Embed (Figma, YouTube, Loom)'], ['button', 'Button link'], ['html', 'Raw HTML (advanced / imported)'],
]
export const BLOCK_STAGES: [string, string][] = [
  ['briefing', 'Case briefing'], ['evidence', 'Evidence collection'], ['problem', 'Problem identification'], ['analysis', 'Forensic analysis'],
  ['findings', 'Investigation findings'], ['strategy', 'Hypothesis and design strategy'], ['solution', 'Solution reconstruction'],
  ['validation', 'Prototyping and validation'], ['report', 'Final investigation report'], ['outcomes', 'Outcomes and learnings'],
]
const TIMELINE_KINDS: [string, string][] = [['experience', 'Experience'], ['education', 'Education'], ['certification', 'Certification']]
const TICKER_STYLES: [string, string][] = [['primary', 'Green tape'], ['secondary', 'Yellow tape']]

/** Lists of suggestions for the icon picker (the previous site ICON_SUGGESTIONS). */
export const ICON_SUGGESTIONS = [
  'bx bx-home', 'bx bx-briefcase', 'bx bx-user', 'bx bx-envelope', 'bx bx-file', 'bx bx-book', 'bx bx-link', 'bx bx-menu',
  'bx bx-phone', 'bx bx-lock-alt', 'bx bx-star', 'bx bx-heart', 'bx bx-code-alt', 'bx bx-palette', 'bx bx-bulb',
  'bxl bxl-linkedin', 'bxl bxl-instagram', 'bxl bxl-behance', 'bxl bxl-dribbble', 'bxl bxl-github', 'bxl bxl-twitter',
  'bxl bxl-youtube', 'bxl bxl-medium', 'bxl bxl-whatsapp', 'bxl bxl-figma',
  'fa-solid fa-house', 'fa-solid fa-briefcase', 'fa-solid fa-envelope', 'fa-solid fa-file-pdf', 'fa-solid fa-lock',
  'fa-brands fa-linkedin', 'fa-brands fa-instagram', 'fa-brands fa-behance', 'fa-brands fa-dribbble', 'fa-brands fa-github',
  'fa-brands fa-x-twitter', 'fa-brands fa-figma', 'fa-brands fa-medium',
]

// ---------------------------------------------------------------- the resources

const defs: ResourceDef[] = [
  {
    key: 'mobilenavigationlink', model: 'MobileNavigationLink', name: 'Mobile Menu', plural: 'Mobile Menus', place: 'global', icon: 'icon-smartphone',
    help: 'The extra links shown in the phone menu.',
    labelTemplate: '{name}',
    fields: [
      { name: 'name', type: 'text', max: 50, required: true },
      { name: 'url', label: 'Url', type: 'text', max: 200, required: true, help: 'e.g. /works/ or https://...' },
      { name: 'icon_class', label: 'Icon class', type: 'text', max: 50, default: 'bx bx-link', required: true, help: 'e.g. bx bx-home' },
      order(),
      { name: 'is_active', label: 'Is active', type: 'bool', default: true },
    ],
    list: { columns: ['name', 'url', 'icon_class', 'order', 'is_active'], editable: ['order', 'is_active'], search: ['name'], ordering: ['order'] },
  },
  {
    key: 'navitem', model: 'NavItem', name: 'Navigation link', plural: 'Navigation links', place: 'global', icon: 'icon-compass',
    help: 'The links in the top menu, the footer and the legal links at the bottom.',
    labelTemplate: '{location}: {label}',
    fields: [
      ...iconFields(),
      { name: 'label', type: 'text', max: 60, required: true },
      { name: 'url', type: 'text', max: 300, required: true, help: 'e.g. /works/ or https://...' },
      { name: 'location', type: 'select', choices: NAV_LOCATIONS, default: 'header', required: true },
      { name: 'open_in_new_tab', label: 'Open in new tab', type: 'bool', default: false },
      order(), enabled(),
    ],
    list: { columns: ['label', 'url', 'location', 'order', 'enabled'], editable: ['order', 'enabled'], filters: ['location'], ordering: ['location', 'order'] },
  },
  {
    key: 'sociallink', model: 'SocialLink', name: 'Social link', plural: 'Social links', place: 'global', icon: 'icon-share-2',
    help: 'Your social media icons in the footer.',
    labelTemplate: '{name}',
    fields: [
      ...iconFields(),
      { name: 'name', type: 'text', max: 60, required: true, help: 'e.g. LinkedIn' },
      { name: 'url', type: 'url', max: 200, required: true },
      order(), enabled(),
    ],
    list: { columns: ['name', 'url', 'order', 'enabled'], editable: ['order', 'enabled'], ordering: ['order'] },
  },
  {
    key: 'sitesection', model: 'SiteSection', name: 'Homepage section', plural: 'Homepage sections', place: 'pages', icon: 'icon-layout-grid',
    help: 'The title, text and button of each block on the homepage. Switch a block off to hide it.',
    labelTemplate: '{key}',
    fields: [
      { name: 'key', type: 'select', choices: SECTION_KEYS, required: true, unique: true, default: 'hero' },
      enabled({ help: 'Untick to hide this section on the homepage.' }),
      order({ help: 'Lower numbers appear first.' }),
      { name: 'heading', type: 'text', max: 200, default: '' },
      { name: 'description', type: 'textarea', default: '' },
      { name: 'button_label', label: 'Button label', type: 'text', max: 60, default: '' },
      { name: 'button_url', label: 'Button url', type: 'text', max: 300, default: '' },
    ],
    list: { columns: ['key', 'enabled', 'order', 'heading'], editable: ['enabled', 'order'], ordering: ['order'], draggable: true },
  },
  {
    key: 'stat', model: 'Stat', name: 'Impact stat', plural: 'Impact stats', place: 'pages', icon: 'icon-chart-no-axes-column',
    help: 'The big numbers (like "10M+ users") on the homepage and About page.',
    labelTemplate: '{value} {label}',
    fields: [
      { name: 'value', type: 'text', max: 20, required: true, help: 'e.g. 10M+' },
      { name: 'label', type: 'text', max: 60, required: true },
      order(), enabled(),
    ],
    list: { columns: ['value', 'label', 'order', 'enabled'], editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
  },
  {
    key: 'tickerline', model: 'TickerLine', name: 'Skills tape line', plural: 'Skills tape lines', place: 'pages', icon: 'icon-audio-lines',
    help: 'The scrolling lines of skills on the homepage. Separate items with the | sign.',
    labelTemplate: '{text}', labelMax: 40,
    fields: [
      { name: 'text', type: 'text', max: 300, required: true, help: 'Use | to separate skills. Shown in the scrolling tape.' },
      { name: 'style', type: 'select', choices: TICKER_STYLES, default: 'primary', required: true },
      order(), enabled(),
    ],
    list: { columns: ['text', 'style', 'order', 'enabled'], editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
  },
  {
    key: 'valuecard', model: 'ValueCard', name: 'Core value card', plural: 'Core value cards', place: 'pages', icon: 'icon-copy',
    help: 'The cards that explain how you work, shown on the homepage.',
    labelTemplate: '{title}',
    fields: [
      { name: 'title', type: 'text', max: 80, required: true, help: "Shown to screen readers and in admin, e.g. 'Project Driver'." },
      { name: 'tagline', type: 'text', max: 160, default: '', help: "The line printed on the card, e.g. 'If I start it, I deliver it.'" },
      { name: 'front_image', label: 'Front image', type: 'image', upload: 'values' },
      { name: 'front_image_url', label: 'Front image url', type: 'text', max: 300, default: '/assets/svgs/cards/card_front.png' },
      { name: 'back_image', label: 'Back image', type: 'image', upload: 'values', help: 'The face that shows your value. Upload or use the path below.' },
      { name: 'back_image_url', label: 'Back image url', type: 'text', max: 300, default: '' },
      order(), enabled(),
    ],
    list: { columns: ['title', 'tagline', 'order', 'enabled'], thumb: ['back_image', 'back_image_url', 'front_image', 'front_image_url'], thumbShape: 'square', editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
  },
  {
    key: 'clientlogo', model: 'ClientLogo', name: 'Client logo', plural: 'Client logos', place: 'pages', icon: 'icon-building-2',
    help: 'The company logos shown as "clients I worked with".',
    labelTemplate: '{name}',
    fields: [
      { name: 'name', type: 'text', max: 100, required: true },
      { name: 'image', type: 'image', upload: 'logos' },
      { name: 'image_url', label: 'Image url', type: 'text', max: 300, default: '' },
      { name: 'link', type: 'url', max: 200, default: '' },
      order(), enabled(),
    ],
    list: { columns: ['name', 'link', 'order', 'enabled'], thumb: ['image', 'image_url'], thumbShape: 'logo', editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
  },
  {
    key: 'testimonial', model: 'Testimonial', name: 'Testimonial', plural: 'Testimonials', place: 'pages', icon: 'icon-quote',
    help: 'Quotes from people you worked with, shown on the homepage.',
    labelTemplate: '{name}',
    fields: [
      { name: 'quote', type: 'textarea', required: true },
      { name: 'name', type: 'text', max: 100, required: true },
      { name: 'role', label: 'Designation', type: 'text', max: 160, default: '' },
      { name: 'photo', type: 'image', upload: 'testimonials' },
      { name: 'photo_url', label: 'Photo url', type: 'text', max: 300, default: '' },
      order(), enabled(),
    ],
    list: { columns: ['name', 'role', 'quote', 'order', 'enabled'], thumb: ['photo', 'photo_url'], thumbShape: 'avatar', editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
  },
  {
    key: 'boardgroup', model: 'BoardGroup', name: 'Board group', plural: 'Board groups', place: 'global', icon: 'icon-workflow',
    help: 'The lines of work on the homepage board (Government, Farming...). Say which project categories belong to each.',
    labelTemplate: '{name}',
    fields: [
      { name: 'name', type: 'text', max: 60, required: true },
      { name: 'categories', type: 'text', max: 300, default: '',
        help: 'Project categories that belong here, separated by commas, e.g. GovTech, Smart City. Leave empty to collect every category that no other group claims.' },
      order(), enabled(),
    ],
    list: { columns: ['name', 'categories', 'order', 'enabled'], editable: ['order', 'enabled'], ordering: ['order', 'id'], draggable: true },
  },
  {
    key: 'product', model: 'Product', name: 'Product', plural: 'Products', place: 'pages', icon: 'icon-package',
    help: 'The products and experiments on the Products page.',
    labelTemplate: '{name}',
    fields: [
      { name: 'name', type: 'text', max: 100, required: true },
      { name: 'slug', type: 'slug', max: 100, required: true, unique: true, slugFrom: 'name' },
      { name: 'tagline', type: 'text', max: 200, required: true, help: 'One line: what it does' },
      { name: 'objective', type: 'text', max: 240, default: '', help: 'What question or problem this experiment explores, in one sentence.' },
      { name: 'description', type: 'textarea', default: '', help: 'Short paragraph about the product, why you built it, who it is for' },
      { name: 'kind', type: 'select', choices: PRODUCT_KIND, default: 'web', required: true },
      { name: 'status', type: 'select', choices: PRODUCT_STATUS, default: 'live', required: true },
      { name: 'image_url', label: 'Image url', type: 'text', max: 255, default: '', help: 'Screenshot/cover, e.g. /assets/products/foo.webp' },
      { name: 'icon_url', label: 'Icon url', type: 'text', max: 255, default: '', help: 'Optional app icon / logo' },
      { name: 'tech', type: 'text', max: 200, default: '', help: 'Comma separated, e.g. Nuxt, React, Figma' },
      { name: 'live_url', label: 'Live url', type: 'url', max: 200, default: '', help: 'Live site / app link' },
      { name: 'store_url', label: 'Store url', type: 'url', max: 200, default: '', help: 'Play Store / App Store link' },
      { name: 'source_url', label: 'Source url', type: 'url', max: 200, default: '', help: 'GitHub link' },
      { name: 'case_study_id', label: 'Case study', type: 'select', choicesFrom: 'casestudy', nullable: true, help: 'Optional: link to the related case study' },
      { name: 'featured', type: 'bool', default: false },
      enabled(), order(),
    ],
    list: { columns: ['name', 'tagline', 'kind', 'status', 'featured', 'enabled', 'order'], thumb: ['icon_url', 'image_url'], thumbShape: 'square', editable: ['status', 'featured', 'enabled', 'order'], filters: ['kind', 'status'], search: ['name', 'tagline'], ordering: ['order', 'name'] },
  },
  {
    key: 'page', model: 'Page', name: 'Page', plural: 'Pages', place: 'pages', icon: 'icon-file-text',
    help: 'Extra pages such as Privacy Policy. Add one, and it can put its own link in a menu.',
    labelTemplate: '{title}',
    fields: [
      { name: 'title', type: 'text', max: 200, required: true, help: 'Page title in the admin' },
      { name: 'slug', type: 'slug', max: 200, required: true, unique: true, slugFrom: 'title', help: "URL slug, e.g. 'about'" },
      { name: 'heading', type: 'text', max: 200, nullable: true, help: "Main heading on the page, e.g. 'Hello I am...'" },
      { name: 'profile_image_url', label: 'Profile image url', type: 'text', max: 255, nullable: true, help: 'Optional profile/hero image URL, e.g. /assets/mine/raw.webp' },
      { name: 'content', type: 'textarea', required: true, help: 'Plain text. New lines become paragraphs.' },
      { name: 'quote', type: 'textarea', nullable: true, help: 'Optional quote at the bottom of the page' },
      { name: 'is_published', label: 'Is published', type: 'bool', default: true, help: "Off = the page returns 'not found'." },
      { name: 'menu', label: 'Show a link in', type: 'select', choices: PAGE_MENUS, default: '', help: 'Adds a link to this page without creating a navigation link by hand.' },
    ],
    list: { columns: ['title', 'slug', 'menu', 'is_published'], editable: ['menu', 'is_published'], search: ['title'], ordering: ['id'] },
    inlines: [{ key: 'blocks', resource: 'contentblock', fk: 'page_id', name: 'Content block', plural: 'Content blocks' }],
  },
  {
    // Only used as an inline of a Page (and by Track D for case studies).
    key: 'contentblock', model: 'ContentBlock', name: 'Content block', plural: 'Content blocks', place: 'pages', inlineOnly: true,
    labelTemplate: '{block_type}: {nav_label|heading|id}',
    fields: [
      order({ help: 'Lower numbers appear first.' }),
      enabled({ help: 'Untick to hide this block without deleting it.' }),
      { name: 'block_type', label: 'Block type', type: 'select', choices: BLOCK_TYPES, default: 'text', required: true },
      { name: 'stage', type: 'select', choices: [['', '---------'], ...BLOCK_STAGES], default: '',
        help: 'Which stage of the investigation report this block belongs to. Blocks with no stage continue the previous one.' },
      { name: 'nav_label', label: 'Nav label', type: 'text', max: 80, default: '', help: 'Starts a NEW section and adds this label to the side navigation. Leave empty to continue the previous section.' },
      { name: 'anchor', type: 'slug', max: 80, default: '', help: "Optional URL anchor for the section, e.g. 'research'. Auto-made from the side-nav label if empty." },
      { name: 'heading', type: 'text', max: 200, default: '', help: 'Heading shown above the content.' },
      { name: 'body', type: 'textarea', default: '', rows: 8,
        help: "Text. Blank line = new paragraph. HTML such as &lt;b&gt;, &lt;ul&gt;, &lt;a&gt; is allowed. For 'Raw HTML' blocks this is the whole content." },
      { name: 'image', type: 'image', upload: 'casestudies' },
      { name: 'image_url', label: 'Image url', type: 'text', max: 300, default: '', help: 'Path/URL if you are not uploading, e.g. /assets/projects/...' },
      { name: 'image2', type: 'image', upload: 'casestudies', help: "'After' image for before/after sliders." },
      { name: 'image2_url', label: 'Image2 url', type: 'text', max: 300, default: '' },
      { name: 'caption', type: 'text', max: 300, default: '' },
      { name: 'items', type: 'textarea', default: '',
        help: 'One item per line. KPIs: Title | Text | #colour(optional). Cards: Title | Text. Personas use Role | Name | Situation | Goal | Friction | Design idea. Gallery: image path | caption. Table: first line = column titles, split by |.' },
      { name: 'link_label', label: 'Link label', type: 'text', max: 80, default: '' },
      { name: 'link_url', label: 'Link url', type: 'text', max: 500, default: '', help: 'Button link, or the embed URL.' },
    ],
    inlineFieldsets: [
      { rows: [['order', 'enabled', 'block_type', 'stage'], ['nav_label', 'anchor'], ['heading'], ['body']],
        description: "Stage = which of the ten investigation-report chapters this block sits in. Leave it empty to continue the previous block's stage. Chapters with no blocks are hidden automatically." },
      { title: 'Media, items and links', collapse: true, rows: [['image', 'image_url'], ['image2', 'image2_url'], ['caption'], ['items'], ['link_label', 'link_url']] },
    ],
    list: { columns: ['block_type', 'nav_label'], ordering: ['order', 'id'] },
  },
  {
    key: 'sitetext', model: 'SiteText', name: 'Site text', plural: 'Site texts (all page copy)', place: 'global', icon: 'icon-type',
    help: 'Every fixed sentence on the site: buttons, headings, labels. Search for the words you see on the page, then change them.',
    labelTemplate: '{group}: {label}',
    noAdd: true,
    fields: [
      { name: 'label', type: 'text', readonly: true, max: 150, help: 'Where this text appears.' },
      { name: 'group', type: 'text', readonly: true, max: 40 },
      { name: 'key', type: 'slug', readonly: true, max: 80, help: 'Internal name. Do not change.' },
      { name: 'value', label: 'Text', type: 'textarea', default: '', rows: 12, help: 'Plain text. Basic HTML such as &lt;b&gt; and &lt;br&gt; is allowed.' },
    ],
    list: { columns: ['label', 'group', 'value'], filters: ['group'], search: ['label', 'value'], ordering: ['group', 'label'], groupBy: 'group' },
  },
  {
    key: 'mediaasset', model: 'MediaAsset', name: 'Media file', plural: 'Media library', place: 'global', icon: 'icon-images',
    help: "Pictures you uploaded. Copy a picture's address into any \"picture\" box to use it.",
    labelTemplate: '{title}', noConfirm: true,
    fields: [
      { name: 'title', type: 'text', max: 150, required: true },
      { name: 'file', type: 'image', upload: 'library', required: true },
    ],
    list: { columns: ['title', 'file', 'copy_url', 'uploaded_at'], ordering: ['-uploaded_at'] },
  },
  {
    key: 'blogpost', model: 'BlogPost', name: 'Blog post', plural: 'Blog posts', place: 'pages', icon: 'icon-newspaper',
    help: 'Articles for the Blog page. Write one or import it from a link or a file, keep it as a draft, then publish it. Add its LinkedIn link so readers can join the discussion there.',
    labelTemplate: '{title}', viewUrl: '/blog/{slug}/',
    fields: [
      { name: 'title', type: 'text', max: 200, required: true },
      { name: 'slug', type: 'slug', max: 200, required: true, unique: true, slugFrom: 'title', help: 'The web address of the post, e.g. dark-patterns-in-ux' },
      { name: 'summary', type: 'text', max: 300, default: '', help: 'One or two sentences shown on the blog list and in search results.' },
      { name: 'body', type: 'textarea', required: true, rows: 14, help: 'Write in plain text. Leave an empty line between paragraphs. Start a line with ## to make a heading.' },
      { name: 'cover_image_url', label: 'Cover picture', type: 'text', max: 255, default: '', help: 'Optional. Shown at the top of the post.' },
      { name: 'tags', type: 'text', max: 200, default: '', help: 'Separate with commas, e.g. UX, Dark patterns' },
      { name: 'published_on', label: 'Published on', type: 'date', required: true },
      { name: 'is_published', label: 'Published', type: 'bool', default: false, help: 'Off = a draft that only you can see.' },
      { name: 'medium_url', label: 'Medium link', type: 'url', max: 200, default: '',
        help: 'If this post also lives on Medium, paste its link. Posts pulled in from Medium fill this by themselves.' },
      { name: 'linkedin_url', label: 'LinkedIn post link', type: 'url', max: 500, default: '',
        help: 'Paste the link of the LinkedIn post or article for this post. The blog page then shows "Discuss on LinkedIn". To send readers the other way, put this post\'s address in your LinkedIn post.' },
      { name: 'source_url', label: 'Imported from', type: 'url', max: 500, default: '', help: 'Filled in when the post was imported from a link. You can leave it as it is.' },
      { name: 'origin', label: 'Source', type: 'select', default: 'written', choices: [['written', 'Written here'], ['medium', 'Medium'], ['linkedin', 'LinkedIn'], ['file', 'Uploaded file'], ['link', 'Web link']], help: 'Where this post came from. Filled in by the importers.' },
    ],
    list: {
      columns: ['title', 'summary', 'origin', 'published_on', 'is_published'], thumb: ['cover_image_url'], thumbShape: 'square', editable: ['is_published'], filters: ['is_published', 'origin'],
      search: ['title', 'summary', 'tags'], ordering: ['-published_on', '-id'],
      tools: [{ label: 'Import', to: '/admin/blog-import/', icon: 'icon-download', menu: [
        { label: 'From a link', to: '/admin/blog-import/?way=link', icon: 'icon-link', hint: 'LinkedIn, Medium or any website' },
        { label: 'Upload a file', to: '/admin/blog-import/?way=file', icon: 'icon-upload', hint: 'Markdown, text or HTML' },
        { label: 'From social links', to: '/admin/blog-import/?way=medium', icon: 'icon-share-2', hint: 'Posts from your connected accounts' },
      ] }],
    },
  },
  {
    key: 'aboutprofile', model: 'AboutProfile', name: 'About: profile', plural: 'About: profile', place: 'pages', icon: 'icon-contact',
    help: 'Your photo and the introduction at the top of the About page.',
    labelTemplate: 'About profile',
    singleton: true, noDelete: true,
    fields: [
      { name: 'heading', type: 'text', max: 200, required: true, default: 'Hello 👋 <br> I am Teja Praveen Alamanda' },
      { name: 'photo', type: 'image', upload: 'about' },
      { name: 'photo_url', label: 'Photo url', type: 'text', max: 300, default: '/assets/mine/raw.webp' },
      { name: 'body', type: 'textarea', default: '', rows: 10, help: 'Blank line = new paragraph. &lt;b&gt;bold&lt;/b&gt; is allowed.' },
      { name: 'quote', type: 'textarea', default: '', help: 'Pull quote under the intro. Leave empty to hide.' },
    ],
    list: { columns: ['heading', 'body'], thumb: ['photo', 'photo_url'], thumbShape: 'avatar', ordering: ['id'] },
  },
  {
    key: 'aboutsection', model: 'AboutSection', name: 'About: section', plural: 'About: sections', place: 'pages', icon: 'icon-layers',
    help: 'The "what I work with" blocks on the About page, each with its own list.',
    labelTemplate: '{heading}',
    fields: [
      { name: 'heading', type: 'text', max: 120, required: true },
      { name: 'subtitle', type: 'text', max: 200, default: '' },
      order(), enabled(),
    ],
    list: { columns: ['heading', 'order', 'enabled'], editable: ['order', 'enabled'], ordering: ['order'], draggable: true },
    inlines: [{ key: 'activities', resource: 'aboutactivity', fk: 'section_id', name: 'Activity / image group', plural: 'Activity / image groups' }],
  },
  {
    key: 'aboutactivity', model: 'AboutActivity', name: 'Activity / image group', plural: 'Activity / image groups', place: 'pages', inlineOnly: true,
    labelTemplate: '{title}',
    fields: [
      { name: 'title', type: 'text', max: 120, default: '' },
      { name: 'body', type: 'textarea', default: '', help: 'Blank line = new paragraph.' },
      { name: 'images', type: 'textarea', default: '', help: 'One image per line: /path/to/image.png | alt text. Uploads: add the file in Media library and paste its URL.' },
      order(), enabled(),
    ],
    inlineFieldsets: [{ rows: [['title'], ['body'], ['images'], ['order'], ['enabled']] }],
    list: { columns: ['title'], ordering: ['order'] },
  },
  {
    key: 'timelineentry', model: 'TimelineEntry', name: 'About: timeline entry', plural: 'About: timeline (experience, education, certifications)', place: 'pages', icon: 'icon-git-commit-vertical',
    labelTemplate: '{kind}: {title}',
    fields: [
      { name: 'kind', type: 'select', choices: TIMELINE_KINDS, default: 'experience', required: true },
      { name: 'title', type: 'text', max: 160, required: true, help: 'Role, degree or certificate name.' },
      { name: 'organisation', type: 'text', max: 160, default: '' },
      { name: 'period', type: 'text', max: 60, default: '', help: "e.g. '2021 to 2024'. Leave empty if unknown." },
      { name: 'description', type: 'textarea', default: '', help: 'One or two sentences. Blank line = new paragraph.' },
      order({ help: 'Lower numbers first.' }), enabled(),
    ],
    fieldsets: [{
      rows: [['kind'], ['title'], ['organisation'], ['period'], ['description'], ['order'], ['enabled']],
      description: 'The About page has Experience, Education and Certifications sections. Each one appears only after you add at least one entry here, so an empty list is fine. '
        + 'Add real facts only: the role, degree or certificate name, the organisation, and the period if you know it. '
        + 'Experience entries with a description open and close on the page. Lower order numbers show first.',
    }],
    list: { columns: ['title', 'kind', 'organisation', 'period', 'order', 'enabled'], editable: ['order', 'enabled'], filters: ['kind', 'enabled'], ordering: ['kind', 'order', 'id'] },
  },
  {
    key: 'user', model: 'User', name: 'User', plural: 'Users', place: 'global', icon: 'icon-user',
    help: 'Who can sign in to this admin.',
    labelTemplate: '{username}', noConfirm: true,
    fields: [
      { name: 'username', type: 'text', max: 150, required: true, unique: true, help: 'Letters, digits and @/./+/-/_ only.' },
      { name: 'password', label: 'Password', type: 'password', max: 128, help: 'At least 8 characters. When editing, leave it empty to keep the current password.' },
      { name: 'first_name', label: 'First name', type: 'text', max: 150, default: '' },
      { name: 'last_name', label: 'Last name', type: 'text', max: 150, default: '' },
      { name: 'email', label: 'Email address', type: 'email', max: 254, default: '' },
      { name: 'is_active', label: 'Active', type: 'bool', default: true, help: 'Untick instead of deleting an account. Inactive users cannot sign in.' },
      { name: 'is_staff', label: 'Staff status', type: 'bool', default: true, help: 'Can sign in to this admin.' },
      { name: 'is_superuser', label: 'Superuser status', type: 'bool', default: true },
    ],
    fieldsets: [
      { rows: [['username'], ['password']] },
      { title: 'Personal info', rows: [['first_name', 'last_name'], ['email']] },
      { title: 'Permissions', rows: [['is_active'], ['is_staff'], ['is_superuser']] },
    ],
    list: { columns: ['username', 'email', 'first_name', 'last_name', 'is_staff'], search: ['username', 'first_name', 'last_name', 'email'], ordering: ['username'] },
  },
]

export const resources: Record<string, ResourceDef> = Object.fromEntries(defs.map((d) => [d.key, d]))

/** One link in the admin sidebar (also used by the Cmd+K palette). The Messages badge is added by /api/admin/me. */
export interface AdminMenuEntry {
  key: string
  name: string
  hint: string
  icon: string
  to: string
  /** Sidebar group title; groups appear in the order they first show up here. */
  group: string
  /** Other URL prefixes that belong to this entry (it is highlighted on them). */
  match?: string[]
  /** "New ..." action for the command palette. */
  create?: { label: string; to: string }
}

/** The sidebar, in order. Every resource is a direct link. */
export const ADMIN_MENU: AdminMenuEntry[] = [
  { key: 'dashboard', name: 'Dashboard', hint: 'How your site is doing', icon: 'icon-gauge', to: '/admin/', group: 'Overview' },
  { key: 'projects', name: 'Projects', hint: 'Case studies shown on Works', icon: 'icon-folder-kanban', to: '/admin/projects/', group: 'Main content', create: { label: 'New project', to: '/admin/projects/new/' } },
  { key: 'blogpost', name: 'Blog posts', hint: 'Articles for the blog', icon: 'icon-newspaper', to: '/admin/r/blogpost/', group: 'Main content', match: ['/admin/blog-import/'], create: { label: 'New blog post', to: '/admin/r/blogpost/new/' } },
  { key: 'product', name: 'Products', hint: 'Products and experiments', icon: 'icon-package', to: '/admin/r/product/', group: 'Main content', create: { label: 'New product', to: '/admin/r/product/new/' } },
  { key: 'resume', name: 'Resume', hint: 'Edit it like a document', icon: 'icon-briefcase', to: '/admin/resume/', group: 'Main content' },
  { key: 'home', name: 'Homepage', hint: 'Sections, stats, skills, values, logos, testimonials', icon: 'icon-house', to: '/admin/pages/home/', group: 'Pages', match: ['/admin/r/sitesection/', '/admin/r/stat/', '/admin/r/tickerline/', '/admin/r/valuecard/', '/admin/r/clientlogo/', '/admin/r/testimonial/'] },
  { key: 'about', name: 'About page', hint: 'Your story, photo, skills and timeline', icon: 'icon-contact', to: '/admin/pages/about/', group: 'Pages', match: ['/admin/r/aboutprofile/', '/admin/r/aboutsection/', '/admin/r/aboutactivity/', '/admin/r/timelineentry/'] },
  { key: 'contact-page', name: 'Contact page', hint: 'Form wording, details, thank-you page', icon: 'icon-mail', to: '/admin/pages/edit/contact/', group: 'Pages' },
  { key: 'pages', name: 'All pages', hint: 'Every page, and pages you add yourself', icon: 'icon-file-text', to: '/admin/pages/', group: 'Pages', match: ['/admin/r/page/', '/admin/pages/edit/', '/admin/r/boardgroup/'], create: { label: 'New page', to: '/admin/r/page/new/' } },
  { key: 'navitem', name: 'Navigation', hint: 'Links in the top menu and footer', icon: 'icon-compass', to: '/admin/r/navitem/', group: 'Site', create: { label: 'New navigation link', to: '/admin/r/navitem/new/' } },
  { key: 'mobilenavigationlink', name: 'Mobile menu', hint: 'Extra links in the phone menu', icon: 'icon-smartphone', to: '/admin/r/mobilenavigationlink/', group: 'Site', create: { label: 'New mobile menu link', to: '/admin/r/mobilenavigationlink/new/' } },
  { key: 'sociallink', name: 'Social links', hint: 'LinkedIn, Instagram and so on', icon: 'icon-share-2', to: '/admin/r/sociallink/', group: 'Site', create: { label: 'New social link', to: '/admin/r/sociallink/new/' } },
  { key: 'mediaasset', name: 'Media library', hint: 'Uploaded pictures and files', icon: 'icon-images', to: '/admin/r/mediaasset/', group: 'Site', create: { label: 'Upload media', to: '/admin/r/mediaasset/new/' } },
  { key: 'messages', name: 'Messages', hint: 'Who wrote to you', icon: 'icon-mail', to: '/admin/messages/', group: 'Audience' },
  { key: 'analytics', name: 'Analytics', hint: 'Visits, popular pages and where people come from', icon: 'icon-chart-line', to: '/admin/analytics/', group: 'Audience' },
  { key: 'global', name: 'Settings', hint: 'Identity, fonts, colors and alerts', icon: 'icon-settings', to: '/admin/settings/', group: 'Account' },
  { key: 'integrations', name: 'Integrations', hint: 'Google Analytics, WhatsApp, email and imports', icon: 'icon-plug', to: '/admin/integrations/', group: 'Account' },
  { key: 'user', name: 'Users', hint: 'Who can sign in to this studio', icon: 'icon-users', to: '/admin/r/user/', group: 'Account', create: { label: 'New user', to: '/admin/r/user/new/' } },
]

/** Breadcrumb parent of a resource's list (the previous site studio_parent): Pages or Settings, otherwise none. */
/** Products and blog posts are main items of their own in the side menu, so they have no parent screen. */
const TOP_LEVEL = ['product', 'blogpost']
export function parentOf(def: Pick<ResourceDef, 'place'> & { key?: string }): { label: string; to: string } | null {
  if (def.key && TOP_LEVEL.includes(def.key)) return null
  if (def.place === 'pages') return { label: 'Pages', to: '/admin/pages/' }
  if (def.place === 'global') return { label: 'Settings', to: '/admin/settings/' }
  return null
}

/** Which side-menu item a URL belongs to. */
export function placeForPath(path: string): string {
  const parts = path.split('/').filter(Boolean)
  if (parts[0] !== 'admin') return ''
  if (parts.length === 1) return 'dashboard'
  if (parts[1] === 'r') return resources[parts[2] || '']?.place ?? ''
  if (parts[1] === 'settings') return 'global'
  if (parts[1] === 'blog-import') return 'pages'
  if (parts[1] === 'integrations') return 'integrations'
  if (parts[1] === 'resume') return 'resume'
  return ['pages', 'projects', 'messages', 'analytics'].includes(parts[1]!) ? parts[1]! : ''
}
