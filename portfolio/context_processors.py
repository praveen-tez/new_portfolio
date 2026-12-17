from django.conf import settings as django_settings
from .models import Page, SiteText, MobileNavigationLink, SiteSettings, SiteSection, NavItem, SocialLink

def _without_hidden(links):
    """Drop menu links that lead to a page switched off in admin."""
    hidden = {f'/{slug}/' for slug in Page.objects.filter(is_published=False).values_list('slug', flat=True)}
    return [link for link in links if '/%s/' % link.url.strip('/') not in hidden]


def mobile_navigation(request):
    links = MobileNavigationLink.objects.filter(is_active=True).order_by('order')
    return {
        'mobile_nav_links': _without_hidden(links)
    }

def site_settings(request):
    settings_obj, created = SiteSettings.objects.get_or_create(pk=1)
    return {
        'site_settings': settings_obj,
        'site_url': settings_obj.site_url.rstrip('/'),
        'share_image': settings_obj.absolute(settings_obj.share_image_url),
    }


class _Sec:
    """Fallback used when a homepage section row does not exist yet."""
    enabled = True
    order = 0
    heading = description = button_label = button_url = ""


def site_content(request):
    sections = {k: _Sec() for k, _ in SiteSection.KEYS}
    for i, (k, _) in enumerate(SiteSection.KEYS):
        sections[k].order = i
    for sec in SiteSection.objects.all():
        sections[sec.key] = sec
    nav = _without_hidden(NavItem.objects.filter(enabled=True))
    # Pages that ask for a menu link are added after the hand-made links.
    nav += [NavItem(label=p.title, url=f'/{p.slug}/', location=p.menu)
            for p in Page.objects.filter(is_published=True).exclude(menu='').order_by('id')]
    return {
        'texts': dict(SiteText.objects.values_list('key', 'value')),
        'hs': sections,
        'nav_header': [n for n in nav if n.location == 'header'],
        'nav_footer': [n for n in nav if n.location == 'footer'],
        'nav_legal': [n for n in nav if n.location == 'legal'],
        'social_links': SocialLink.objects.filter(enabled=True),
    }
