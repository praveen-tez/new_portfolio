from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import TestCase

from .models import BoardGroup, CaseStudy, ContentBlock, NavItem, Page, SiteText, TickerLine


def project(title, **extra):
    slug = title.lower().replace(' ', '-')
    return CaseStudy.objects.create(title=title, slug=slug, card_description=f'About {title}', **extra)


class NewProjectTests(TestCase):
    """A project added in admin must show up on the site with no code change."""

    def test_board_pins_every_project_beyond_the_designed_spots(self):
        for i in range(20):
            project(f'Gov {i}', category='GovTech')
        html = self.client.get('/').content.decode()
        board = html.split('class="xb-canvas"')[1].split('class="xb-drawer"')[0]
        for i in range(20):
            self.assertIn(f'<b>Gov {i}</b>', board)

    def test_board_grows_taller_when_it_overflows(self):
        for i in range(20):
            project(f'Gov {i}', category='GovTech')
        response = self.client.get('/')
        self.assertGreater(response.context['board_height'], 1180)

    def test_project_can_be_left_off_the_board(self):
        project('Pinned')
        project('Hidden', show_on_board=False)
        titles = [c.title for lead in self.client.get('/').context['leads'] for c in lead['cases']]
        self.assertEqual(titles, ['Pinned'])

    def test_homepage_list_shows_every_ticked_project(self):
        for i in range(9):
            project(f'P{i}')
        self.assertEqual(len(self.client.get('/').context['case_studies']), 9)

    def test_new_project_goes_after_existing_ones(self):
        first = project('First', order=5, works_order=7)
        second = project('Second')
        self.assertEqual((second.order, second.works_order), (6, 8))
        first.refresh_from_db()
        self.assertEqual((first.order, first.works_order), (5, 7))

    def test_filter_pill_comes_from_the_category(self):
        self.assertEqual(project('A', category='Space Tech').filter_group, 'space-tech')

    def test_filter_pill_reuses_the_group_of_the_same_category(self):
        project('A', category='HealthCare', filter_group='healthtech')
        self.assertEqual(project('B', category='healthcare').filter_group, 'healthtech')

    def test_sitemap_lists_only_public_published_projects(self):
        project('Open one', overview='x')
        project('Draft one', overview='x', is_published=False)
        project('Locked one', overview='x', access='password', password_hash='h')
        project('Empty one')
        xml = self.client.get('/sitemap.xml').content.decode()
        self.assertIn('/case-studies/open-one/', xml)
        for slug in ('draft-one', 'locked-one', 'empty-one'):
            self.assertNotIn(slug, xml)


class EditableTextTests(TestCase):
    def test_homepage_and_method_copy_comes_from_admin(self):
        for key, value in (('hero.board_button', 'Zed board'), ('method.briefing', 'Zed briefing')):
            SiteText.objects.update_or_create(key=key, defaults={'value': value, 'label': key})
        html = self.client.get('/').content.decode()
        self.assertIn('Zed board', html)
        self.assertIn('Zed briefing', html)

    def test_new_text_rows_exist_for_editing(self):
        self.assertTrue(SiteText.objects.filter(key='hero.board_button').exists())

    def test_content_export_still_loads_into_a_new_database(self):
        call_command('loaddata', 'site_content', verbosity=0)
        self.assertTrue(CaseStudy.objects.exists())


class AdminThemeTests(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def test_login_and_dashboard_use_the_site_theme(self):
        self.assertContains(self.client.get('/admin/'), 'admin-bureau.css')
        self.client.logout()
        self.assertContains(self.client.get('/admin/login/'), 'admin-bureau.css')

    def test_dashboard_links_to_every_content_type_in_groups(self):
        response = self.client.get('/admin/')
        for name in ('casestudy', 'testimonial', 'clientlogo', 'product', 'aboutprofile', 'sitetext', 'sitesection'):
            self.assertContains(response, f'/admin/portfolio/{name}/')
        self.assertEqual(response.context['app_list'][0]['name'], 'Projects')

    def test_add_project_form_opens_with_basics_first(self):
        html = self.client.get('/admin/portfolio/casestudy/add/').content.decode()
        self.assertLess(html.index('id_title'), html.index('id_is_published'))
        self.assertIn('id_show_on_board', html)

    def test_sidebar_menu_is_on_every_admin_screen(self):
        for url in ('/admin/', '/admin/portfolio/casestudy/', '/admin/portfolio/casestudy/add/', '/admin/portfolio/', '/admin/password_change/'):
            response = self.client.get(url)
            self.assertContains(response, 'class="studio-nav"', msg_prefix=url)
            self.assertContains(response, 'href="/admin/portfolio/testimonial/"', msg_prefix=url)

    def test_sidebar_marks_the_current_section(self):
        response = self.client.get('/admin/portfolio/casestudy/add/')
        self.assertContains(response, 'href="/admin/portfolio/casestudy/" aria-current="page"')

    def test_dashboard_shows_counts(self):
        project('Live one')
        project('Draft one', is_published=False)
        stats = {label: value for label, value, _ in self.client.get('/admin/').context['stats']}
        self.assertEqual((stats['All projects'], stats['Published'], stats['Unread messages']), (2, 1, 0))

    def test_admin_uses_manrope(self):
        self.assertContains(self.client.get('/admin/'), 'family=Manrope')

    def test_stylesheet_address_changes_when_the_file_changes(self):
        import os
        from django.contrib.staticfiles import finders
        stamp = int(os.path.getmtime(finders.find('admin-bureau.css')))
        self.assertContains(self.client.get('/admin/'), f'admin-bureau.css?v={stamp}')
        self.client.logout()
        self.assertContains(self.client.get('/admin/login/'), f'admin-bureau.css?v={stamp}')


class ShortNameTests(TestCase):
    """Long item text must not spill into breadcrumbs, headings or messages."""
    LONG = 'STRATEGIC THINKING | HUMAN-CENTERED DESIGN | SYSTEM-LEVEL IMPACT | DESIGNING PRODUCTS USERS LOVE'

    def setUp(self):
        self.user = User.objects.create_superuser('boss', 'b@example.com', 'x')
        self.client.force_login(self.user)

    def crumbs(self, url):
        html = self.client.get(url).content.decode()
        return html.split('<div class="breadcrumbs">')[1].split('</div>')[0]

    def test_breadcrumbs_end_in_a_short_label_on_every_item_page(self):
        line = TickerLine.objects.create(text=self.LONG)
        case = project('A very long project name that should stay out of the trail')
        for item, model, name in ((line, 'tickerline', self.LONG), (case, 'casestudy', case.title)):
            base = f'/admin/portfolio/{model}/{item.pk}/'
            for page, label in (('change/', 'Details'), ('history/', 'History'), ('delete/', 'Delete')):
                crumbs = self.crumbs(base + page)
                self.assertNotIn(name[:25], crumbs, base + page)
                self.assertIn(label, crumbs, base + page)

    def test_user_password_page_breadcrumbs_leave_out_the_name(self):
        other = User.objects.create_user('someone-with-a-long-name', password='x')
        crumbs = self.crumbs(f'/admin/auth/user/{other.pk}/password/')
        self.assertNotIn(other.username, crumbs)
        self.assertIn('Change password', crumbs)

    def test_history_heading_leaves_out_the_name(self):
        line = TickerLine.objects.create(text=self.LONG)
        html = self.client.get(f'/admin/portfolio/tickerline/{line.pk}/history/').content.decode()
        self.assertNotIn(self.LONG[:25], html.split('<h1>')[1].split('</h1>')[0])

    def test_long_item_names_are_shortened(self):
        self.assertLessEqual(len(str(TickerLine(text=self.LONG))), 40)


class PreviewScriptTests(TestCase):
    def test_detail_pages_load_the_picture_preview_script(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        self.assertContains(self.client.get('/admin/portfolio/clientlogo/add/'), 'admin-previews.js?v=')


class DetailPageTests(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def test_headings_say_add_or_edit(self):
        case = project('Zeta')
        self.assertContains(self.client.get(f'/admin/portfolio/casestudy/{case.pk}/change/'), '<h1>Edit project</h1>')
        self.assertContains(self.client.get('/admin/portfolio/casestudy/add/'), '<h1>Add project</h1>')

    def test_a_project_offers_view_on_site(self):
        case = project('Zeta')
        self.assertContains(self.client.get(f'/admin/portfolio/casestudy/{case.pk}/change/'), 'viewsitelink')

    def test_adding_a_project_in_admin_saves_it(self):
        response = self.client.post('/admin/portfolio/casestudy/add/', {
            'title': 'Posted', 'slug': 'posted', 'card_description': 'x', 'access': 'public', 'order': 0, 'works_order': 0,
            'is_published': 'on', 'show_on_board': 'on',
            'blocks-TOTAL_FORMS': 0, 'blocks-INITIAL_FORMS': 0, 'blocks-MIN_NUM_FORMS': 0, 'blocks-MAX_NUM_FORMS': 1000})
        self.assertEqual(response.status_code, 302)
        self.assertTrue(CaseStudy.objects.get(slug='posted').show_on_board)


class HelpTextTests(TestCase):
    def test_no_help_hint_opens_a_tag_it_never_closes(self):
        """Admin prints help text as HTML, so a stray <ul> swallows the rest of the form."""
        import re
        from django.apps import apps
        for model in apps.get_app_config('portfolio').get_models():
            for field in model._meta.get_fields():
                text = str(getattr(field, 'help_text', ''))
                for tag in re.findall(r'<([a-z]+)[^>]*>', text):
                    if tag != 'br':
                        self.assertIn(f'</{tag}>', text, f'{model.__name__}.{field.name}: <{tag}>')


class EverythingFromAdminTests(TestCase):
    """Whatever is added in admin shows on the website."""

    def home(self):
        return self.client.get('/').content.decode()

    def test_footer_link_appears_in_the_footer(self):
        NavItem.objects.create(label='Zed footer', url='/zed/', location='footer')
        footer = self.home().split('class="b-foot"')[1].split('</footer>')[0]
        self.assertIn('Zed footer', footer)

    def test_page_content_blocks_appear_on_the_page(self):
        page = Page.objects.create(title='Zed', slug='zed', content='intro')
        ContentBlock.objects.create(page=page, block_type='text', heading='Zed heading', body='Zed body')
        html = self.client.get('/zed/').content.decode()
        self.assertIn('Zed heading', html)
        self.assertIn('Zed body', html)

    def test_admin_offers_content_blocks_on_pages(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        self.assertContains(self.client.get('/admin/portfolio/page/add/'), 'blocks-TOTAL_FORMS')

    def test_new_page_can_be_put_straight_into_a_menu(self):
        Page.objects.create(title='Talks', slug='talks', content='x', menu='header')
        Page.objects.create(title='Imprint', slug='imprint', content='x', menu='legal')
        Page.objects.create(title='Draft page', slug='draft-page', content='x', menu='header', is_published=False)
        html = self.home()
        self.assertIn('href="/talks/"', html.split('id="nav-menu"')[1].split('</nav>')[0])
        self.assertIn('href="/imprint/"', html.split('aria-label="Legal"')[1].split('</nav>')[0])
        self.assertNotIn('draft-page', html)

    def test_a_new_board_group_comes_from_admin(self):
        BoardGroup.objects.create(name='Space work', categories='SpaceTech, Aero', order=99)
        project('Rocket', category='spacetech')
        leads = {lead['name']: [c.title for c in lead['cases']] for lead in self.client.get('/').context['leads']}
        self.assertEqual(leads['Space work'], ['Rocket'])

    def test_unmatched_categories_go_to_the_catch_all_group(self):
        project('Odd one', category='Something new')
        leads = {lead['name']: [c.title for c in lead['cases']] for lead in self.client.get('/').context['leads']}
        self.assertEqual(leads['Consumer and money'], ['Odd one'])

    def test_page_labels_come_from_admin(self):
        project('Zed', overview='x')
        for key, url in (('ui.send_message', '/contact/'), ('ui.my_role', '/works/'), ('ui.cookie_settings', '/'),
                         ('ui.experimental_lab', '/products/'), ('ui.back_to_headquarters', '/thank-you/'),
                         ('ui.still_being_written_up', '/coming-soon/'), ('ui.password', None)):
            self.assertTrue(SiteText.objects.filter(key=key).exists(), key)
        SiteText.objects.filter(key='ui.send_message').update(value='Zed send')
        SiteText.objects.filter(key='ui.experimental_lab').update(value='Zed lab')
        self.assertContains(self.client.get('/contact/'), 'Zed send')
        self.assertContains(self.client.get('/products/'), 'Zed lab')
