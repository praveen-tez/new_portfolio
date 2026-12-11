"""The admin dashboard, grouped by the part of the website each thing edits."""
import os

from django.contrib import admin
from django.contrib.admin.apps import AdminConfig
from django.contrib.staticfiles import finders

GROUPS = [
    ('Projects', ['CaseStudy', 'BoardGroup', 'MediaAsset']),
    ('Homepage', ['SiteSection', 'Stat', 'TickerLine', 'ValueCard', 'ClientLogo', 'Testimonial']),
    ('About page', ['AboutProfile', 'AboutSection', 'TimelineEntry']),
    ('Pages and text', ['Page', 'Product', 'SiteText']),
    ('Menus and links', ['NavItem', 'SocialLink', 'MobileNavigationLink']),
    ('Inbox and settings', ['ContactMessage', 'SiteSettings']),
]


ICONS = {
    'CaseStudy': 'fa-briefcase', 'BoardGroup': 'fa-diagram-project', 'MediaAsset': 'fa-images', 'SiteSection': 'fa-table-cells-large', 'Stat': 'fa-chart-simple',
    'TickerLine': 'fa-tape', 'ValueCard': 'fa-clone', 'ClientLogo': 'fa-building', 'Testimonial': 'fa-quote-left',
    'AboutProfile': 'fa-id-badge', 'AboutSection': 'fa-layer-group', 'TimelineEntry': 'fa-timeline', 'Page': 'fa-file-lines',
    'Product': 'fa-box', 'SiteText': 'fa-font', 'NavItem': 'fa-compass', 'SocialLink': 'fa-share-nodes',
    'MobileNavigationLink': 'fa-mobile-screen', 'ContactMessage': 'fa-envelope', 'SiteSettings': 'fa-gear',
    'User': 'fa-user', 'Group': 'fa-users',
}


# Shorter names for the side menu, where the group heading already gives the context.
MENU_NAMES = {'AboutProfile': 'Profile', 'AboutSection': 'Sections', 'TimelineEntry': 'Timeline', 'SiteText': 'Site texts',
              'MobileNavigationLink': 'Mobile menu', 'ContactMessage': 'Messages'}


class StudioAdminSite(admin.AdminSite):
    site_header = 'Portfolio studio'
    site_title = 'Portfolio studio'
    index_title = 'Dashboard'

    def each_context(self, request):
        # A file's timestamp goes in its address, so browsers never keep an outdated copy.
        stamps = {}
        for key, name in (('theme_version', 'admin-bureau.css'), ('previews_version', 'admin-previews.js'),
                          ('detail_css_version', 'admin-detail.css'), ('detail_js_version', 'admin-detail.js')):
            path = finders.find(name)
            stamps[key] = int(os.path.getmtime(path)) if path else 0
        return dict(super().each_context(request), **stamps)

    def index(self, request, extra_context=None):
        from .models import CaseStudy, ContactMessage
        projects, inbox = CaseStudy.objects.all(), ContactMessage.objects.all()
        return super().index(request, dict(extra_context or {}, stats=[
            ('All projects', projects.count(), 'portfolio/casestudy/'),
            ('Published', projects.filter(is_published=True).count(), 'portfolio/casestudy/?is_published__exact=1'),
            ('Hidden', projects.filter(is_published=False).count(), 'portfolio/casestudy/?is_published__exact=0'),
            ('Unread messages', inbox.filter(is_read=False).count(), 'portfolio/contactmessage/?is_read__exact=0'),
        ], recent_projects=projects.order_by('-pk')[:8], recent_messages=inbox.order_by('-created_at')[:5]))

    def get_app_list(self, request, app_label=None):
        apps = super().get_app_list(request, app_label)
        for a in apps:
            for m in a['models']:
                m['icon'] = ICONS.get(m['object_name'], 'fa-folder')
                m['menu_name'] = MENU_NAMES.get(m['object_name'], m['name'])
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
