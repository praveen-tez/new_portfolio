import re
from django import template
from django.utils.html import format_html, escape
from django.utils.safestring import mark_safe
from django.utils.text import slugify
from django.template.defaultfilters import linebreaks

register = template.Library()


@register.filter
def rich(text):
    """Admin-authored text: raw HTML if it already has tags, otherwise paragraphs."""
    text = text or ""
    if '<' in text and '>' in text:
        return mark_safe(text)
    return mark_safe(linebreaks(escape(text)))


@register.filter
def article(text):
    """Blog text. Blank line = new paragraph. ## heading, ### small heading, > quote, * list, ![words](picture) a picture,
    ``` fences a block of code, `like this` is inline code, **bold**. Ready made HTML is left as it is."""
    text = (text or '').replace('\r', '').strip()
    if ('<p' in text or '<h2' in text) and '```' not in text and '\n## ' not in '\n' + text:
        return mark_safe(re.sub(r'<h2>(.*?)</h2>', lambda m: '<h2 id="%s">%s</h2>' % (slugify(re.sub(r'<[^>]+>', '', m.group(1))), m.group(1)), text, flags=re.S))

    def inline(t):
        t = escape(t)
        t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
        return re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)

    out, para, code, in_code = [], [], [], False

    def flush():
        if not para:
            return
        block = '\n'.join(para).strip()
        para.clear()
        pic = re.match(r'^!\[(.*?)\]\((.+?)\)$', block)
        if block.startswith('### '):
            out.append('<h3>%s</h3>' % inline(block[4:]))
        elif block.startswith('## '):
            out.append('<h2 id="%s">%s</h2>' % (slugify(block[3:]), inline(block[3:])))
        elif pic:
            out.append('<figure><img src="%s" alt="%s" loading="lazy" /><figcaption>%s</figcaption></figure>' % (escape(pic.group(2)), escape(pic.group(1)), escape(pic.group(1))))
        elif block.startswith('> '):
            out.append('<blockquote>%s</blockquote>' % inline(' '.join(l[2:] if l.startswith('> ') else l for l in block.split('\n'))))
        elif block.startswith('* '):
            out.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % inline(l[2:]) for l in block.split('\n') if l.startswith('* ')))
        else:
            out.append('<p>%s</p>' % inline(block).replace('\n', '<br>'))

    for line in text.split('\n'):
        if line.strip().startswith('```'):
            if in_code:
                out.append('<pre><code>%s</code></pre>' % escape('\n'.join(code)))
                code, in_code = [], False
            else:
                flush()
                in_code = True
            continue
        if in_code:
            code.append(line)
        elif not line.strip():
            flush()
        else:
            para.append(line)
    flush()
    return mark_safe('\n'.join(out))


@register.simple_tag
def icon(obj, css_class=""):
    """Render an item's icon: uploaded/path image first, then an icon-font class."""
    src = getattr(obj, 'icon_src', '') or ''
    cls = getattr(obj, 'icon_class', '') or ''
    if src:
        return format_html('<img class="{}" src="{}" alt="" aria-hidden="true" height="32" />', css_class, src)
    if cls:
        return format_html('<i class="{} {}" aria-hidden="true"></i>', cls, css_class)
    return ''


@register.filter
def anchor_for(block):
    return block.anchor or slugify(block.nav_label or block.heading or f"section-{block.pk}")


@register.simple_tag(takes_context=True)
def t(context, key, default=""):
    """Editable copy: {% t "works.title" "List of Projects" %}"""
    value = (context.get('texts') or {}).get(key)
    return mark_safe(value if value not in (None, "") else default)


@register.filter
def model_help(object_name):
    """The one-sentence explanation of an admin list, written for the site owner."""
    from portfolio.admin_site import MODEL_HELP
    return MODEL_HELP.get(object_name, "")


@register.simple_tag
def studio_parent(opts):
    """The screen a list belongs to (Pages or Settings), so breadcrumbs say where it lives. Empty when the list is a place of its own."""
    from django.urls import reverse
    from portfolio.admin_site import PLACES
    for place, label, name in (('pages', 'Pages', 'admin:studio_pages'), ('global', 'Settings', 'admin:studio_global')):
        if opts.model_name in PLACES[place]:
            return (label, reverse(name))
    return None
