// Fixed descriptions for the Home, Pages and Settings screens (port of HOME_SECTIONS, GLOBAL_GROUPS and pages_list in admin_site.py).
// "to" says where an Edit button goes; the screens turn it into an address.

export const SECTION_KEYS: [string, string][] = [
  ['hero', 'Hero'], ['stats', 'Impact stats'], ['work', 'Featured projects'], ['ticker', 'Skills tape'],
  ['values', 'Core values (flip cards)'], ['clients', 'Client logos'], ['testimonials', 'Testimonials'], ['cta', 'Closing call to action'],
]

/** key, plain name, what it is, table that holds its items, resource name of that table, words for the items, where its text is edited. */
export const HOME_ROWS: { key: string; name: string; what: string; table: string | null; resource: string; unit: string; edits: 'settings' | 'section' }[] = [
  { key: 'hero', name: 'Top of the page', what: 'Your name, headline and intro: the first thing visitors read.', table: null, resource: '', unit: '', edits: 'settings' },
  { key: 'stats', name: 'Numbers', what: 'The big figures, like "10M+ users".', table: 'stat', resource: 'stat', unit: 'numbers', edits: 'section' },
  { key: 'work', name: 'Projects board', what: 'The featured projects, grouped by line of work.', table: 'caseStudy', resource: 'casestudy', unit: 'projects', edits: 'section' },
  { key: 'ticker', name: 'Skills tape', what: 'The scrolling lines of skills.', table: 'tickerLine', resource: 'tickerline', unit: 'lines', edits: 'section' },
  { key: 'values', name: 'Core values', what: 'The flip cards that explain how you work.', table: 'valueCard', resource: 'valuecard', unit: 'cards', edits: 'section' },
  { key: 'clients', name: 'Client logos', what: 'The companies you worked with.', table: 'clientLogo', resource: 'clientlogo', unit: 'logos', edits: 'section' },
  { key: 'testimonials', name: 'Testimonials', what: 'Quotes from people you worked with.', table: 'testimonial', resource: 'testimonial', unit: 'quotes', edits: 'section' },
  { key: 'cta', name: 'Closing call to action', what: 'The last block, inviting visitors to get in touch.', table: null, resource: '', unit: '', edits: 'section' },
]

export interface Link { to: string; resource?: string; id?: number; query?: string; hash?: string }

export const BUILT_IN_PAGES: { name: string; path: string; what: string; edit: Link }[] = [
  { name: 'Home', path: '/', what: 'The homepage and all its sections.', edit: { to: 'home' } },
  { name: 'About', path: '/about/', what: 'Your photo, story, skills and timeline.', edit: { to: 'about' } },
  { name: 'Works', path: '/works/', what: 'The works page wording. Case studies are under Projects.', edit: { to: 'page-editor', resource: 'works' } },
  { name: 'Investigation', path: '/investigation/', what: 'The 3D room and the thread board: which case sits in which group.', edit: { to: 'page-editor', resource: 'investigation' } },
  { name: 'Resume', path: '/resume/', what: 'Your resume: summary, jobs, projects, skills, education and certifications.', edit: { to: 'resume' } },
  { name: 'Blog', path: '/blog/', what: 'The blog page wording. Articles are under Blog posts.', edit: { to: 'page-editor', resource: 'blog' } },
  { name: 'Products', path: '/products/', what: 'The products page wording. Products are under Products.', edit: { to: 'page-editor', resource: 'products' } },
  { name: 'Contact', path: '/contact/', what: 'The contact form, your details and the thank-you page.', edit: { to: 'page-editor', resource: 'contact' } },
]

export const GLOBAL_GROUPS: { heading: string; icon: string; blurb: string; items: { name: string; what: string; icon: string; link: Link }[] }[] = [
  { heading: 'Look of the website', icon: 'icon-palette', blurb: 'Colors, fonts, your logo and pictures.', items: [
    { name: 'Fonts and colors', what: 'Heading and body fonts, accent, background and text colors.', icon: 'icon-palette', link: { to: 'site-settings', hash: 'fs-Fonts-and-colors' } },
    { name: 'Logo and name', what: 'Your name, job title, logo and tab icon.', icon: 'icon-signature', link: { to: 'site-settings', hash: 'fs-Your-name-and-logo' } },
  ] },
  { heading: 'Words', icon: 'icon-type', blurb: 'The sentences and the footer line.', items: [
    { name: 'Every sentence', what: 'Search any button, heading or label on the site and rewrite it.', icon: 'icon-type', link: { to: 'resource', resource: 'sitetext' } },
    { name: 'Footer text', what: 'The line at the very bottom of every page.', icon: 'icon-footprints', link: { to: 'site-settings', hash: 'fs-Featured-projects-and-footer' } },
  ] },
  { heading: 'Search and Google', icon: 'icon-search', blurb: 'How your site appears in search and when shared.', items: [
    { name: 'Page titles and descriptions', what: 'What Google shows for each page of your website.', icon: 'icon-search', link: { to: 'resource', resource: 'sitetext', query: 'f.group=SEO' } },
    { name: 'Site title, keywords and sharing', what: 'The main site title, search keywords and the picture shown when a link is shared.', icon: 'icon-link', link: { to: 'site-settings', hash: 'fs-Search-engines-and-sharing' } },
  ] },
  { heading: 'Investigation board', icon: 'icon-workflow', blurb: 'The project board on the homepage.', items: [
    { name: 'Board groups', what: 'The lines of work on the homepage project board.', icon: 'icon-workflow', link: { to: 'resource', resource: 'boardgroup' } },
  ] },
]
// Note: the old "Groups" tile (the previous site permission groups) is gone because the new admin has no permission groups.

/** Lists whose order can be changed by dragging, and the table that holds each. */
export const REORDERABLE: Record<string, string> = {
  sitesection: 'siteSection', aboutsection: 'aboutSection', stat: 'stat', tickerline: 'tickerLine',
  valuecard: 'valueCard', clientlogo: 'clientLogo', testimonial: 'testimonial',
}
/** Lists with a show/hide switch: the table and the column that holds the switch. */
export const SWITCHABLE: Record<string, [string, string]> = {
  ...Object.fromEntries(Object.entries(REORDERABLE).map(([k, t]) => [k, [t, 'enabled'] as [string, string]])),
  page: ['page', 'is_published'],
}
