"""The admin dashboard, grouped by the part of the website each thing edits."""
import os

from django.contrib import admin
from django.contrib.admin.apps import AdminConfig
from django.contrib.staticfiles import finders
from django.urls import reverse

GROUPS = [
    ('Projects', ['CaseStudy', 'BoardGroup', 'MediaAsset']),
    ('Homepage', ['SiteSection', 'Stat', 'TickerLine', 'ValueCard', 'ClientLogo', 'Testimonial']),
    ('About page', ['AboutProfile', 'AboutSection', 'TimelineEntry']),
    ('Pages and text', ['Page', 'BlogPost', 'Product', 'SiteText']),
    ('Menus and links', ['NavItem', 'SocialLink', 'MobileNavigationLink']),
    ('Inbox and settings', ['ContactMessage', 'SiteSettings']),
]


ICONS = {
    'CaseStudy': 'icon-briefcase', 'BoardGroup': 'icon-workflow', 'MediaAsset': 'icon-images', 'SiteSection': 'icon-layout-grid', 'Stat': 'icon-chart-no-axes-column',
    'TickerLine': 'icon-audio-lines', 'ValueCard': 'icon-copy', 'ClientLogo': 'icon-building-2', 'Testimonial': 'icon-quote',
    'AboutProfile': 'icon-contact', 'AboutSection': 'icon-layers', 'TimelineEntry': 'icon-git-commit-vertical', 'Page': 'icon-file-text',
    'Product': 'icon-package', 'BlogPost': 'icon-newspaper', 'SiteText': 'icon-type', 'NavItem': 'icon-compass', 'SocialLink': 'icon-share-2',
    'MobileNavigationLink': 'icon-smartphone', 'ContactMessage': 'icon-mail', 'SiteSettings': 'icon-settings',
    'User': 'icon-user', 'Group': 'icon-users',
}


# One plain sentence for every list: what it is, and what happens on the website when you change it.
MODEL_HELP = {
    'CaseStudy': 'Your projects. Each one appears on the homepage board, the Works page and its own page. Use the Add button to add one.',
    'BoardGroup': 'The lines of work on the homepage board (Government, Farming...). Say which project categories belong to each.',
    'MediaAsset': 'Pictures you uploaded. Copy a picture\'s address into any "picture" box to use it.',
    'SiteSection': 'The title, text and button of each block on the homepage. Switch a block off to hide it.',
    'Stat': 'The big numbers (like "10M+ users") on the homepage and About page.',
    'TickerLine': 'The scrolling lines of skills on the homepage. Separate items with the | sign.',
    'ValueCard': 'The cards that explain how you work, shown on the homepage.',
    'ClientLogo': 'The company logos shown as "clients I worked with".',
    'Testimonial': 'Quotes from people you worked with, shown on the homepage.',
    'AboutProfile': 'Your photo and the introduction at the top of the About page.',
    'AboutSection': 'The "what I work with" blocks on the About page, each with its own list.',
    'TimelineEntry': 'Your experience, education and certificates on the About page.',
    'Page': 'Extra pages such as Privacy Policy. Add one, and it can put its own link in a menu.',
    'Product': 'The products and experiments on the Products page.',
    'BlogPost': 'Articles for the Blog page. Write one, keep it as a draft, then publish it. Add its Medium link if it is also there.',
    'SiteText': 'Every fixed sentence on the site: buttons, headings, labels. Search for the words you see on the page, then change them.',
    'NavItem': 'The links in the top menu, the footer and the legal links at the bottom.',
    'SocialLink': 'Your social media icons in the footer.',
    'MobileNavigationLink': 'The extra links shown in the phone menu.',
    'ContactMessage': 'Messages sent through your contact form. Open one to read it.',
    'SiteSettings': 'Your name, logo, intro, numbers, links and alerts. One place for the basics of the whole site.',
}

# What people usually come here to do: (words on the button, one line of help, icon, admin address name)
TASKS = [
    ('Add a project', 'Show new work on your homepage and Works page.', 'icon-briefcase', 'admin:portfolio_casestudy_add'),
    ('Change the homepage', 'See every section, edit it, or switch it on and off.', 'icon-house', 'admin:studio_home'),
    ('Change fonts and colors', 'Restyle the whole website in one place.', 'icon-palette', 'admin:portfolio_sitesettings_changelist'),
    ('Change any sentence on the site', 'Search for the words you see, then rewrite them.', 'icon-type', 'admin:portfolio_sitetext_changelist'),
    ('Add a page', 'Privacy policy, Talks, anything else. It can add its own menu link.', 'icon-file-text', 'admin:portfolio_page_add'),
    ('Add a product', 'Put a new experiment on the Products page.', 'icon-package', 'admin:portfolio_product_add'),
    ('Change the menus', 'Top menu, footer and legal links.', 'icon-compass', 'admin:portfolio_navitem_changelist'),
    ('Edit the About page', 'Your photo, story, experience and education.', 'icon-contact', 'admin:portfolio_aboutprofile_changelist'),
    ('Read messages', 'See who wrote to you through the contact form.', 'icon-mail', 'admin:portfolio_contactmessage_changelist'),
]


# Shorter names for the side menu, where the group heading already gives the context.
MENU_NAMES = {'AboutProfile': 'Profile', 'AboutSection': 'Sections', 'TimelineEntry': 'Timeline', 'SiteText': 'Site texts',
              'MobileNavigationLink': 'Mobile menu', 'ContactMessage': 'Messages'}


# The Home page screen: (key, plain name, what it is, model that holds its items, words for the items, text edited in)
HOME_SECTIONS = [
    ('hero', 'Top of the page', 'Your name, headline and intro: the first thing visitors read.', None, '', 'settings'),
    ('stats', 'Numbers', 'The big figures, like "10M+ users".', 'Stat', 'numbers', 'section'),
    ('work', 'Projects board', 'The featured projects, grouped by line of work.', 'CaseStudy', 'projects', 'section'),
    ('ticker', 'Skills tape', 'The scrolling lines of skills.', 'TickerLine', 'lines', 'section'),
    ('values', 'Core values', 'The flip cards that explain how you work.', 'ValueCard', 'cards', 'section'),
    ('clients', 'Client logos', 'The companies you worked with.', 'ClientLogo', 'logos', 'section'),
    ('testimonials', 'Testimonials', 'Quotes from people you worked with.', 'Testimonial', 'quotes', 'section'),
    ('cta', 'Closing call to action', 'The last block, inviting visitors to get in touch.', None, '', 'section'),
]

# The Global screen: (heading, [(name, what it changes, icon, admin address name, extra query)])
GLOBAL_GROUPS = [
    ('Look of the website', [
        ('Fonts and colors', 'Heading and body fonts, accent, background and text colors.', 'icon-palette', 'admin:portfolio_sitesettings_changelist', ''),
        ('Logo and name', 'Your name, job title, logo and tab icon.', 'icon-signature', 'admin:portfolio_sitesettings_changelist', ''),
        ('Pictures library', 'Upload pictures and copy their address for any picture box.', 'icon-images', 'admin:portfolio_mediaasset_changelist', ''),
    ]),
    ('Menus and links', [
        ('Menus', 'Top menu, footer links and legal links.', 'icon-compass', 'admin:portfolio_navitem_changelist', ''),
        ('Social icons', 'Your social media icons in the footer.', 'icon-share-2', 'admin:portfolio_sociallink_changelist', ''),
        ('Phone menu', 'The extra links in the mobile menu.', 'icon-smartphone', 'admin:portfolio_mobilenavigationlink_changelist', ''),
    ]),
    ('Words and sharing', [
        ('Every sentence', 'Search any button, heading or label on the site and rewrite it.', 'icon-type', 'admin:portfolio_sitetext_changelist', ''),
        ('Footer text', 'The line at the very bottom of every page.', 'icon-footprints', 'admin:portfolio_sitesettings_changelist', ''),
        ('Search and sharing', 'How the site looks on Google and when a link is shared.', 'icon-search', 'admin:portfolio_sitesettings_changelist', ''),
        ('Alerts', 'Get a WhatsApp alert when someone writes to you.', 'icon-bell', 'admin:portfolio_sitesettings_changelist', ''),
    ]),
    ('Projects and people', [
        ('Board groups', 'The lines of work on the homepage project board.', 'icon-workflow', 'admin:portfolio_boardgroup_changelist', ''),
        ('Users', 'Who can sign in to this admin.', 'icon-user', 'admin:auth_user_changelist', ''),
        ('Groups', 'Sets of permissions you can give to users.', 'icon-users', 'admin:auth_group_changelist', ''),
    ]),
]

# Which screen each admin list belongs to, so the side menu can highlight where you are.
PLACES = {
    'pages': ('sitesection', 'stat', 'tickerline', 'valuecard', 'clientlogo', 'testimonial', 'page', 'blogpost', 'product', 'aboutprofile', 'aboutsection', 'timelineentry'),
    'projects': ('casestudy',),
    'messages': ('contactmessage',),
    'global': ('sitesettings', 'navitem', 'sociallink', 'mobilenavigationlink', 'sitetext', 'mediaasset', 'user', 'group', 'boardgroup'),
}


class StudioAdminSite(admin.AdminSite):
    site_header = 'Portfolio studio'
    site_title = 'Portfolio studio'
    index_title = 'Your website'

    def each_context(self, request):
        # A file's timestamp goes in its address, so browsers never keep an outdated copy.
        stamps = {}
        for key, name in (('theme_version', 'admin-bureau.css'), ('previews_version', 'admin-previews.js'),
                          ('detail_css_version', 'admin-detail.css'), ('modern_css_version', 'admin-modern.css'), ('detail_js_version', 'admin-detail.js')):
            path = finders.find(name)
            stamps[key] = int(os.path.getmtime(path)) if path else 0
        ctx = dict(super().each_context(request), studio_menu=self.studio_menu(request), **stamps)
        return ctx

    def studio_menu(self, request):
        """The few places in the side menu, with the one you are in marked."""
        path = request.path
        parts = [x for x in path.split('/') if x]
        model = parts[2] if len(parts) > 2 and parts[0] == 'admin' else ''
        screen = {'/admin/': 'dashboard', '/admin/home/': 'pages', '/admin/pages/': 'pages', '/admin/pages/about/': 'pages', '/admin/global/': 'global', '/admin/analytics/': 'analytics'}.get(path.rstrip('/') + '/', '')
        screen = screen or next((k for k, names in PLACES.items() if model in names), '')
        from .models import ContactMessage
        casestudy = reverse('admin:portfolio_casestudy_changelist')
        unread = ContactMessage.objects.filter(is_read=False).count()
        inbox = reverse('admin:portfolio_contactmessage_changelist')
        return [
            ('dashboard', 'Dashboard', 'How your site is doing', 'icon-gauge', reverse('admin:index'), ''),
            ('pages', 'Pages', 'Home, About, Products, Contact and your own pages', 'icon-file-text', reverse('admin:studio_pages'), ''),
            ('projects', 'Projects', 'Add, edit, hide or delete projects', 'icon-briefcase', casestudy, ''),
            ('messages', 'Messages', 'Who wrote to you', 'icon-mail', inbox, unread or ''),
            ('analytics', 'Analytics', 'Visits, popular pages and where people come from', 'icon-chart-line', reverse('admin:studio_analytics'), ''),
            ('global', 'Settings', 'Fonts, colors, logo, menus, wording, users', 'icon-settings', reverse('admin:studio_global'), ''),
        ], screen

    def get_urls(self):
        from django.urls import path
        wrap = self.admin_view
        return [
            path('home/', wrap(self.home_view), name='studio_home'),
            path('home/toggle/<str:key>/', wrap(self.toggle_section), name='studio_toggle'),
            path('pages/', wrap(self.pages_view), name='studio_pages'),
            path('pages/about/', wrap(self.about_view), name='studio_about'),
            path('reorder/<str:model>/', wrap(self.reorder), name='studio_reorder'),
            path('switch/<str:model>/<int:pk>/', wrap(self.switch), name='studio_switch'),
            path('global/', wrap(self.global_view), name='studio_global'),
            path('analytics/', wrap(self.analytics_view), name='studio_analytics'),
        ] + super().get_urls()

    def _screen(self, request, template, title, intro, **extra):
        from django.template.response import TemplateResponse
        return TemplateResponse(request, template, dict(self.each_context(request), title=title, intro=intro, **extra))

    def home_view(self, request):
        from django.apps import apps
        from .models import SiteSection
        for i, (key, _label) in enumerate(SiteSection.KEYS):
            SiteSection.objects.get_or_create(key=key, defaults={'order': (i + 1) * 10})
        rows = {sec.key: sec for sec in SiteSection.objects.all()}
        out = []
        for key, name, what, model, unit, edits in sorted(HOME_SECTIONS, key=lambda r: rows[r[0]].order):
            sec = rows[key]
            item = apps.get_model('portfolio', model) if model else None
            low = model.lower() if model else ''
            out.append({
                'id': sec.pk, 'key': key, 'name': name, 'what': what, 'on': sec.enabled, 'unit': unit,
                'count': item.objects.count() if item else None,
                'text_url': reverse('admin:portfolio_sitesettings_changelist') if edits == 'settings' else reverse('admin:portfolio_sitesection_change', args=[sec.pk]),
                'items_url': reverse(f'admin:portfolio_{low}_changelist') if item else '',
                'add_url': reverse(f'admin:portfolio_{low}_add') if item else '',
                'toggle_url': reverse('admin:studio_toggle', args=[key]),
            })
        return self._screen(request, 'admin/hub.html', 'Home page',
                            'These are the sections of your homepage, top to bottom. Edit the words, add or remove what is inside, or switch a section off to hide it from the website.',
                            kind='home', sections=[x for x in out if x['on']], hidden=[x for x in out if not x['on']],
                            reorder_url=reverse('admin:studio_reorder', args=['sitesection']))

    def toggle_section(self, request, key):
        from django.contrib import messages
        from django.shortcuts import redirect
        from .models import SiteSection
        if request.method == 'POST':
            sec = SiteSection.objects.filter(key=key).first()
            if sec:
                sec.enabled = not sec.enabled
                sec.save(update_fields=['enabled'])
                messages.success(request, f'{sec.get_key_display()} is now {"shown on" if sec.enabled else "hidden from"} the homepage.')
        return redirect('admin:studio_home')

    def pages_list(self):
        """Every page of the website, built-in and the user's own, with what you can do to each."""
        from .models import Page
        built_in = [
            ('Home', '/', 'The homepage and all its sections.', reverse('admin:studio_home'), 'Edit'),
            ('About', '/about/', 'Your photo, story, skills and timeline.', reverse('admin:studio_about'), 'Edit'),
            ('Works', '/works/', 'All your projects.', reverse('admin:portfolio_casestudy_changelist'), 'Edit'),
            ('Blog', '/blog/', 'Articles you write.', reverse('admin:portfolio_blogpost_changelist'), 'Edit'),
            ('Products', '/products/', 'Products and experiments.', reverse('admin:portfolio_product_changelist'), 'Edit'),
            ('Contact', '/contact/', 'The contact form and its wording.', reverse('admin:portfolio_sitetext_changelist') + '?q=contact', 'Edit'),
        ]
        own = [{'title': p.title, 'path': f'/{p.slug}/', 'published': p.is_published, 'edit': reverse('admin:portfolio_page_change', args=[p.pk]), 'switch': reverse('admin:studio_switch', args=['page', p.pk]),
                'delete': reverse('admin:portfolio_page_delete', args=[p.pk])} for p in Page.objects.all().order_by('title')]
        return built_in, own

    def pages_view(self, request):
        built_in, own = self.pages_list()
        return self._screen(request, 'admin/hub.html', 'Pages', 'Every page on your website. Open one to change what is on it, or add a new page of your own.',
                            kind='pages', built_in=built_in, own=own, add_url=reverse('admin:portfolio_page_add'))

    def about_view(self, request):
        from .models import AboutProfile, AboutSection, TimelineEntry
        profile = AboutProfile.objects.first()
        rows = [{'id': x.pk, 'name': x.heading, 'what': x.subtitle or 'A block on the About page.', 'on': x.enabled,
                 'edit': reverse('admin:portfolio_aboutsection_change', args=[x.pk]), 'delete': reverse('admin:portfolio_aboutsection_delete', args=[x.pk]),
                 'switch': reverse('admin:studio_switch', args=['aboutsection', x.pk])} for x in AboutSection.objects.all()]
        top = reverse('admin:portfolio_aboutprofile_change', args=[profile.pk]) if profile else reverse('admin:portfolio_aboutprofile_add')
        return self._screen(request, 'admin/hub.html', 'About page', 'The sections of your About page, top to bottom. Drag to reorder, edit or remove them, or add a new one.',
                            kind='about', sections=rows, reorder_url=reverse('admin:studio_reorder', args=['aboutsection']), add_url=reverse('admin:portfolio_aboutsection_add'),
                            top_url=top, timeline_url=reverse('admin:portfolio_timelineentry_changelist'), timeline_count=TimelineEntry.objects.count(),
                            view_url='/about/')

    REORDERABLE = {'sitesection': ('SiteSection', 'order'), 'aboutsection': ('AboutSection', 'order'), 'stat': ('Stat', 'order'), 'tickerline': ('TickerLine', 'order'),
                   'valuecard': ('ValueCard', 'order'), 'clientlogo': ('ClientLogo', 'order'), 'testimonial': ('Testimonial', 'order')}

    def reorder(self, request, model):
        """Drag-and-drop: the browser sends the new order of ids, we store it."""
        from django.apps import apps
        from django.http import HttpResponseBadRequest, JsonResponse
        if request.method != 'POST' or model not in self.REORDERABLE:
            return HttpResponseBadRequest('Cannot reorder this.')
        cls = apps.get_model('portfolio', self.REORDERABLE[model][0])
        ids = [int(i) for i in request.POST.get('ids', '').split(',') if i.strip().isdigit()]
        for n, pk in enumerate(ids, 1):
            cls.objects.filter(pk=pk).update(order=n * 10)
        return JsonResponse({'saved': len(ids)})

    def switch(self, request, model, pk):
        """Show or hide one item, then go back to the screen you were on."""
        from django.apps import apps
        from django.contrib import messages
        from django.shortcuts import redirect
        switchable = dict({k: (v[0], 'enabled') for k, v in self.REORDERABLE.items()}, page=('Page', 'is_published'))
        if request.method == 'POST' and model in switchable:
            cls, field = switchable[model]
            obj = apps.get_model('portfolio', cls).objects.filter(pk=pk).first()
            if obj is not None:
                setattr(obj, field, not getattr(obj, field))
                obj.save(update_fields=[field])
                messages.success(request, f'"{obj}" is now {"shown on" if getattr(obj, field) else "hidden from"} the website.')
        return redirect(request.POST.get('next') or 'admin:studio_pages')

    @staticmethod
    def chart(series, width=720, height=200, pad=8):
        """Turn a list of numbers into SVG path text for a line with an area under it."""
        top = max(max(series or [0]), 1)
        step = (width - 2 * pad) / max(len(series) - 1, 1)
        pts = [(pad + i * step, height - pad - (v / top) * (height - 2 * pad)) for i, v in enumerate(series)]
        line = ' '.join(('M' if i == 0 else 'L') + f'{x:.1f},{y:.1f}' for i, (x, y) in enumerate(pts))
        area = f'{line} L{pts[-1][0]:.1f},{height - pad} L{pts[0][0]:.1f},{height - pad} Z' if pts else ''
        return {'line': line, 'area': area, 'max': top, 'width': width, 'height': height, 'last': pts[-1] if pts else (0, 0)}

    def traffic(self, days):
        """Everything the Analytics screen and the dashboard show about visits in the last N days."""
        import datetime
        from django.db.models import Sum
        from .models import CaseStudy, ContactMessage, Page, PageView
        today = datetime.date.today()
        start = today - datetime.timedelta(days=days - 1)
        before = start - datetime.timedelta(days=days)
        rows = PageView.objects.filter(date__gte=start)
        per_day = dict(rows.values_list('date').annotate(n=Sum('views')))
        series = [per_day.get(start + datetime.timedelta(days=i), 0) for i in range(days)]
        total = sum(series)
        prev = PageView.objects.filter(date__gte=before, date__lt=start).aggregate(n=Sum('views'))['n'] or 0
        change = None if not prev else round((total - prev) * 100 / prev)

        titles = {'/': 'Home', '/works/': 'Works', '/about/': 'About', '/products/': 'Products', '/contact/': 'Contact'}
        titles.update({f'/case-studies/{c.slug}/': c.title for c in CaseStudy.objects.all()})
        titles.update({f'/{p.slug}/': p.title for p in Page.objects.all()})
        by_page = list(rows.values('path').annotate(n=Sum('views')).order_by('-n')[:8])
        by_source = list(rows.values('source').annotate(n=Sum('views')).order_by('-n')[:6])
        by_device = dict(rows.values_list('device').annotate(n=Sum('views')))

        def bars(items, label):
            top = max([i['n'] for i in items] or [1])
            return [{'label': label(i), 'n': i['n'], 'pct': round(i['n'] * 100 / top), 'share': round(i['n'] * 100 / total) if total else 0} for i in items]

        return {
            'days': days, 'total': total, 'change': change, 'series': series, 'chart': self.chart(series),
            'labels': [start, start + datetime.timedelta(days=days // 2), today],
            'pages': bars(by_page, lambda i: (titles.get(i['path'], i['path']), i['path'])),
            'sources': bars(by_source, lambda i: (i['source'] or 'Direct', '')),
            'devices': [(name, by_device.get(key, 0), round(by_device.get(key, 0) * 100 / total) if total else 0) for key, name in (('desktop', 'Desktop'), ('mobile', 'Mobile'), ('tablet', 'Tablet'))],
            'messages': ContactMessage.objects.filter(created_at__date__gte=start).count(),
            'best_day': max(series) if series else 0,
        }

    def analytics_view(self, request):
        days = int(request.GET.get('days', 30)) if request.GET.get('days', '30') in ('7', '30', '90') else 30
        return self._screen(request, 'admin/analytics.html', 'Analytics', 'How many people visit your website, which pages they read and where they come from.',
                            t=self.traffic(days), ranges=(7, 30, 90))

    def global_view(self, request):
        groups = [(h, [(n, w, i, reverse(u) + q) for n, w, i, u, q in items]) for h, items in GLOBAL_GROUPS]
        return self._screen(request, 'admin/hub.html', 'Settings', 'Things that change the whole website at once: how it looks, its menus and its wording.',
                            kind='global', groups=groups)

    def index(self, request, extra_context=None):
        from .models import CaseStudy, ContactMessage
        projects, inbox = CaseStudy.objects.all(), ContactMessage.objects.all()
        from django.urls import reverse
        t = self.traffic(30)
        from django.utils import timezone
        hour = timezone.localtime().hour
        greeting = 'Good morning' if hour < 12 else 'Good afternoon' if hour < 18 else 'Good evening'
        unread = inbox.filter(is_read=False).count()
        week = sum(t['series'][-7:])
        summary = [f'{week} visits this week', f'{unread} unread message{"s" if unread != 1 else ""}', f'{projects.filter(is_published=True).count()} projects live']
        return super().index(request, dict(extra_context or {}, t=t, greeting=greeting, summary=summary, quick=[
            ('Add a project', 'icon-plus', reverse('admin:portfolio_casestudy_add')),
            ('Add a page', 'icon-file-plus', reverse('admin:portfolio_page_add')),
        ], stats=[
            ('All projects', projects.count(), 'portfolio/casestudy/'),
            ('Published', projects.filter(is_published=True).count(), 'portfolio/casestudy/?is_published__exact=1'),
            ('Hidden', projects.filter(is_published=False).count(), 'portfolio/casestudy/?is_published__exact=0'),
            ('Unread messages', inbox.filter(is_read=False).count(), 'portfolio/contactmessage/?is_read__exact=0'),
        ], recent_projects=projects.order_by('-pk')[:6], recent_messages=inbox.order_by('-created_at')[:5]))

    def get_app_list(self, request, app_label=None):
        apps = super().get_app_list(request, app_label)
        for a in apps:
            for m in a['models']:
                m['icon'] = ICONS.get(m['object_name'], 'icon-folder')
                m['menu_name'] = MENU_NAMES.get(m['object_name'], m['name'])
                m['help'] = MODEL_HELP.get(m['object_name'], '')
            if a['app_label'] == 'auth':
                a['name'] = 'Access'
        if app_label:
            return apps
        mine = next((a for a in apps if a['app_label'] == 'portfolio'), None)
        if not mine:
            return apps
        models = {m['object_name']: m for m in mine['models']}
        groups = [dict(mine, name=name, models=[models.pop(k) for k in keys if k in models]) for name, keys in GROUPS]
        groups.append(dict(mine, name='Other', models=list(models.values())))
        return [g for g in groups if g['models']] + [a for a in apps if a is not mine]


class StudioAdminConfig(AdminConfig):
    default_site = 'portfolio.admin_site.StudioAdminSite'
