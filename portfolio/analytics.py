"""Counts visits to the public site without cookies or personal data (day, page, source site, device type only)."""
import re
from urllib.parse import urlparse

from django.db.models import F
from django.utils import timezone

SKIP_PREFIXES = ('/admin', '/static', '/media', '/assets', '/css', '/js', '/favicon', '/robots', '/sitemap', '/fixtures', '/api')
BOTS = re.compile(r'bot|crawl|spider|slurp|preview|monitor|curl|wget|python-requests|headless|lighthouse', re.I)
PHONE = re.compile(r'mobile|android|iphone|ipod', re.I)
TABLET = re.compile(r'ipad|tablet', re.I)


def source_of(referer, own_host):
    host = (urlparse(referer or '').hostname or '').lower()
    host = host[4:] if host.startswith('www.') else host
    return '' if not host or host == own_host.split(':')[0].lower() else host[:120]


def device_of(agent):
    return 'tablet' if TABLET.search(agent) else 'mobile' if PHONE.search(agent) else 'desktop'


class VisitCounterMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        try:
            self.count(request, response)
        except Exception:  # counting must never break a page
            pass
        return response

    def count(self, request, response):
        from .models import PageView
        agent = request.META.get('HTTP_USER_AGENT', '')
        user = getattr(request, 'user', None)
        if (request.method != 'GET' or response.status_code != 200 or not agent or BOTS.search(agent) or request.path.startswith(SKIP_PREFIXES)
                or (user is not None and user.is_staff) or '.' in request.path.rsplit('/', 1)[-1]
                or 'text/html' not in response.get('Content-Type', '')):
            return
        keys = dict(date=timezone.localdate(), path=request.path[:300], source=source_of(request.META.get('HTTP_REFERER'), request.get_host()), device=device_of(agent))
        row, _ = PageView.objects.get_or_create(**keys)
        PageView.objects.filter(pk=row.pk).update(views=F('views') + 1)
