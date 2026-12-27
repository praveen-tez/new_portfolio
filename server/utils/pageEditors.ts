// What can be edited on each page of the website, in plain sections. Used by the admin "page editor" screens.
export interface PageEditor {
  title: string
  path: string
  intro: string
  sections: { title: string; hint?: string; keys: string[] }[]
  links: { name: string; what: string; icon: string; link: { to: string; resource?: string } }[]
  /** Fields of the site settings that belong to this page (changed here, saved with the page). */
  settings?: { name: string; label: string; help?: string; kind?: 'email' | 'text' | 'long' }[]
  settingsTitle?: string
}

export const PAGE_EDITORS: Record<string, PageEditor> = {
  works: {
    title: 'Works page', path: '/works/', intro: 'The page that lists all your case studies. The case studies themselves are edited under Projects.',
    sections: [
      { title: 'Page header', keys: ['works.heading', 'works.intro', 'ui.case_archives'] },
      { title: 'Case cards and filters', hint: 'The small labels on each case card and the filter buttons.', keys: ['ui.all', 'ui.my_role', 'ui.outcome', 'ui.evidence', 'ui.status', 'ui.solved', 'ui.reported', 'ui.live_site', 'ui.open_the_files', 'ui.archive_unlocked', 'ui.no_cases_in_this_industry_yet'] },
      { title: 'Closing banner', keys: ['works.closing', 'works.closing_button'] },
      { title: 'Private project screen', hint: 'Shown when a case is locked with a password.', keys: ['ui.restricted_file', 'ui.this_case_file_is_private_enter_the_password_i_shared_to_ope', 'ui.password', 'ui.unlock_file', 'ui.no_password', 'ui.ask_for_access', 'ui.or', 'ui.see_other_cases'] },
    ],
    links: [{ name: 'Projects', what: 'Add, edit, order and hide the case studies.', icon: 'icon-folder-kanban', link: { to: 'projects' } }],
  },
  products: {
    title: 'Products page', path: '/products/', intro: 'The page for your products and experiments. The products themselves are edited under Products.',
    sections: [
      { title: 'Page header', keys: ['products.heading', 'products.intro', 'ui.experimental_lab', 'ui.lab_access_granted', 'ui.see_the_products'] },
      { title: 'Product cards', hint: 'Status labels and buttons on each card.', keys: ['ui.live', 'ui.beta', 'ui.in_build', 'ui.objective', 'ui.get_the_app', 'ui.view_source', 'ui.read_the_case_file'] },
      { title: 'When there is nothing to show', keys: ['ui.no_specimens_with_that_status_yet', 'ui.the_lab_is_between_experiments_new_specimens_soon'] },
    ],
    links: [{ name: 'Products', what: 'Add, edit, order and hide the products.', icon: 'icon-package', link: { to: 'resource', resource: 'product' } }],
  },
  contact: {
    title: 'Contact page', path: '/contact/', intro: 'The contact page, its form, and the thank-you page people see after sending a message.',
    settingsTitle: 'Where messages go',
    settings: [
      { name: 'contact_email', label: 'Email that receives messages', help: 'Every message from the form is emailed here. It is also the address shown on the page.', kind: 'email' },
      { name: 'whatsapp_number', label: 'WhatsApp number for alerts', help: 'Optional. Country code first, digits only, for example 919999999999. You get a WhatsApp alert for each new message.' },
      { name: 'availability_text', label: 'Availability line', help: 'For example: Open to freelance and full-time opportunities.' },
    ],
    sections: [
      { title: 'Page header', keys: ['contact.heading', 'contact.intro', 'contact.note'] },
      { title: 'The form', keys: ['contact.form_intro', 'ui.communication_desk', 'ui.open_a_new_file', 'ui.phone_optional', 'ui.send_message'] },
      { title: 'Your details', hint: 'Your email and social links come from Site settings and Social links.', keys: ['ui.direct_lines', 'ui.based_in', 'profile.location', 'ui.open_profile'] },
      { title: 'Thank-you page', keys: ['thanks.heading', 'thanks.text', 'ui.message_filed', 'ui.back_to_headquarters', 'ui.browse_case_archives'] },
    ],
    links: [
      { name: 'Messages', what: 'Read what people sent through the form.', icon: 'icon-mail', link: { to: 'messages' } },
      { name: 'Email and alerts', what: 'The address that receives messages, and WhatsApp alerts.', icon: 'icon-bell', link: { to: 'site-settings' } },
    ],
  },
  investigation: {
    title: 'Investigation page', path: '/investigation/', intro: 'The 3D room and the thread board that show your case studies as an investigation.',
    sections: [
      { title: 'Board', keys: ['board.title', 'board.help', 'board.role'] },
      { title: 'Case file panel', hint: 'The small panel that opens when someone selects a case.', keys: ['ui.case', 'ui.brief', 'ui.line_of_work', 'ui.result', 'ui.open_full_case_file', 'ui.close_file', 'ui.the_report_for_this_case_is_not_written_yet'] },
      { title: 'Opening scan', hint: 'The eye scan people see when the site first opens.', keys: ['loader.looking', 'loader.scanning', 'loader.found', 'loader.skip'] },
    ],
    links: [
      { name: 'Board groups', what: 'Which cases sit in which group on the board.', icon: 'icon-workflow', link: { to: 'resource', resource: 'boardgroup' } },
      { name: 'Projects', what: 'The cases shown on the board.', icon: 'icon-folder-kanban', link: { to: 'projects' } },
    ],
  },
  blog: {
    title: 'Blog page', path: '/blog/', intro: 'The page that lists your articles. The articles themselves are edited under Blog posts.',
    sections: [{ title: 'Page header', keys: ['blog.heading', 'blog.intro'] }],
    links: [{ name: 'Blog posts', what: 'Write, edit and hide articles.', icon: 'icon-newspaper', link: { to: 'resource', resource: 'blogpost' } }],
  },
}
