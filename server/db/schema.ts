// Database schema (Drizzle ORM). Column names match the previous tables, so the data imports 1:1.
// Booleans are stored as 0/1, dates as ISO text, uploaded images as a path inside media/.
import { sqliteTable, integer, text, real, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const aboutActivity = sqliteTable('aboutactivity', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(""),
  body: text('body').notNull().default(''),
  images: text('images').notNull().default(''),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  section_id: text('section_id').notNull().default(''),
})

export const aboutProfile = sqliteTable('aboutprofile', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  heading: text('heading').notNull().default("Hello 👋 <br> I am Teja Praveen Alamanda"),
  photo: text('photo'),
  photo_url: text('photo_url').notNull().default("/assets/mine/raw.webp"),
  body: text('body').notNull().default(''),
  quote: text('quote').notNull().default(''),
})

export const aboutSection = sqliteTable('aboutsection', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  heading: text('heading').notNull().default(''),
  subtitle: text('subtitle').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const blogPost = sqliteTable('blogpost', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(''),
  slug: text('slug').notNull().default(''),
  summary: text('summary').notNull().default(""),
  body: text('body').notNull().default(''),
  cover_image_url: text('cover_image_url').notNull().default(""),
  tags: text('tags').notNull().default(""),
  medium_url: text('medium_url').notNull().default(""),
  linkedin_url: text('linkedin_url').notNull().default(""),
  source_url: text('source_url').notNull().default(""),
  origin: text('origin').notNull().default('written'), // where the post came from: written, medium, linkedin, file, link
  published_on: text('published_on').notNull().default(''),
  is_published: integer('is_published', { mode: 'boolean' }).notNull().default(false),
})

export const boardGroup = sqliteTable('boardgroup', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  categories: text('categories').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const caseStudy = sqliteTable('casestudy', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(''),
  slug: text('slug').notNull().default(''),
  card_description: text('card_description').notNull().default(''),
  card_theme_class: text('card_theme_class').notNull().default(''),
  website_link: text('website_link'),
  is_published: integer('is_published', { mode: 'boolean' }).notNull().default(true),
  order: integer('order').notNull().default(0),
  approach_and_ia: text('approach_and_ia'),
  challenges: text('challenges'),
  conclusion_and_learnings: text('conclusion_and_learnings'),
  goals: text('goals'),
  overview: text('overview'),
  problem_statement: text('problem_statement'),
  prototype_link: text('prototype_link'),
  research: text('research'),
  role_and_timeline: text('role_and_timeline'),
  testing_and_impact: text('testing_and_impact'),
  visual_design: text('visual_design'),
  wireframes: text('wireframes'),
  approach_image_url: text('approach_image_url'),
  card_image_url: text('card_image_url'),
  cover_image_url: text('cover_image_url'),
  research_image_url: text('research_image_url'),
  visual_design_image_url: text('visual_design_image_url'),
  wireframes_image_url: text('wireframes_image_url'),
  accessibility_notes: text('accessibility_notes').notNull().default(""),
  decisions: text('decisions').notNull().default(""),
  metrics: text('metrics').notNull().default(""),
  my_role: text('my_role').notNull().default(""),
  platform: text('platform').notNull().default(""),
  reflection: text('reflection').notNull().default(""),
  tagline: text('tagline').notNull().default(""),
  team: text('team').notNull().default(""),
  timeline: text('timeline').notNull().default(""),
  tools: text('tools').notNull().default(""),
  access: text('access').notNull().default("public"),
  card_image: text('card_image'),
  category: text('category').notNull().default(""),
  cover_image: text('cover_image'),
  external_url: text('external_url').notNull().default(""),
  legacy_url: text('legacy_url').notNull().default(""),
  password_hash: text('password_hash').notNull().default(""),
  show_on_home: integer('show_on_home', { mode: 'boolean' }).notNull().default(true),
  show_on_works: integer('show_on_works', { mode: 'boolean' }).notNull().default(true),
  use_legacy_page: integer('use_legacy_page', { mode: 'boolean' }).notNull().default(false),
  works_description: text('works_description').notNull().default(""),
  works_gradient: text('works_gradient').notNull().default(""),
  works_image: text('works_image'),
  works_image_url: text('works_image_url').notNull().default(""),
  filter_group: text('filter_group').notNull().default(""),
  works_order: integer('works_order').notNull().default(0),
  works_title: text('works_title').notNull().default(""),
  page_title: text('page_title').notNull().default(""),
  show_on_board: integer('show_on_board', { mode: 'boolean' }).notNull().default(true),
})

export const clientLogo = sqliteTable('clientlogo', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  image: text('image'),
  image_url: text('image_url').notNull().default(""),
  link: text('link').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const contactMessage = sqliteTable('contactmessage', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(""),
  message: text('message').notNull().default(''),
  created_at: text('created_at').notNull(),
  is_read: integer('is_read', { mode: 'boolean' }).notNull().default(false),
})

export const contentBlock = sqliteTable('contentblock', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  block_type: text('block_type').notNull().default("text"),
  nav_label: text('nav_label').notNull().default(""),
  heading: text('heading').notNull().default(""),
  body: text('body').notNull().default(""),
  image: text('image'),
  image_url: text('image_url').notNull().default(""),
  image2: text('image2'),
  image2_url: text('image2_url').notNull().default(""),
  caption: text('caption').notNull().default(""),
  items: text('items').notNull().default(""),
  link_label: text('link_label').notNull().default(""),
  link_url: text('link_url').notNull().default(""),
  case_study_id: text('case_study_id'),
  page_id: text('page_id'),
  anchor: text('anchor').notNull().default(""),
  stage: text('stage').notNull().default(""),
})

export const mediaAsset = sqliteTable('mediaasset', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(''),
  file: text('file').notNull().default(''),
  uploaded_at: text('uploaded_at').notNull(),
})

export const mobileNavigationLink = sqliteTable('mobilenavigationlink', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  url: text('url').notNull().default(''),
  icon_class: text('icon_class').notNull().default("bx bx-link"),
  order: integer('order').notNull().default(0),
  is_active: integer('is_active', { mode: 'boolean' }).notNull().default(true),
})

export const navItem = sqliteTable('navitem', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  icon_class: text('icon_class').notNull().default(""),
  icon_image: text('icon_image'),
  icon_image_url: text('icon_image_url').notNull().default(""),
  label: text('label').notNull().default(''),
  url: text('url').notNull().default(''),
  location: text('location').notNull().default("header"),
  open_in_new_tab: integer('open_in_new_tab', { mode: 'boolean' }).notNull().default(false),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const page = sqliteTable('page', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(''),
  slug: text('slug').notNull().default(''),
  heading: text('heading'),
  content: text('content').notNull().default(''),
  quote: text('quote'),
  profile_image_url: text('profile_image_url'),
  is_published: integer('is_published', { mode: 'boolean' }).notNull().default(true),
  menu: text('menu').notNull().default(""),
})

export const pageView = sqliteTable('pageview', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull().default(''),
  path: text('path').notNull().default(''),
  source: text('source').notNull().default(""),
  device: text('device').notNull().default("desktop"),
  views: integer('views').notNull().default(0),
}, (t) => [uniqueIndex('pageview_uniq').on(t.date, t.path, t.source, t.device)])

export const product = sqliteTable('product', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  slug: text('slug').notNull().default(''),
  tagline: text('tagline').notNull().default(''),
  description: text('description').notNull().default(''),
  kind: text('kind').notNull().default("web"),
  status: text('status').notNull().default("live"),
  image_url: text('image_url').notNull().default(''),
  icon_url: text('icon_url').notNull().default(''),
  tech: text('tech').notNull().default(''),
  live_url: text('live_url').notNull().default(''),
  store_url: text('store_url').notNull().default(''),
  source_url: text('source_url').notNull().default(''),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  order: integer('order').notNull().default(0),
  case_study_id: text('case_study_id'),
  objective: text('objective').notNull().default(""),
})

export const siteSection = sqliteTable('sitesection', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().default(''),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  order: integer('order').notNull().default(0),
  heading: text('heading').notNull().default(""),
  description: text('description').notNull().default(""),
  button_label: text('button_label').notNull().default(""),
  button_url: text('button_url').notNull().default(""),
})

export const siteSettings = sqliteTable('sitesettings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  hero_title: text('hero_title').notNull().default("Hi, I’m Teja Alamanda"),
  hero_subtitle: text('hero_subtitle').notNull().default("Product Designer"),
  hero_description: text('hero_description').notNull().default("crafting intuitive, impactful digital experiences"),
  hero_company_name: text('hero_company_name').notNull().default("LDEV"),
  hero_company_url: text('hero_company_url').notNull().default("https://ldev.tech/"),
  hero_company_role: text('hero_company_role').notNull().default("leading end-to-end web and mobile design."),
  resume_url: text('resume_url').notNull().default("/assets/Teja_Alamanda_Product_Designer_Resume.pdf"),
  linkedin_url: text('linkedin_url').notNull().default("https://www.linkedin.com/in/praveen-tez/"),
  instagram_url: text('instagram_url').notNull().default("https://www.instagram.com/praveen_tezz/"),
  behance_url: text('behance_url').notNull().default("https://www.behance.net/mister_tej"),
  medium_url: text('medium_url').notNull().default(""),
  google_analytics_id: text('google_analytics_id').notNull().default("G-WPHQTTNLNE"),
  seo_title: text('seo_title').notNull().default("Teja Praveen Alamanda | Senior UX/UI & Product Designer Portfolio"),
  seo_description: text('seo_description').notNull().default("I am a Senior UX/UI & Product Designer focused on crafting human-centered digital experiences."),
  featured_projects_description: text('featured_projects_description').notNull().default("Every project reflects my process understanding user needs, solving problems strategically, and crafting intuitive designs that drive measurable outcomes."),
  featured_projects_title: text('featured_projects_title').notNull().default("Design That Delivers Real Impact"),
  footer_text: text('footer_text').notNull().default("Designed with passion, built with purpose."),
  stat_1_label: text('stat_1_label').notNull().default("Users Impacted"),
  stat_1_number: text('stat_1_number').notNull().default("10M+"),
  stat_2_label: text('stat_2_label').notNull().default("Industries Designed For"),
  stat_2_number: text('stat_2_number').notNull().default("12+"),
  stat_3_label: text('stat_3_label').notNull().default("Design Audits & Reviews"),
  stat_3_number: text('stat_3_number').notNull().default("21+"),
  stat_4_label: text('stat_4_label').notNull().default("Designers Mentored"),
  stat_4_number: text('stat_4_number').notNull().default("9+"),
  contact_email: text('contact_email').notNull().default("tejaalamanda331@gmail.com"),
  whatsapp_number: text('whatsapp_number').notNull().default(""),
  whatsapp_api_key: text('whatsapp_api_key').notNull().default(""),
  availability_text: text('availability_text').notNull().default(""),
  favicon_url: text('favicon_url').notNull().default("/assets/logos/TA Logo_Black.webp"),
  job_title: text('job_title').notNull().default("Senior Product Designer"),
  logo_url: text('logo_url').notNull().default("/assets/logos/TA Logo_White.webp"),
  seo_keywords: text('seo_keywords').notNull().default("Teja Praveen Alamanda, Teja Alamanda, Praveen Tej, Praveen Tez, UX Designer, UI UX Designer, Product Designer, Teja Alamanda Portfolio, Teja Praveen Alamanda Portfolio, UX Design Case Studies"),
  share_image_url: text('share_image_url').notNull().default("/assets/mine/raw.webp"),
  site_name: text('site_name').notNull().default("Teja Praveen Alamanda"),
  site_url: text('site_url').notNull().default("https://tejaalamanda.netlify.app"),
  color_accent: text('color_accent').notNull().default("#d9b84a"),
  color_background: text('color_background').notNull().default("#0b0c0e"),
  color_paper: text('color_paper').notNull().default("#e9e1cf"),
  color_text: text('color_text').notNull().default("#ebe7dc"),
  font_body: text('font_body').notNull().default("Space Grotesk"),
  font_heading: text('font_heading').notNull().default("Space Grotesk"),
  font_label: text('font_label').notNull().default("IBM Plex Mono"),
  font_serif: text('font_serif').notNull().default("Instrument Serif"),
})

export const siteText = sqliteTable('sitetext', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().default(''),
  label: text('label').notNull().default(''),
  group: text('group').notNull().default("General"),
  value: text('value').notNull().default(''),
})

export const socialLink = sqliteTable('sociallink', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  icon_class: text('icon_class').notNull().default(""),
  icon_image: text('icon_image'),
  icon_image_url: text('icon_image_url').notNull().default(""),
  name: text('name').notNull().default(''),
  url: text('url').notNull().default(''),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const stat = sqliteTable('stat', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  value: text('value').notNull().default(''),
  label: text('label').notNull().default(''),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const testimonial = sqliteTable('testimonial', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  quote: text('quote').notNull().default(''),
  name: text('name').notNull().default(''),
  role: text('role').notNull().default(""),
  photo: text('photo'),
  photo_url: text('photo_url').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const tickerLine = sqliteTable('tickerline', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  text: text('text').notNull().default(''),
  style: text('style').notNull().default("primary"),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const timelineEntry = sqliteTable('timelineentry', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kind: text('kind').notNull().default("experience"),
  title: text('title').notNull().default(''),
  organisation: text('organisation').notNull().default(""),
  period: text('period').notNull().default(""),
  description: text('description').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const valueCard = sqliteTable('valuecard', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull().default(''),
  tagline: text('tagline').notNull().default(""),
  front_image: text('front_image'),
  front_image_url: text('front_image_url').notNull().default("/assets/svgs/cards/card_front.png"),
  back_image: text('back_image'),
  back_image_url: text('back_image_url').notNull().default(""),
  order: integer('order').notNull().default(0),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
})

export const user = sqliteTable('admin_user', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  password: text('password').notNull(),
  last_login: text('last_login'),
  is_superuser: integer('is_superuser', { mode: 'boolean' }).notNull().default(false),
  username: text('username').notNull().unique(),
  first_name: text('first_name').notNull().default(''),
  last_name: text('last_name').notNull().default(''),
  email: text('email').notNull().default(''),
  is_staff: integer('is_staff', { mode: 'boolean' }).notNull().default(true),
  is_active: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  date_joined: text('date_joined').notNull(),
})
