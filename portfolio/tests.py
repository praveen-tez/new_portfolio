from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import TestCase

from .models import BoardGroup, CaseStudy, ContentBlock, NavItem, Page, SiteSettings, SiteText, TickerLine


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
        # the dashboard is an overview; every list is reached from Pages or Settings (see SimpleStructureTests)
        response = self.client.get('/admin/')
        self.assertContains(response, '/admin/portfolio/casestudy/')
        self.assertEqual(response.context['app_list'][0]['name'], 'Projects')

    def test_add_project_form_opens_with_basics_first(self):
        html = self.client.get('/admin/portfolio/casestudy/add/').content.decode()
        self.assertLess(html.index('id_title'), html.index('id_is_published'))
        self.assertIn('id_show_on_board', html)

    def test_sidebar_menu_is_on_every_admin_screen(self):
        for url in ('/admin/', '/admin/portfolio/casestudy/', '/admin/portfolio/casestudy/add/', '/admin/portfolio/', '/admin/password_change/'):
            response = self.client.get(url)
            self.assertContains(response, 'class="studio-nav"', msg_prefix=url)
            self.assertContains(response, 'href="/admin/pages/"', msg_prefix=url)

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


class SiteIdentityTests(TestCase):
    """Name, logo, address and search/share details come from admin, not from the template."""

    def test_identity_is_editable_and_used_in_the_page_head(self):
        s, _ = SiteSettings.objects.get_or_create(pk=1)
        SiteSettings.objects.filter(pk=1).update(
            site_name='Zed Zebra', job_title='Zebra Tamer', site_url='https://zed.example', seo_keywords='stripes, hooves',
            share_image_url='/assets/zed-share.png', seo_title='Zed | Zebra work', seo_description='Zebras', logo_url='/assets/zed-logo.png', favicon_url='/assets/zed-icon.png')
        html = self.client.get('/works/').content.decode()
        head = html.split('</head>')[0]
        for text in ('Zed Zebra', 'Zebra Tamer', 'https://zed.example/works/', 'stripes, hooves', 'https://zed.example/assets/zed-share.png', '/assets/zed-icon.png'):
            self.assertIn(text, head)
        self.assertIn('/assets/zed-logo.png', html)
        self.assertNotIn('tejaalamanda.netlify.app', html)
        self.assertNotIn('Teja Praveen Alamanda', head)

    def test_sitemap_uses_the_site_address(self):
        SiteSettings.objects.update_or_create(pk=1, defaults={'site_url': 'https://zed.example/'})
        self.assertContains(self.client.get('/sitemap.xml'), '<loc>https://zed.example/works/</loc>')

    def test_identity_fields_are_in_the_settings_form(self):
        SiteSettings.objects.get_or_create(pk=1)
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        html = self.client.get('/admin/portfolio/sitesettings/1/change/', follow=True).content.decode()
        for name in ('site_name', 'job_title', 'site_url', 'logo_url', 'favicon_url', 'share_image_url', 'seo_keywords'):
            self.assertIn(f'name="{name}"', html)


class AdminGuidanceTests(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def test_dashboard_shows_every_page_with_what_you_can_do(self):
        Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        html = self.client.get('/admin/').content.decode()
        self.assertNotIn('Zed talks', html)
        self.assertIn('/admin/portfolio/page/add/', html)
        pages = self.client.get('/admin/pages/').content.decode()
        for text in ('Home', 'About', 'Works', 'Products', 'Contact', 'Zed talks', 'Add a page', 'Delete'):
            self.assertIn(text, pages)
        for url in ('/admin/home/', '/admin/pages/about/', '/admin/portfolio/page/add/', '/zed-talks/'):
            self.assertIn(f'href="{url}"', pages)

    def test_every_list_explains_itself(self):
        from .admin_site import GROUPS, MODEL_HELP
        for _, names in GROUPS:
            for name in names:
                self.assertTrue(MODEL_HELP.get(name), name)
        self.assertContains(self.client.get('/admin/portfolio/casestudy/'), MODEL_HELP['CaseStudy'])
        self.assertContains(self.client.get('/admin/portfolio/navitem/'), MODEL_HELP['NavItem'])


class SimpleStructureTests(TestCase):
    """The admin follows the website: Home page, Pages, Projects, Global, Messages."""

    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def menu(self):
        return self.client.get('/admin/').content.decode().split('class="studio-links"')[1].split('</nav>')[0]

    def test_sidebar_has_only_five_places_and_never_repeats_a_link(self):
        import re
        menu = self.menu()
        hrefs = re.findall(r'href="([^"]+)"', menu)
        self.assertEqual(hrefs, ['/admin/', '/admin/pages/', '/admin/portfolio/casestudy/', '/admin/portfolio/contactmessage/', '/admin/analytics/', '/admin/global/'])
        self.assertEqual(len(hrefs), len(set(hrefs)))
        for gone in ('More tools', 'Impact stats', 'Site texts'):
            self.assertNotIn(gone, menu)

    def test_every_list_is_reachable_from_inside_one_of_those_places(self):
        pages = self.client.get('/admin/pages/').content.decode() + self.client.get('/admin/home/').content.decode() + self.client.get('/admin/pages/about/').content.decode()
        glob = self.client.get('/admin/global/').content.decode()
        for url in ('stat', 'tickerline', 'valuecard', 'clientlogo', 'testimonial', 'sitesection', 'product', 'aboutprofile'):
            self.assertIn(f'/admin/portfolio/{url}/', pages)
        for url in ('navitem', 'sociallink', 'mobilenavigationlink', 'sitetext', 'mediaasset', 'boardgroup', 'sitesettings'):
            self.assertIn(f'/admin/portfolio/{url}/', glob)
        self.assertIn('/admin/auth/user/', glob)

    def test_home_page_screen_lists_every_section_with_a_switch(self):
        html = self.client.get('/admin/home/').content.decode()
        for name in ('Top of the page', 'Numbers', 'Projects board', 'Skills tape', 'Core values', 'Client logos', 'Testimonials', 'Closing call to action'):
            self.assertIn(name, html)
        self.assertIn('/admin/portfolio/testimonial/', html)

    def test_switching_a_section_off_hides_it_on_the_site(self):
        from .models import SiteSection, Testimonial
        Testimonial.objects.create(name='Zed', quote='Zed says hi')
        self.assertContains(self.client.get('/'), 'Zed says hi')
        self.client.get('/admin/home/')
        self.client.post('/admin/home/toggle/testimonials/')
        self.assertFalse(SiteSection.objects.get(key='testimonials').enabled)
        self.assertNotContains(self.client.get('/'), 'Zed says hi')
        self.client.post('/admin/home/toggle/testimonials/')
        self.assertContains(self.client.get('/'), 'Zed says hi')

    def test_pages_screen_lists_built_in_and_own_pages(self):
        Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        html = self.client.get('/admin/pages/').content.decode()
        for text in ('Home', 'About', 'Products', 'Contact', 'Zed talks', 'Add a page'):
            self.assertIn(text, html)
        self.assertIn('/admin/portfolio/page/add/', html)

    def test_global_screen_covers_look_menus_and_wording(self):
        html = self.client.get('/admin/global/').content.decode()
        for text in ('Fonts and colors', 'Logo and name', 'Menus', 'Social icons', 'Every sentence'):
            self.assertIn(text, html)


class LookTests(TestCase):
    def head(self):
        return self.client.get('/works/').content.decode().split('</head>')[0]

    def test_fonts_and_colors_come_from_admin(self):
        SiteSettings.objects.update_or_create(pk=1, defaults={'font_heading': 'Playfair Display', 'font_body': 'Inter', 'color_accent': '#ff0000', 'color_background': '#101820'})
        head = self.head()
        self.assertIn('--yellow:#ff0000', head)
        self.assertIn('--ink:#101820', head)
        self.assertIn("--f-display:'Playfair Display'", head)
        self.assertIn('family=Playfair+Display', head)
        self.assertIn('family=Inter', head)

    def test_default_look_is_left_alone(self):
        SiteSettings.objects.get_or_create(pk=1)
        head = self.head()
        self.assertNotIn('--yellow:', head)
        self.assertNotIn('--f-display:', head)

    def test_settings_form_offers_fonts_and_colors(self):
        SiteSettings.objects.get_or_create(pk=1)
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        html = self.client.get('/admin/portfolio/sitesettings/1/change/').content.decode()
        for name in ('font_heading', 'font_body', 'font_label', 'font_serif', 'color_accent', 'color_background', 'color_text', 'color_paper'):
            self.assertIn(f'name="{name}"', html)
        self.assertIn('type="color"', html)


class PageEditorTests(TestCase):
    """Each page has one screen where its sections can be reordered, hidden, added back or deleted."""

    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def test_dragging_sections_stores_the_new_order(self):
        from .models import SiteSection
        self.client.get('/admin/home/')
        ids = list(SiteSection.objects.order_by('order').values_list('pk', flat=True))
        ids.reverse()
        r = self.client.post('/admin/reorder/sitesection/', {'ids': ','.join(map(str, ids))})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(list(SiteSection.objects.order_by('order').values_list('pk', flat=True)), ids)

    def test_only_known_lists_can_be_reordered(self):
        self.assertEqual(self.client.post('/admin/reorder/user/', {'ids': '1'}).status_code, 400)
        self.assertEqual(self.client.get('/admin/reorder/sitesection/').status_code, 400)

    def test_removed_home_sections_wait_in_a_list_to_be_added_back(self):
        self.client.get('/admin/home/')
        self.client.post('/admin/home/toggle/clients/')
        html = self.client.get('/admin/home/').content.decode()
        self.assertIn('Hidden on your homepage', html)
        self.assertIn('Show', html.split('Hidden on your homepage')[1])
        self.assertNotIn('Remove', html)

    def test_about_page_screen_lets_you_reorder_add_and_delete_sections(self):
        from .models import AboutSection
        sec = AboutSection.objects.create(heading='Zed skills')
        html = self.client.get('/admin/pages/about/').content.decode()
        self.assertIn('Zed skills', html)
        self.assertIn('Add a section', html)
        self.assertIn(f'/admin/portfolio/aboutsection/{sec.pk}/delete/', html)
        self.assertIn('data-reorder="/admin/reorder/aboutsection/"', html)
        self.client.post(f'/admin/switch/aboutsection/{sec.pk}/')
        sec.refresh_from_db()
        self.assertFalse(sec.enabled)

    def test_sections_added_in_admin_show_on_the_about_page(self):
        from .models import AboutSection
        sec = AboutSection.objects.create(heading='Zed talks and writing')
        sec.activities.create(title='Zed meetup', body='Words only')
        html = self.client.get('/about/').content.decode()
        self.assertIn('Zed talks and writing', html)
        self.assertIn('of-act--words', html)
        sec.enabled = False
        sec.save()
        self.assertNotIn('Zed talks and writing', self.client.get('/about/').content.decode())

    def test_own_pages_can_be_deleted_from_the_pages_screen(self):
        p = Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        self.assertIn(f'/admin/portfolio/page/{p.pk}/delete/', self.client.get('/admin/pages/').content.decode())


class AnalyticsTests(TestCase):
    """Cookie-free visit counting: only the day, the page, where the visitor came from and the device type are kept."""
    PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit Mobile Safari'
    DESK = 'Mozilla/5.0 (Macintosh; Intel Mac OS X) AppleWebKit Chrome Safari'

    def test_a_visit_is_counted_by_page_day_source_and_device(self):
        from .models import PageView
        self.client.get('/works/', HTTP_USER_AGENT=self.PHONE, HTTP_REFERER='https://www.linkedin.com/feed/')
        self.client.get('/works/', HTTP_USER_AGENT=self.PHONE, HTTP_REFERER='https://www.linkedin.com/in/x')
        row = PageView.objects.get(path='/works/')
        self.assertEqual((row.views, row.source, row.device), (2, 'linkedin.com', 'mobile'))

    def test_robots_staff_admin_and_static_files_are_not_counted(self):
        from .models import PageView
        self.client.get('/works/', HTTP_USER_AGENT='Googlebot/2.1 (+http://www.google.com/bot.html)')
        self.client.get('/static/css/styles.css', HTTP_USER_AGENT=self.DESK)
        self.client.get('/admin/login/', HTTP_USER_AGENT=self.DESK)
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        self.client.get('/works/', HTTP_USER_AGENT=self.DESK)
        self.assertEqual(PageView.objects.count(), 0)

    def test_nothing_personal_is_stored(self):
        from .models import PageView
        self.assertEqual({f.name for f in PageView._meta.get_fields()}, {'id', 'date', 'path', 'source', 'device', 'views'})

    def test_analytics_screen_shows_totals_top_pages_and_sources(self):
        from .models import PageView
        import datetime
        PageView.objects.create(date=datetime.date.today(), path='/works/', source='linkedin.com', device='desktop', views=7)
        PageView.objects.create(date=datetime.date.today(), path='/', source='', device='mobile', views=3)
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        html = self.client.get('/admin/analytics/').content.decode()
        for text in ('Analytics', 'Page views', '10', '/works/', 'linkedin.com', 'Direct', 'Mobile'):
            self.assertIn(text, html)
        self.assertIn('<svg', html)
        self.assertIn('href="/admin/analytics/"', html.split('class="studio-links"')[1].split('</nav>')[0])

    def test_messages_have_their_own_sidebar_item_and_inbox_not_a_top_bar_popup(self):
        from .models import ContactMessage
        ContactMessage.objects.create(name='Zed', email='z@example.com', message='hello there')
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        html = self.client.get('/admin/analytics/').content.decode()
        side = html.split('class="studio-links"')[1].split('</nav>')[0]
        self.assertIn('Messages', side)
        self.assertIn('class="studio-badge">1<', side)
        self.assertNotIn('studio-inbox-btn', html)
        inbox = self.client.get('/admin/portfolio/contactmessage/').content.decode()
        self.assertIn('class="inbox"', inbox)
        self.assertIn('hello there', inbox)
        self.assertIn('mailto:z@example.com', inbox)

    def test_opening_a_message_marks_it_read(self):
        from .models import ContactMessage
        m = ContactMessage.objects.create(name='Zed', email='z@example.com', message='hello there')
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))
        self.client.get(f'/admin/portfolio/contactmessage/{m.pk}/change/')
        m.refresh_from_db()
        self.assertTrue(m.is_read)


class SidebarStaysSelectedTests(TestCase):
    """Wherever you are in the admin, exactly one sidebar item is marked as the place you are in."""

    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def current(self, url):
        html = self.client.get(url).content.decode()
        side = html.split('class="studio-links"')[1].split('</nav>')[0]
        import re
        return re.findall(r'href="([^"]+)"[^>]*aria-current="page"', side)

    def test_every_list_and_add_form_marks_one_place(self):
        from django.contrib import admin
        from django.urls import reverse
        for model, ma in admin.site._registry.items():
            name = f'admin:{model._meta.app_label}_{model._meta.model_name}_'
            try:
                urls = [reverse(name + 'changelist')]
                if ma.has_add_permission(type('R', (), {'user': User.objects.get(username='boss')})()):
                    urls.append(reverse(name + 'add'))
            except Exception:
                continue
            for url in urls:
                response = self.client.get(url, follow=True)
                if response.status_code != 200 or b'class="studio-links"' not in response.content:
                    continue
                self.assertEqual(len(self.current(response.request['PATH_INFO'])), 1, f'{model.__name__}: {url}')

    def test_change_forms_keep_their_place_selected(self):
        from .models import CaseStudy, Page, Product
        case = project('Zed', overview='x')
        page = Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        self.assertEqual(self.current(f'/admin/portfolio/casestudy/{case.pk}/change/'), ['/admin/portfolio/casestudy/'])
        self.assertEqual(self.current(f'/admin/portfolio/page/{page.pk}/change/'), ['/admin/pages/'])
        self.assertEqual(self.current(f'/admin/portfolio/page/{page.pk}/delete/'), ['/admin/pages/'])
        self.assertEqual(self.current(f'/admin/portfolio/page/{page.pk}/history/'), ['/admin/pages/'])


class ButtonWordingTests(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_superuser('boss', 'b@example.com', 'x'))

    def test_pages_say_edit_and_hide_never_edit_details_or_remove(self):
        Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        for url in ('/admin/pages/', '/admin/home/', '/admin/pages/about/'):
            html = self.client.get(url).content.decode()
            for bad in ('Edit sections', 'Edit projects', 'Edit products', 'Edit wording', 'Edit entries', 'Edit page', 'Edit details', 'Remove'):
                self.assertNotIn(bad, html, f'{url}: {bad}')
        self.assertIn('Hide', self.client.get('/admin/pages/').content.decode())

    def test_own_pages_can_be_hidden_and_shown_from_the_pages_screen(self):
        p = Page.objects.create(title='Zed talks', slug='zed-talks', content='x')
        self.client.post(f'/admin/switch/page/{p.pk}/')
        p.refresh_from_db()
        self.assertFalse(p.is_published)
        self.assertIn('Show', self.client.get('/admin/pages/').content.decode())

    def test_breadcrumbs_come_back_short_and_without_the_app_name(self):
        html = self.client.get('/admin/portfolio/product/add/').content.decode()
        crumbs = html.split('class="breadcrumbs"')[1].split('</div>')[0]
        self.assertIn('Dashboard', crumbs)
        self.assertIn('Pages', crumbs)
        self.assertNotIn('Content Manager', crumbs)
        self.assertNotIn('class="studio-back"', html)


class ContactMailTests(TestCase):
    """The owner's email is worded by what the message is about, with a default when unclear."""

    def send(self, message):
        from django.core import mail
        self.client.post('/contact/', {'name': 'Zed', 'email': 'zed@example.com', 'message': message})
        return mail.outbox[-1]

    def test_message_picks_the_wording_and_reply_goes_to_the_visitor(self):
        m = self.send('Need a freelance designer <b>soon</b>')
        self.assertEqual((m.subject, m.reply_to), ('Freelance brief from Zed', ['zed@example.com']))
        html = m.alternatives[0][0]
        self.assertIn('New contract brief', html)
        self.assertIn('&lt;b&gt;soon&lt;/b&gt;', html)

    def test_each_kind_and_the_default(self):
        for message, subject in (('We are hiring', 'Job enquiry'), ('I liked your portfolio', 'Portfolio note'),
                                 ('Hello there', 'Hello'), ('Something about zebras', 'New message')):
            self.assertEqual(self.send(message).subject, subject + ' from Zed')


class BlogTests(TestCase):
    def setUp(self):
        from .models import BlogPost
        self.live = BlogPost.objects.create(title='Live one', slug='live-one', summary='Short.', body='First.\n\n## Heading\n\nSecond.', is_published=True)
        self.draft = BlogPost.objects.create(title='Draft one', slug='draft-one', body='Hidden.', is_published=False)

    def test_list_shows_published_posts_only_to_visitors(self):
        html = self.client.get('/blog/').content.decode()
        self.assertIn('Live one', html)
        self.assertNotIn('Draft one', html)

    def test_post_page_shows_paragraphs_and_headings(self):
        html = self.client.get('/blog/live-one/').content.decode()
        self.assertIn('<p>First.</p>', html)
        self.assertIn('<h2 id="heading">Heading</h2>', html)

    def test_a_draft_is_not_found_for_visitors_but_staff_can_preview_it(self):
        self.assertEqual(self.client.get('/blog/draft-one/').status_code, 404)
        from django.contrib.auth import get_user_model
        self.client.force_login(get_user_model().objects.create_superuser('boss', 'b@x.com', 'pw'))
        self.assertEqual(self.client.get('/blog/draft-one/').status_code, 200)

    def test_feed_and_sitemap_list_only_published_posts(self):
        feed = self.client.get('/blog/feed/').content.decode()
        self.assertIn('Live one', feed)
        self.assertNotIn('Draft one', feed)
        site = self.client.get('/sitemap.xml').content.decode()
        self.assertIn('/blog/live-one/', site)
        self.assertNotIn('draft-one', site)

    def test_medium_copy_is_named_as_the_original_for_search_engines(self):
        self.live.medium_url = 'https://medium.com/@me/live-one-123'
        self.live.save()
        self.assertIn('rel="canonical" href="https://medium.com/@me/live-one-123"', self.client.get('/blog/live-one/').content.decode())


class AdminListToolbarTests(TestCase):
    """Every admin list page loads the shared toolbar style and script."""

    def test_list_pages_load_the_shared_files(self):
        from django.contrib.auth.models import User
        self.client.force_login(User.objects.create_superuser('lister', 'l@example.com', 'x'))
        for name in ('casestudy', 'product', 'contactmessage'):
            res = self.client.get('/admin/portfolio/%s/' % name)
            self.assertContains(res, 'admin-list.css')
            self.assertContains(res, 'admin-list.js')


class MediumImportTests(TestCase):
    FEED = """<?xml version="1.0"?><rss xmlns:content="http://purl.org/rss/1.0/modules/content/" version="2.0"><channel>
<item><title>My first story</title><link>https://medium.com/@me/my-first-story-abc?source=rss</link><pubDate>Mon, 01 Dec 2025 10:00:00 GMT</pubDate>
<category>ux</category><category>design</category>
<content:encoded><![CDATA[<h2>Hello</h2><p>Body text here.</p><script>x()</script><img src="https://cdn-images-1.medium.com/max/800/pic.png"><img src="https://medium.com/_/stat?event=post.clientViewed" width="1" height="1">]]></content:encoded></item></channel></rss>"""

    def test_a_handle_becomes_the_feed_address(self):
        from .medium import feed_address
        self.assertEqual(feed_address('@me'), 'https://medium.com/feed/@me')
        self.assertEqual(feed_address('me'), 'https://medium.com/feed/@me')
        self.assertEqual(feed_address('https://medium.com/@me'), 'https://medium.com/feed/@me')

    def test_posts_come_in_as_drafts_with_link_picture_and_tags_and_only_once(self):
        from .medium import read_feed, import_posts
        from .models import BlogPost
        self.assertEqual(import_posts(read_feed(self.FEED)), (1, 0))
        post = BlogPost.objects.get()
        self.assertFalse(post.is_published)
        self.assertEqual(post.medium_url, 'https://medium.com/@me/my-first-story-abc')
        self.assertEqual(post.tags, 'UX, Design')
        self.assertTrue(post.cover_image_url.endswith('pic.png'))
        self.assertNotIn('script', post.body)
        self.assertNotIn('_/stat', post.body)
        self.assertEqual(import_posts(read_feed(self.FEED)), (0, 1))

    def test_import_screen_opens_for_the_admin(self):
        from django.contrib.auth import get_user_model
        self.client.force_login(get_user_model().objects.create_superuser('boss2', 'b2@x.com', 'pw'))
        self.assertContains(self.client.get('/admin/portfolio/blogpost/import-medium/'), 'Your Medium name')
        self.assertContains(self.client.get('/admin/portfolio/blogpost/'), 'Import from Medium')


class AdminSwitchSaveTests(TestCase):
    """The list switches post the list form in the background; a saved post must redirect."""

    def test_switching_a_project_off_saves_and_hides_it_from_works(self):
        from django.contrib.auth.models import User
        self.client.force_login(User.objects.create_superuser('sw', 's@example.com', 'x'))
        CaseStudy.objects.all().delete()
        case = CaseStudy.objects.create(title='Switch me', slug='switch-me', is_published=True, show_on_works=True)
        res = self.client.post('/admin/portfolio/casestudy/', {
            'form-TOTAL_FORMS': '1', 'form-INITIAL_FORMS': '1', 'form-0-id': str(case.pk),
            'form-0-is_published': 'on', 'form-0-order': '10', '_save': 'Save'})
        self.assertEqual(res.status_code, 302)
        case.refresh_from_db()
        self.assertFalse(case.show_on_works)
        self.assertNotContains(self.client.get('/works/'), 'Switch me')


class HiddenPageTests(TestCase):
    """"Hide from site" must work for every listed page, even while the owner is logged in."""

    def test_hidden_pages_are_gone_and_leave_the_menu(self):
        from django.contrib.auth.models import User
        self.client.force_login(User.objects.create_superuser('hider', 'h@example.com', 'x'))
        for slug in ('works', 'contact', 'about', 'products'):
            page, _ = Page.objects.update_or_create(slug=slug, defaults={'title': slug, 'is_published': True})
            NavItem.objects.get_or_create(url='/%s/' % slug, location='header', defaults={'label': slug})
            self.client.post('/admin/switch/page/%d/' % page.pk)
            self.assertEqual(self.client.get('/%s/' % slug).status_code, 404, slug)
            self.assertEqual(self.client.get('/%s/?preview=1' % slug).status_code, 200, slug)
            self.assertNotContains(self.client.get('/'), 'href="/%s/">%s<' % (slug, slug))
            self.client.post('/admin/switch/page/%d/' % page.pk)
            self.assertEqual(self.client.get('/%s/' % slug).status_code, 200, slug)


class DetailBreadcrumbTests(TestCase):
    def test_detail_pages_never_put_the_title_or_address_in_the_path(self):
        from .models import BlogPost
        BlogPost.objects.create(title='A very long secret title', slug='a-very-long-secret-title', body='x', is_published=True)
        project('Zed', overview='x')
        post = self.client.get('/blog/a-very-long-secret-title/').content.decode()
        self.assertIn('blog/details', post)
        self.assertIn('<span>Details</span>', post)
        self.assertEqual(post.count('A very long secret title'), post.count('<h1>A very long secret title</h1>') + post.count('<title>A very long secret title'))
        self.assertNotIn('blog/a-very-long', post.split('b-path')[1].split('</div>')[0])
        case = self.client.get('/case-studies/zed/').content.decode()
        self.assertIn('case-studies/details', case)
        self.assertNotIn('case-studies/zed', case.split('b-path')[1].split('</div>')[0])


class BlogListTests(TestCase):
    def test_long_lists_are_split_into_pages_and_keep_the_chosen_topic(self):
        from .models import BlogPost
        for n in range(14):
            BlogPost.objects.create(title=f'Post {n}', slug=f'post-{n}', body='x', tags='ux', is_published=True)
        first = self.client.get('/blog/?tag=ux').content.decode()
        self.assertEqual(first.count('class="bl-card"'), 6)
        self.assertIn('page=2', first)
        self.assertIn('tag=ux', first.split('Older')[0].rsplit('href="', 1)[1])
        self.assertEqual(self.client.get('/blog/?tag=ux&page=3').content.decode().count('class="bl-card"'), 2)


class MediumLayoutTests(TestCase):
    def test_a_medium_post_gets_headings_and_no_repeated_cover(self):
        from .medium import tidy
        html = '<figure><img src="https://x/c.png" /></figure><p>Intro.</p><p><strong>Common tasks:</strong></p><p>Body <strong>bold</strong> text.</p>'
        out = tidy(html, 'https://x/c.png')
        self.assertNotIn('c.png', out)
        self.assertIn('<h2>Common tasks</h2>', out)
        self.assertIn('<strong>bold</strong>', out)

    def test_post_page_lists_html_headings_in_the_side_list(self):
        from .models import BlogPost
        BlogPost.objects.create(title='M', slug='m', body='<p>Hi.</p><h2>Common tasks</h2><p>x</p>', is_published=True)
        page = self.client.get('/blog/m/').content.decode()
        self.assertIn('<h2 id="common-tasks">Common tasks</h2>', page)
        self.assertIn('href="#common-tasks"', page)

    def test_medium_tags_read_like_names(self):
        from .medium import nice_tag
        self.assertEqual(nice_tag('ux-design'), 'UX design')
        self.assertEqual(nice_tag('product-design'), 'Product design')

    def test_cover_is_dropped_even_when_a_line_comes_first(self):
        from .medium import tidy
        out = tidy('<p>Intro line.</p><figure><img src="https://x/c.png" /></figure><p>Next.</p>', 'https://x/c.png')
        self.assertNotIn('c.png', out)


class LogoIsHomeTests(TestCase):
    def test_logo_goes_home_and_the_top_menu_has_no_home_link(self):
        from .models import NavItem
        NavItem.objects.create(label='Home', url='/', location='header', order=0)
        NavItem.objects.create(label='Works', url='/works/', location='header', order=1)
        page = self.client.get('/works/').content.decode()
        self.assertIn('<a href="/" class="b-brand"', page)
        menu = page.split('id="nav-menu"')[1].split('</nav>')[0]
        self.assertIn('Works', menu)
        self.assertNotIn('>Home<', menu)
