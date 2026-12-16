from django.shortcuts import render, get_object_or_404, redirect
from django.http import Http404
from django.core.mail import send_mail
from .contact_mail import guess_topic, send_notification
from django.conf import settings
from django.utils.html import escape
import logging
logger = logging.getLogger(__name__)
from .models import BoardGroup, AboutProfile, AboutSection, Stat, TickerLine, ValueCard, Testimonial, ClientLogo, CaseStudy, ContentBlock, Page, Product, ContactMessage, SiteSettings


def _first_text(case, stages, limit=230):
    """Whole sentences of real case-study text for the given stages (never cut mid-sentence)."""
    import re as _re
    from django.utils.html import strip_tags
    for st in stages:
        for b in case.blocks.filter(enabled=True, stage=st, block_type='text').order_by('order', 'id'):
            t = ' '.join(strip_tags(_re.sub(r'<[^>]+>', ' ', b.body or '')).split())
            t = _re.sub(r'([a-z)])([.!?])([A-Z])', r'\1\2 \3', t)
            if len(t) < 40:
                continue
            sentences = _re.findall(r'.+?[.!?:](?:\s|$)', t + ' ') or [t]
            out = ''
            for sent in sentences:
                if out and len(out) + len(sent) > limit:
                    break
                out = (out + ' ' + sent).strip()
                if len(out) >= 90:
                    break
            if len(out) > limit + 60:
                out = sentences[0].strip()
            if len(out) > limit + 60:
                continue
            return out.rstrip(':').rstrip()
    return ''


def _case_brief(case):
    rows = case.metric_rows
    result = ''
    if rows:
        r = rows[0]
        result = ('%s %s' % (r[0], r[1])).strip()
    return {
        'problem': _first_text(case, ['problem', 'briefing']),
        'evidence': _first_text(case, ['evidence', 'analysis']),
        'solution': _first_text(case, ['solution', 'strategy']),
        'result': result or _first_text(case, ['outcomes', 'report'], 120),
    }

def _case_numbers():
    ids = CaseStudy.objects.filter(is_published=True, show_on_works=True).order_by('works_order', 'pk').values_list('pk', flat=True)
    return {pk: i + 1 for i, pk in enumerate(ids)}


def _wall_cases():
    """Every published case ticked 'show on board', for the homepage investigation board."""
    nums = _case_numbers()
    cases = list(CaseStudy.objects.filter(is_published=True, show_on_board=True).order_by('order', 'id'))
    for c in cases:
        if c.pk not in nums:
            nums[c.pk] = max(nums.values(), default=0) + 1
        c.no = nums[c.pk]
        c.brief = _case_brief(c) if c.has_page else {}
        c.shot = c.card_image_src or c.works_image_src or c.cover_src
    cases.sort(key=lambda c: (not c.has_page, c.no))
    return cases


# Designed spots on the 1440 x 1180 board: (group position, case positions). Groups are named in admin.
BOARD_SPOTS = [
    ((440, 330), [(190, 165), (475, 115), (135, 420)]),
    ((1000, 330), [(950, 115), (1250, 165), (1305, 420)]),
    ((360, 690), [(130, 690), (190, 945)]),
    ((590, 850), [(455, 1060)]),
    ((1000, 760), [(1310, 680), (1295, 940), (1050, 1030), (790, 1050), (750, 830)]),
]
BOARD_HEIGHT, BOARD_ROW = 1180, 230
OVERFLOW_COLUMNS = (130, 366, 602, 838, 1074, 1310)


def _group_cases(wall):
    """[(group name, cases)] in admin order; unclaimed categories go to the catch-all group."""
    groups = list(BoardGroup.objects.filter(enabled=True))
    claimed = set().union(*[g.category_set for g in groups]) if groups else set()
    out, caught = [], False
    for g in groups:
        if g.category_set:
            members = [c for c in wall if (c.category or '').strip().lower() in g.category_set]
        elif not caught:
            members, caught = [c for c in wall if (c.category or '').strip().lower() not in claimed], True
        else:
            members = []
        out.append((g.name, members))
    if not caught:
        out.append(('Other work', [c for c in wall if (c.category or '').strip().lower() not in claimed]))
    return [(name, members) for name, members in out if members] if wall else []


def _pin(c, i, x, y):
    c.x, c.y = x, y
    c.tilt = (-2.5, 1.8, -1.2, 2.6, -1.8)[(c.no + i) % 5]
    m = c.metric_rows[0] if c.metric_rows else None
    c.clue = ('%s %s' % (m[0], m[1])).strip() if m else ''


def _crime_board(wall):
    """The first groups use the designed spots. Anything beyond them is pinned in rows added
    underneath, and the board grows to fit."""
    named = _group_cases(wall)
    # keep each group at its designed place even when an earlier group is empty
    order = list(BoardGroup.objects.filter(enabled=True).values_list('name', flat=True))
    leads, spare, extra_groups = [], [], []
    for name, members in named:
        index = order.index(name) if name in order else len(order)
        if index < len(BOARD_SPOTS):
            hub, slots = BOARD_SPOTS[index]
            for i, (c, (x, y)) in enumerate(zip(members, slots)):
                _pin(c, i, x, y)
            lead = {'name': name, 'x': hub[0], 'y': hub[1], 'cases': members}
            spare += members[len(slots):]
            leads.append(lead)
        else:
            extra_groups.append((name, members))

    height = BOARD_HEIGHT

    def rows(cases, top):
        for i, c in enumerate(cases):
            row, column = divmod(i, len(OVERFLOW_COLUMNS))
            _pin(c, i, OVERFLOW_COLUMNS[column], top + row * BOARD_ROW + BOARD_ROW // 2)
        return top + -(-len(cases) // len(OVERFLOW_COLUMNS)) * BOARD_ROW

    height = rows(spare, height)
    for name, members in extra_groups:
        leads.append({'name': name, 'x': 720, 'y': height + 40, 'cases': members})
        height = rows(members, height + 80)
    return leads, height


def _exhibits(case, n=2):
    """Real pictures filed in a case, to pin beside it as supporting evidence."""
    out = []
    for b in case.blocks.filter(enabled=True, stage__in=['evidence', 'problem', 'strategy', 'solution']).order_by('order'):
        srcs = [b.image_src] if b.image_src else [r[0] for r in b.rows if r and r[0].startswith(('/', 'http'))] if b.block_type == 'gallery' else []
        for s in srcs:
            if s and len(out) < n:
                out.append({'src': s, 'stage': b.get_stage_display()})
                break
        if len(out) >= n:
            break
    return out


def home_view(request):
    case_studies = list(CaseStudy.objects.filter(is_published=True, show_on_home=True).order_by('order', 'id'))
    for _c in case_studies[:4]:
        _c.brief = _case_brief(_c)
    wall = _wall_cases()
    half = (len(wall) + 1) // 2
    sectors = []
    for c in wall:
        if c.category and c.category not in sectors:
            sectors.append(c.category)
    leads, board_height = _crime_board(wall)
    main = next((c for c in wall if c.pk == (wall[0].pk if wall else None)), None)
    exhibits = _exhibits(main) if main else []
    for e, (x, y) in zip(exhibits, [(700, 200), (330, 515)]):
        e['x'], e['y'], e['case'] = x, y, main.pk
    return render(request, 'index.html', {
        'leads': leads, 'exhibits': exhibits, 'board_height': board_height,
        'wall': wall, 'wall_left': wall[:half], 'wall_right': wall[half:], 'wall_sectors': sectors,
        'wall_closed': sum(1 for c in wall if c.has_page),
        'about': AboutProfile.objects.first(),
        'case_studies': case_studies,
        'archive_cases': list(CaseStudy.objects.filter(is_published=True).order_by('order', 'id'))[4:],
        'method_steps': method_steps(),
        'stats': Stat.objects.filter(enabled=True),
        'ticker_lines': TickerLine.objects.filter(enabled=True),
        'skill_list': [x.strip().title() for t in TickerLine.objects.filter(enabled=True) for x in t.text.split('|') if x.strip()][:12],
        'value_cards': ValueCard.objects.filter(enabled=True),
        'testimonials': Testimonial.objects.filter(enabled=True),
        'logo_cols': _split_cols(list(ClientLogo.objects.filter(enabled=True)), 4),
    })


def _split_cols(items, n):
    cols = [items[i::n] for i in range(n)]
    return cols


def works_view(request):
    if _hidden(Page.objects.filter(slug='works').first(), request):
        raise Http404("Page not found")
    projects = list(CaseStudy.objects.filter(is_published=True, show_on_works=True).order_by('works_order', 'order', 'id'))
    filters, counts = [], {}
    for i, p in enumerate(projects, 1):
        p.case_no = f"{i:03d}"
        rows = p.metric_rows
        p.brief = _case_brief(p) if p.has_page else {}
        p.outcome = rows[0] if rows else None          # (value, label, how) only when the admin filled it in
        if p.filter_group:
            counts[p.filter_group] = counts.get(p.filter_group, 0) + 1
            if p.filter_group not in [f[0] for f in filters]:
                filters.append((p.filter_group, p.category or p.filter_group.title()))
    filters = [(k, label, counts[k]) for k, label in filters]
    return render(request, 'pages/common/works.html', {'projects': projects, 'filters': filters, 'total': len(projects), 'hero_stats': [
        (len(projects), 'Case files'), (sum(1 for p in projects if p.has_page), 'With full reports'), (len(filters), 'Industries')]})

def products_view(request):
    if _hidden(Page.objects.filter(slug='products').first(), request):
        raise Http404("Page not found")
    products = list(Product.objects.filter(enabled=True))
    return render(request, 'pages/common/products.html', {
        'products': products,
        'hero_stats': [(len(products), 'Products'), (sum(1 for p in products if p.status == 'live'), 'Live now'),
                       (sum(1 for p in products if p.status in ('building', 'beta')), 'In build')],
        'live_count': sum(1 for p in products if p.status == 'live'),
        'building_count': sum(1 for p in products if p.status in ('building', 'beta')),
    })


UNLOCK_KEY = 'unlocked_case_studies'
LEGACY_FIELDS = [('overview', 'Overview'), ('role_and_timeline', 'Role & Timeline'), ('problem_statement', 'Problem Statement'),
                 ('challenges', 'Challenges'), ('goals', 'Goals'), ('research', 'Research'),
                 ('approach_and_ia', 'Approach & IA'), ('wireframes', 'Wireframes'), ('visual_design', 'Visual Design'),
                 ('testing_and_impact', 'Testing & Impact'), ('conclusion_and_learnings', 'Conclusion & Learnings')]


def build_sections(case_study):
    """Group enabled blocks into sections. A block with a nav_label (or any raw-HTML block) starts a new section."""
    blocks = list(case_study.blocks.filter(enabled=True))
    if not blocks:  # older records: fall back to the plain text fields
        for field, label in LEGACY_FIELDS:
            text = getattr(case_study, field)
            if text and text.strip():
                blocks.append(ContentBlock(block_type='text', nav_label=label, heading=label, body=text))
    sections = []
    for b in blocks:
        starts = (not sections) or bool(b.nav_label) or b.block_type == 'html' or sections[-1]['raw']
        if starts:
            from .templatetags.portfolio_tags import anchor_for
            sections.append({'anchor': anchor_for(b), 'label': b.nav_label, 'blocks': [b], 'raw': b.block_type == 'html'})
        else:
            sections[-1]['blocks'].append(b)
    return sections


LEGACY_STAGE = {'overview': 'briefing', 'role_and_timeline': 'briefing', 'problem_statement': 'problem', 'challenges': 'problem',
                'goals': 'problem', 'research': 'evidence', 'approach_and_ia': 'strategy', 'wireframes': 'solution',
                'visual_design': 'solution', 'testing_and_impact': 'validation', 'conclusion_and_learnings': 'outcomes'}


def build_stages(case_study, sections, dup_decisions, dup_reflection):
    """Group the sections' blocks into the ten investigation stages, in order. Only stages that have content are returned.
    Blocks with no stage continue the previous block's stage (the first one defaults to the briefing)."""
    from .models import ContentBlock as CB
    order = [k for k, _ in CB.STAGES]
    labels = dict(CB.STAGES)
    legacy = {label: key for key, label in LEGACY_FIELDS}
    groups = {k: {'key': k, 'name': labels[k], 'items': [], 'extras': []} for k in order}
    current, exhibit = 'briefing', 0
    for sec in sections:
        for b in sec['blocks']:
            st = b.stage if b.stage in groups else ''
            if not st and not case_study.blocks.exists():
                st = LEGACY_STAGE.get(next((f for f, l in LEGACY_FIELDS if l == b.nav_label), ''), '')
            current = st or current
            n = 0
            if b.block_type in ('image', 'compare') and b.caption:
                exhibit += 1
                n = exhibit
            groups[current]['items'].append({'b': b, 'raw': b.block_type == 'html', 'exhibit': n})
    if case_study.decision_rows and not dup_decisions:
        groups['strategy']['extras'].append('decisions')
    if case_study.accessibility_notes:
        groups['solution']['extras'].append('accessibility')
    if case_study.reflection and not dup_reflection:
        groups['outcomes']['extras'].append('reflection')
    out = []
    for k in order:
        g = groups[k]
        if g['items'] or g['extras']:
            g['n'] = len(out) + 1
            g['id'] = 'stage-' + k
            out.append(g)
    return out



def case_board(stages):
    """One node per stage of the report: a line of its text and the pictures filed under it."""
    import re as _re
    from django.utils.html import strip_tags
    nodes = []
    for g in stages:
        text, shots = '', []
        for it in g['items']:
            b = it['b']
            body = b.body or ''
            if it['raw']:
                shots += _re.findall(r'<img[^>]+src=["\']([^"\']+)', body)
            else:
                shots += [x for x in (b.image_src, b.image2_src) if x]
                if b.block_type == 'gallery':
                    shots += [r[0] for r in b.rows if r and r[0]]
            if not text:
                plain = ' '.join(strip_tags(_re.sub(r'<[^>]+>', ' ', body if not it['raw'] else ' '.join(_re.findall(r'<p[^>]*>(.*?)</p>', body, _re.S)))).split())
                if len(plain) >= 30:
                    text = plain
                elif b.heading:
                    text = b.heading
        shots = list(dict.fromkeys(shots))
        nodes.append({'g': g, 'text': text, 'shots': shots[:3], 'more': max(0, len(shots) - 3)})
    return nodes


def _unlocked(request, cs):
    return cs.pk in request.session.get(UNLOCK_KEY, [])


def case_study_detail_view(request, slug):
    qs = CaseStudy.objects.all() if request.user.is_staff else CaseStudy.objects.filter(is_published=True)
    case_study = get_object_or_404(qs, slug=slug)

    if case_study.is_protected and not request.user.is_staff and not _unlocked(request, case_study):
        error = ''
        status = 200
        if request.method == 'POST':
            tries = request.session.get('cs_tries', 0)
            if tries >= 8:
                error, status = 'Too many tries. Wait a bit, or ask me for the password.', 429
            elif case_study.check_password(request.POST.get('password', '')):
                request.session[UNLOCK_KEY] = request.session.get(UNLOCK_KEY, []) + [case_study.pk]
                request.session['cs_tries'] = 0
                return redirect(request.path)
            else:
                request.session['cs_tries'] = tries + 1
                error, status = 'Wrong password. Try again.', 401
        return render(request, 'pages/case_studies/case_study_locked.html', {'case_study': case_study, 'error': error}, status=status)

    sections = build_sections(case_study)
    dup_decisions = any('decision' in (x['label'] or '').lower() for x in sections)
    dup_reflection = any('reflect' in (x['label'] or '').lower() for x in sections)
    stages = build_stages(case_study, sections, dup_decisions, dup_reflection)
    ordered = list(CaseStudy.objects.filter(is_published=True, show_on_works=True).order_by('works_order', 'pk'))
    ids = [c.pk for c in ordered]
    case_no = ids.index(case_study.pk) + 1 if case_study.pk in ids else None
    next_case = prev_case = None
    if case_no and len(ordered) > 1:
        next_case = ordered[case_no % len(ordered)]
        prev_case = ordered[case_no - 2]
    return render(request, 'pages/case_studies/case_study_detail.html', {
        'case_study': case_study, 'sections': sections, 'stages': stages,
        'board_nodes': case_board(stages),
        'case_no': case_no, 'next_case': next_case, 'prev_case': prev_case,
        'dup_decisions': dup_decisions, 'dup_reflection': dup_reflection,
        'preview': not case_study.is_published,
    })


def _hidden(page, request):
    """A page switched off in admin is gone for everyone. The owner can still look with ?preview."""
    return page is not None and not page.is_published and not (request.user.is_staff and 'preview' in request.GET)


def page_detail_view(request, slug):
    # Map specific slugs to their custom templates so no design is lost
    custom_templates = {
        'about': 'pages/common/whyme.html',
        'skills': 'pages/common/skills.html',
        'works': 'pages/common/works.html',
        'thank-you': 'pages/common/thank-you.html',
        'coming-soon': 'pages/common/comingsoon.html',
    }

    try:
        page = Page.objects.get(slug=slug)
    except Page.DoesNotExist:
        page = None
        # Gracefully handle known slugs that might not be created in the DB yet
        if slug in ['blogs', 'terms-and-conditions', 'hackathons']:
            return render(request, 'pages/common/comingsoon.html')
        elif slug not in custom_templates:
            raise Http404("Page not found")
    
    template_name = custom_templates.get(slug, 'pages/common/dynamic_page.html')
    
    if _hidden(page, request):
        raise Http404("Page not found")
    context = {'page': page}
    if slug == 'about':
        context['about'] = AboutProfile.objects.first() or AboutProfile()
        context['about_sections'] = AboutSection.objects.filter(enabled=True).prefetch_related('activities')
        context.update(_about_dossier_context())
        
    return render(request, template_name, context)


METHOD_STEPS = {
    'briefing': 'Understand the request, the people and the stakes.',
    'evidence': 'Gather research, data and what users actually do.',
    'problem': 'Name the real problem, not the first symptom.',
    'analysis': 'Look for patterns across the evidence.',
    'findings': 'State what the evidence proves.',
    'strategy': 'Form a hypothesis and a design direction.',
    'solution': 'Design the flows, screens and system.',
    'validation': 'Prototype and test it with users.',
    'report': 'Hand over the final, documented solution.',
    'outcomes': 'Measure results and record what I learned.',
}

def method_steps():
    from .models import ContentBlock as _CB, SiteText
    edited = dict(SiteText.objects.filter(key__startswith='method.').values_list('key', 'value'))
    return [{'n': i + 1, 'label': lab, 'text': edited.get('method.' + k) or METHOD_STEPS.get(k, '')} for i, (k, lab) in enumerate(_CB.STAGES)]


def sitemap_view(request):
    cases = CaseStudy.objects.filter(is_published=True, access='public').order_by('order', 'id')
    from .models import BlogPost
    hidden = set(Page.objects.filter(is_published=False).values_list('slug', flat=True))
    fixed = [f for f in ['', 'works/', 'about/', 'products/', 'contact/', 'blog/'] if f.rstrip('/') not in hidden]
    built_in = {'about', 'works', 'contact', 'skills', 'coming-soon', 'thank-you'}
    pages = [f'{p.slug}/' for p in Page.objects.filter(is_published=True).order_by('slug') if p.slug not in built_in]
    paths = fixed + [f'blog/{b.slug}/' for b in BlogPost.objects.filter(is_published=True)] + pages + [c.card_link.lstrip('/') for c in cases if c.has_page]
    return render(request, 'sitemap.xml', {'paths': paths}, content_type='application/xml')

def _about_dossier_context():
    """Real, admin-editable data for the About dossier. Nothing here is invented:
    capabilities come from the skills-tape lines, published case categories and stats."""
    from .models import TimelineEntry
    practice, seen = [], set()
    for line in TickerLine.objects.filter(enabled=True, style='secondary'):
        for part in line.text.split('|'):
            item = part.strip().title().replace('Ux ', 'UX ').replace('Ui ', 'UI ')
            if item and item.lower() not in seen:
                seen.add(item.lower()); practice.append(item)
    industries, seen = [], set()
    cases = list(CaseStudy.objects.filter(is_published=True).order_by('order', 'id'))
    for c in cases:
        for part in (c.category or '').split('/'):
            item = part.strip()
            if item and item.lower() not in seen and item.lower() != 'freelance':
                seen.add(item.lower()); industries.append(item)
    entries = TimelineEntry.objects.filter(enabled=True)
    return {
        'method_steps': method_steps(),
        'about_stats': Stat.objects.filter(enabled=True),
        'about_practice': practice,
        'about_industries': industries,
        'about_cases': [c for c in cases if c.has_page and c.show_on_works][:6],
        'about_experience': entries.filter(kind='experience'),
        'about_education': entries.filter(kind='education'),
        'about_certifications': entries.filter(kind='certification'),
    }

def send_automated_whatsapp(phone, message, apikey=None):
    """
    Sends an automated WhatsApp notification directly to the admin's phone.
    Uses the free CallMeBot WhatsApp Gateway.
    Returns: (success: bool, detail: str)
    """
    import urllib.parse
    import urllib.request
    
    clean_phone = ''.join(c for c in str(phone) if c.isdigit())
    if not clean_phone:
        return False, "No phone number provided"
    if not apikey:
        return False, "No CallMeBot API key provided"

    try:
        # CallMeBot accepts international format e.g. +919876543210
        phone_param = f"+{clean_phone}" if not clean_phone.startswith("+") else clean_phone
        encoded_text = urllib.parse.quote(message)
        url = f"https://api.callmebot.com/whatsapp.php?phone={phone_param}&text={encoded_text}&apikey={apikey.strip()}"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/1.0)'})
        with urllib.request.urlopen(req, timeout=12) as response:
            body = response.read().decode('utf-8', errors='ignore')
            if "error" in body.lower():
                print(f"[Automated WhatsApp Error]: CallMeBot error: {body}")
                return False, body
            print(f"[Automated WhatsApp Success]: Alert dispatched to {phone_param}")
            return True, body
    except Exception as e:
        print(f"[Automated WhatsApp Exception]: {e}")
        return False, str(e)


def contact_view(request):
    # Try to fetch the contact page from DB so admin text can be used if desired
    try:
        page = Page.objects.get(slug='contact')
    except Page.DoesNotExist:
        page = None
    if _hidden(page, request):
        raise Http404("Page not found")

    if request.method == 'POST':
        if request.POST.get('bot-field'):
            return redirect('thank-you')  # honeypot: silently drop bots
        name = request.POST.get('name', '').strip()
        email = request.POST.get('email', '').strip()
        phone = request.POST.get('fullPhone') or request.POST.get('phone', '').strip()
        message = request.POST.get('message', '').strip()

        if not (name and email and message):
            return render(request, 'pages/common/contact.html', {'page': page, 'error': 'Add your name, email and a message.'}, status=400)
        name, email, phone, message = name[:200], email[:254], phone[:40], message[:5000]

        # 1. Save to Database so inquiry is permanently stored
        contact_msg = ContactMessage.objects.create(
            name=name,
            email=email,
            phone=phone,
            message=message,
        )

        # 2. Determine recipient email from SiteSettings or settings.py
        site_settings = SiteSettings.objects.first()
        recipient_email = (
            (site_settings.contact_email if site_settings and site_settings.contact_email else None)
            or getattr(settings, 'CONTACT_NOTIFICATION_EMAIL', 'tejaalamanda331@gmail.com')
        )

        # 3. Email the owner, worded for what the message is about
        try:
            send_notification(recipient_email, contact_msg, guess_topic(message), request.build_absolute_uri('/admin/portfolio/contactmessage/'))
        except Exception:
            logger.exception("Contact form email failed")

        # 4. Automated WhatsApp message to admin's phone number
        whatsapp_raw = (site_settings.whatsapp_number if site_settings and site_settings.whatsapp_number else '') or getattr(settings, 'WHATSAPP_NUMBER', '')
        whatsapp_key = (site_settings.whatsapp_api_key if site_settings and site_settings.whatsapp_api_key else '') or getattr(settings, 'WHATSAPP_API_KEY', '')
        clean_wa = ''.join(c for c in str(whatsapp_raw) if c.isdigit())

        if clean_wa and whatsapp_key:
            wa_text = (
                f"🔔 *New Portfolio Inquiry*\n\n"
                f"👤 *Name:* {name}\n"
                f"📧 *Email:* {email}\n"
                f"📱 *Phone:* {phone}\n\n"
                f"💬 *Message:*\n{message}"
            )
            success, detail = send_automated_whatsapp(clean_wa, wa_text, whatsapp_key)
            if not success:
                print(f"[Contact Form] Automated WhatsApp notification failed: {detail}")

        return redirect('thank-you')
    
    return render(request, 'pages/common/contact.html', {'page': page})


def _visible_posts(request):
    from .models import BlogPost
    posts = BlogPost.objects.all()
    return posts if request.user.is_staff else posts.filter(is_published=True)


def blog_list_view(request):
    everything = list(_visible_posts(request))
    tags = []
    for post in everything:
        for t in post.tag_list:
            if t not in tags:
                tags.append(t)
    chosen = request.GET.get('tag', '')
    posts = [p for p in everything if chosen in p.tag_list] if chosen else everything
    from django.core.paginator import Paginator
    first = posts[:1] if not chosen else []
    rest = posts[1:] if not chosen else posts
    page = Paginator(rest, 6).get_page(request.GET.get('page'))
    if page.number > 1:
        first = []   # the big card belongs to the first page only
    return render(request, 'pages/common/blog.html', {'featured': first, 'page': page, 'posts': page.object_list,
                                                      'total': len(everything), 'tags': tags, 'chosen': chosen,
                                                      'hero_stats': [(len(everything), 'Posts'), (len(tags), 'Topics'), (sum(p.minutes for p in everything), 'Minutes to read it all')]})


def blog_detail_view(request, slug):
    import re
    from django.shortcuts import get_object_or_404
    from django.utils.text import slugify
    posts = _visible_posts(request)
    post = get_object_or_404(posts, slug=slug)
    ordered = list(posts)
    i = ordered.index(post)
    newer = ordered[i - 1] if i > 0 else None
    older = ordered[i + 1] if i + 1 < len(ordered) else None
    body = re.sub(r'```.*?```', '', post.body, flags=re.S)
    toc = [(slugify(h), h) for h in re.findall(r'^## (.+)$', body, flags=re.M)]
    toc += [(slugify(h), h) for h in (re.sub(r'<[^>]+>', '', x).strip() for x in re.findall(r'<h2[^>]*>(.*?)</h2>', body, flags=re.S)) if h]
    return render(request, 'pages/common/blog_post.html', {'post': post, 'newer': newer, 'older': older, 'toc': toc})


def blog_feed_view(request):
    from .models import BlogPost
    return render(request, 'blog_feed.xml', {'posts': BlogPost.objects.filter(is_published=True)[:20]}, content_type='application/rss+xml')
