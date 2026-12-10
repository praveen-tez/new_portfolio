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
