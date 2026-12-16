"""Bring posts in from Medium. Medium publishes every account as a public feed, so nothing needs a password or a key."""
import re
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from html import unescape

from django.utils.text import slugify

from .models import BlogPost

NS = {'c': 'http://purl.org/rss/1.0/modules/content/'}


def feed_address(text):
    """Accepts @name, name, a profile link, or the feed link itself."""
    text = (text or '').strip()
    if not text:
        return ''
    if '/feed/' in text:
        return text
    text = text.replace('https://', '').replace('http://', '').replace('www.', '')
    if text.startswith('medium.com/'):
        text = text[len('medium.com/'):]
    name = text.strip('/').split('/')[0]
    if not name.startswith('@') and '.' not in name:
        name = '@' + name
    return 'https://medium.com/feed/' + name


def tidy(html, cover=''):
    """Make Medium's markup fit the blog layout: no repeated cover picture, and a bold line standing alone becomes a heading."""
    if cover:
        first = re.search(r'<figure>\s*<img[^>]+src="%s"[^>]*/?>\s*</figure>' % re.escape(cover), html)
        if first and first.start() < 600:
            html = html[:first.start()] + html[first.end():]
    html = re.sub(r'<h[1-4][^>]*>(.*?)</h[1-4]>', r'<h2>\1</h2>', html, flags=re.S)
    html = re.sub(r'<p>\s*<strong>([^<]{3,90}?)\s*:?\s*</strong>\s*</p>', r'<h2>\1</h2>', html)
    return html.strip()


def nice_tag(tag):
    words = tag.replace('-', ' ').strip().split()
    words = [w.upper() if w.lower() in ('ux', 'ui', 'seo', 'ai') else w for w in words]
    return (' '.join(words)[:1].upper() + ' '.join(words)[1:]) if words else ''


def read_feed(xml_text):
    """Turn Medium's feed text into a list of plain dicts."""
    root = ET.fromstring(xml_text)
    posts = []
    for item in root.iter('item'):
        html = item.findtext('c:encoded', default='', namespaces=NS) or item.findtext('description', default='')
        html = re.sub(r'<(script|style|iframe)\b.*?</\1>', '', html, flags=re.S | re.I)
        html = re.sub(r'<img[^>]+medium\.com/_/stat[^>]*>', '', html)   # Medium's tracking pixel
        image = re.search(r'<img[^>]+src="([^"]+)"', html)
        text = unescape(re.sub(r'<[^>]+>', ' ', html))
        text = re.sub(r'\s+', ' ', text).strip()
        try:
            day = parsedate_to_datetime(item.findtext('pubDate')).date()
        except Exception:
            day = None
        posts.append({
            'title': (item.findtext('title') or '').strip(),
            'link': (item.findtext('link') or '').split('?')[0],
            'html': tidy(html, image.group(1) if image else ''), 'image': image.group(1) if image else '',
            'summary': text[:200].rsplit(' ', 1)[0] + ('...' if len(text) > 200 else ''),
            'tags': ', '.join(nice_tag(c.text) for c in item.findall('category') if c.text)[:200],
            'date': day,
        })
    return posts


def import_posts(posts):
    """Save new ones as drafts. A post already saved (same Medium link) is left alone. Returns (added, skipped)."""
    added = skipped = 0
    for p in posts:
        if not p['title'] or BlogPost.objects.filter(medium_url=p['link']).exists():
            skipped += 1
            continue
        base = slugify(p['title'])[:180] or 'post'
        slug, n = base, 2
        while BlogPost.objects.filter(slug=slug).exists():
            slug, n = f'{base}-{n}', n + 1
        kw = dict(title=p['title'][:200], slug=slug, summary=p['summary'][:300], body=p['html'], cover_image_url=p['image'][:255],
                  tags=p['tags'], medium_url=p['link'], is_published=False)
        if p['date']:
            kw['published_on'] = p['date']
        BlogPost.objects.create(**kw)
        added += 1
    return added, skipped


def fetch(address):
    req = urllib.request.Request(address, headers={'User-Agent': 'Mozilla/5.0 (blog importer)'})
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read().decode('utf-8', 'replace')
