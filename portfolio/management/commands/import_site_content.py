"""Seed every admin-managed table from the current hand-built site.

Safe to run repeatedly: tables that already hold rows are left alone, and case studies that
already have content blocks are skipped unless --force is given. The static case-study files
are only READ, never modified.
"""
import re
from pathlib import Path

from bs4 import BeautifulSoup
from django.conf import settings
from django.core.management.base import BaseCommand

from portfolio.models import (AboutActivity, AboutProfile, AboutSection, SiteText, CaseStudy, ClientLogo, ContentBlock, NavItem, SiteSection, SiteSettings, SocialLink,
                              Stat, Testimonial, TickerLine, ValueCard)

ROOT = Path(settings.BASE_DIR)
CS_DIR = ROOT / 'pages' / 'case_studies'

# slug -> (static file, legacy url, filter group, category, works title)
STUDIES = {
    'itnt-hub': ('iTNT.html', '/project_4/', 'govtech', 'GovTech', 'iTNT Hub'),
    'naan-mudhalvan': ('naanmudhalvan.html', '/project_5/', 'govtech', 'GovTech', 'Naan Mudhalvan'),
    'farmrobo': ('farmrobo_drone.html', '/project_3/', 'agritech', 'AgriTech', 'FarmRobo - Drone'),
    'agrihitha-mobile': ('agrihithaa.html', '/project_2/', 'agritech', 'AgriTech', 'Agrihitha Mobile Apps'),
    'agrihitha': ('agrihitha_web.html', '/project_1/', 'agritech', 'AgriTech', 'Agrihitha Website'),
    'nutrifact': ('nutrifact.html', '/project_6/', 'healthtech', 'HealthCare', 'Nutrifact'),
    'zora': ('zora.html', '/project_11/', '', 'Travel', 'ZORA - Travel App'),
}
# works-page facts for projects that have no case-study page
EXTERNAL = {
    'task': ('govtech', 'GovTech', 'Telangana Academy for Skill and Knowledge', 'https://task.telangana.gov.in/'),
    'speed-exam': ('edtech', 'EdTech', 'SpeedExam', 'https://www.speedexam.net/'),
    'vitti-living': ('ecommerce', 'E-Commerce', 'Vitti Living', 'https://vittiliving.com'),
    'medcare': ('healthtech', 'HealthTech', 'Medcare', 'https://medcare-247.netlify.app/'),
    'visual-integra': ('ecommerce', 'Visual design', 'Visual Integra', 'https://visualintegra.netlify.app/'),
    'zenny-ai': ('edtech', 'FinTech', 'Zenny AI', 'https://zenny-ai.netlify.app/'),
}


def clean_html(text):
    return re.sub(r'\n\s*\n\s*\n+', '\n\n', text).strip()


def read_static(name):
    raw = (CS_DIR / name).read_text(encoding='utf-8')
    m = re.search(r'{% block content %}(.*?){% endblock %}', raw, re.S)
    return BeautifulSoup(m.group(1) if m else raw, 'html.parser'), raw


def clip_attrs(raw):
    """The iTNT page loops a muted YouTube clip with an inline script; carry its settings as data attributes."""
    v = re.search(r'youtube\.com/embed/([\w-]+)', raw)
    a = re.search(r'startTime\s*=\s*(\d+)', raw)
    b = re.search(r'endTime\s*=\s*(\d+)', raw)
    return (v.group(1), a.group(1), b.group(1)) if v and a and b else None


class Command(BaseCommand):
    help = 'Seed all dynamic content from the existing site and import the hand-built case studies as editable blocks.'

    def add_arguments(self, parser):
        parser.add_argument('--force', action='store_true', help='Re-import blocks even if a case study already has some.')

    # ------------------------------------------------------------------
    def handle(self, *args, **opts):
        self.seed_sections()
        self.seed_home_content()
        self.seed_nav_social()
        self.seed_texts()
        self.seed_about()
        self.seed_projects(opts['force'])
        self.stdout.write(self.style.SUCCESS('Import finished.'))

    # ------------------------------------------------------------------
    def seed_sections(self):
        defaults = {'hero': ('', '', '', ''), 'stats': ('', '', '', ''), 'work': ('', '', '', ''),
                    'values': ('My Core Values', 'Principles that guide how I design, collaborate, and lead projects with purpose.', '', ''),
                    'ticker': ('', '', '', ''),
                    'clients': ('Organizations I’ve Collaborated With', 'I’ve had the opportunity to design, lead, and contribute to digital experiences across various organizations, delivering meaningful solutions and real impact.', '', ''),
                    'testimonials': ('What People Say About My Work', 'A few words from collaborators and clients I’ve partnered with over the years.', 'Get in Touch', '/contact/'),
                    'cta': ('', '', '', '')}
        for i, (key, _) in enumerate(SiteSection.KEYS):
            h, d, bl, bu = defaults[key]
            SiteSection.objects.get_or_create(key=key, defaults=dict(order=i, heading=h, description=d, button_label=bl, button_url=bu))
        # keep the featured heading the owner already edited
        s = SiteSettings.objects.filter(pk=1).first()
        w = SiteSection.objects.get(key='work')
        if s and not w.heading:
            w.heading, w.description = s.featured_projects_title, s.featured_projects_description
            w.save()

    def seed_home_content(self):
        soup = BeautifulSoup((ROOT / 'legacy_static' / 'index.html').read_text(encoding='utf-8'), 'html.parser')
        s = SiteSettings.objects.filter(pk=1).first()
        if s and not Stat.objects.exists():
            for i in range(1, 5):
                Stat.objects.create(value=getattr(s, f'stat_{i}_number'), label=getattr(s, f'stat_{i}_label'), order=i)
        if not TickerLine.objects.exists():
            for i, cls in enumerate(['primary', 'secondary']):
                el = soup.select_one(f'.police-line-tape.{cls} span')
                if el:
                    TickerLine.objects.create(text=' '.join(el.get_text().split()), style=cls, order=i)
        if not ValueCard.objects.exists():
            for i, card in enumerate(soup.select('.card-flippable')):
                back = card.select_one('.card-back img')
                front = card.select_one('.card-front img')
                alt = back.get('alt', '') if back else ''
                title, _, tag = alt.partition(':')
                ValueCard.objects.create(title=title.strip() or f'Value {i + 1}', tagline=tag.strip(), order=i,
                                         front_image_url=front['src'] if front else '', back_image_url=back['src'] if back else '')
        if not ClientLogo.objects.exists():
            seen = []
            for img in soup.select('.animated-logo-grid-container .logo-box img'):
                if img['src'] not in seen:
                    seen.append(img['src'])
            for i, src in enumerate(seen):
                ClientLogo.objects.create(name=f'Client {i + 1}', image_url=src, order=i)
        if not Testimonial.objects.exists():
            for i, card in enumerate(soup.select('.testimonials-grid .testimonial-card')):
                q = ' '.join(card.select_one('.quote').get_text().split()).strip('“”" ')
                img = card.select_one('.author-details img')
                Testimonial.objects.create(quote=q, name=card.select_one('.author-name').get_text(strip=True),
                                           role=card.select_one('.author-title').get_text(strip=True),
                                           photo_url=img['src'] if img else '', order=i)

    def seed_nav_social(self):
        s = SiteSettings.objects.filter(pk=1).first()
        if not NavItem.objects.exists():
            resume = (s.resume_url if s else '') or '/assets/Teja_Alamanda_Product_Designer_Resume.pdf'
            rows = [('header', 'Works', '/works/', False), ('header', 'About', '/about/', False),
                    ('header', 'Resume', resume, True), ('header', 'Products', '/products/', False),
                    ('header', 'Contact', '/contact/', False),
                    ('legal', 'Privacy Policy', '/privacy-policy/', False), ('legal', 'Terms & Conditions', '/terms/', False)]
            for i, (loc, label, url, new) in enumerate(rows):
                NavItem.objects.create(location=loc, label=label, url=url, open_in_new_tab=new, order=i)
        if not SocialLink.objects.exists() and s:
            base = 'https://cdn.prod.website-files.com/63d0087c94d022cdc5bca12c/'
            for i, (name, url, img) in enumerate([
                    ('LinkedIn', s.linkedin_url, '6452a46e914b4228701383f4_linkedin.webp'),
                    ('Instagram', s.instagram_url, '6452a46f43fa675bc7b06c8c_instagram.webp'),
                    ('Behance', s.behance_url, '6452a46e3f2b017fc58d5f82_behance.webp')]):
                if url:
                    SocialLink.objects.create(name=name, url=url, icon_image_url=base + img, order=i)

    # ------------------------------------------------------------------
    def seed_projects(self, force):
        works = BeautifulSoup((ROOT / 'legacy_static' / 'works.html').read_text(encoding='utf-8'), 'html.parser')
        card_info = {}
        for c in works.select('.project-card'):
            h = c.select_one('h3')
            if not h:
                continue
            img = c.select_one('.card-image img')
            grad = [x for x in c.select_one('.card-image').get('class', []) if x.startswith('gradient')]
            p = c.select_one('.card-details p')
            card_info[h.get_text(strip=True)] = dict(img=img['src'] if img else '', grad=grad[0] if grad else '',
                                                    desc=' '.join(p.get_text().split()) if p else '')

        order = 100
        for slug, (fname, legacy, group, cat, wtitle) in STUDIES.items():
            cs, created = CaseStudy.objects.get_or_create(slug=slug, defaults=dict(
                title=wtitle, card_description=card_info.get(wtitle, {}).get('desc', ''), order=order))
            order += 1
            info = card_info.get(wtitle, {})
            cs.legacy_url, cs.use_legacy_page = legacy, True
            cs.filter_group, cs.category, cs.works_title = group, cat, wtitle
            cs.works_image_url = info.get('img', '') or cs.works_image_url
            cs.works_gradient = info.get('grad', '') or cs.works_gradient
            cs.works_description = info.get('desc', '') or cs.works_description
            if created:
                cs.show_on_home = False  # new rows only show on the Works page until you opt them in
            cs.save()
            self.import_blocks(cs, fname, force)

        for slug, (group, cat, wtitle, url) in EXTERNAL.items():
            cs = CaseStudy.objects.filter(slug=slug).first()
            if not cs:
                continue
            info = card_info.get(wtitle, {})
            cs.filter_group, cs.category, cs.works_title, cs.external_url = group, cat, wtitle, url
            cs.works_image_url = info.get('img', '') or cs.works_image_url
            cs.works_gradient = info.get('grad', '') or cs.works_gradient
            cs.works_description = info.get('desc', '') or cs.works_description
            cs.show_on_home = False
            cs.is_published = True
            cs.save()
        # a project with no page yet (ISUZU)
        info = card_info.get('ISUZU', {})
        CaseStudy.objects.get_or_create(slug='isuzu', defaults=dict(
            title='ISUZU', card_description=info.get('desc', ''), filter_group='automobile', category='Automobile',
            works_title='ISUZU', works_image_url=info.get('img', ''), works_gradient=info.get('grad', ''),
            show_on_home=False, order=order + 20))
        # display order on the Works page = order of the old static page
        for i, t in enumerate(card_info):
            for cs in CaseStudy.objects.filter(works_title=t):
                cs.works_order = i
                cs.save(update_fields=['works_order'])

    def import_blocks(self, cs, fname, force):
        if cs.blocks.exists() and not force:
            self.stdout.write(f'  skip {cs.slug} (already has blocks)')
            return
        cs.blocks.all().delete()
        soup, raw = read_static(fname)
        cover = soup.select_one('.cs-cover-image')
        title = soup.select_one('.cs-title')
        if cover:
            cs.cover_image_url = cover['src']
        if title:
            cs.page_title = title.get_text(strip=True)
        cs.save()

        labels = {a['href'].lstrip('#'): a.get_text(' ', strip=True) for a in soup.select('.cs-side-nav') if a.get('href', '').startswith('#')}
        col = soup.select_one('.content-column') or soup.select_one('.two-column')
        sections = []
        if col:
            for sec in col.find_all('section', id=True):
                if not sec.find_parent('section', id=True):
                    sections.append(sec)
        n = 0
        clip = clip_attrs(raw)
        if sections:
            for sec in sections:
                html = str(sec)
                if clip and 'id="ytclip"' in html:
                    html = html.replace('id="ytclip"', f'id="ytclip" data-video="{clip[0]}" data-start="{clip[1]}" data-end="{clip[2]}"', 1)
                n += 1
                ContentBlock.objects.create(case_study=cs, order=n * 10, block_type='html', anchor=sec['id'],
                                            nav_label=labels.get(sec['id'], ''), heading=labels.get(sec['id'], '') or sec['id'], body=clean_html(html))
        else:
            body = soup.select_one('.case-study-content')
            if body:
                inner = ''.join(str(c) for c in body.contents)
                html = f'<section id="overview" class="cs-offset-section"><div class="mw-760"><div class="body-text">{inner}</div></div></section>'
            else:  # fallback: everything after the hero
                hero = soup.select_one('.hero')
                if hero:
                    hero.extract()
                html = f'<section id="overview" class="cs-offset-section"><div class="mw-760">{soup.decode()}</div></section>'
            ContentBlock.objects.create(case_study=cs, order=10, block_type='html', anchor='overview', heading='Overview', body=clean_html(html))
            n = 1
        self.stdout.write(f'  imported {cs.slug}: {n} section(s) from {fname}')

    # ------------------------------------------------------------------
    def seed_texts(self):
        rows = [
            ('contact.heading', 'Contact page: heading', 'Contact', 'Let’s Connect 🤝'),
            ('contact.intro', 'Contact page: intro', 'Contact', 'Have a project in mind or want to create something great together? I’m always excited to collaborate and discuss ideas that make an impact.'),
            ('works.heading', 'Works page: heading', 'Works', 'List of Projects'),
            ('works.intro', 'Works page: intro', 'Works', 'I’ve contributed to and led the design of digital products within these organizations. During my time with them, I worked on projects that solved real challenges and delivered meaningful user experiences.'),
            ('cta.heading', 'Closing banner: heading (HTML allowed)', 'Closing banner', "Design with Clarity. Build with <span class='gradient'>Empathy.</span>"),
            ('cta.text', 'Closing banner: text', 'Closing banner', 'I design experiences that simplify complexity, empower users, and help teams deliver meaningful impact across platforms.'),
            ('cta.button', 'Closing banner: button', 'Closing banner', 'Let’s Connect 🚀'),
            ('modal.heading', 'Contact pop-up: heading', 'Closing banner', 'Let’s start a conversation'),
            ('footer.copyright', 'Footer: name line', 'Footer', '© Teja Praveen Alamanda'),
        ]
        for key, label, group, value in rows:
            SiteText.objects.get_or_create(key=key, defaults=dict(label=label, group=group, value=value))

    def seed_about(self):
        if AboutProfile.objects.exists():
            return
        soup = BeautifulSoup((ROOT / 'legacy_static' / 'whyme.html').read_text(encoding='utf-8'), 'html.parser')
        paras = [''.join(str(c) for c in p.contents).strip() for p in soup.select('.text-content p')]
        paras = ['\n'.join(x.split()) if False else ' '.join(x.split()) for x in paras]
        quote = soup.select_one('.quote p')
        h1 = soup.select_one('.text-content h1')
        AboutProfile.objects.create(
            heading=''.join(str(c) for c in h1.contents).strip() if h1 else 'Hello',
            body='\n\n'.join(paras), quote=' '.join(''.join(str(c) for c in quote.contents).split()).strip('"“” ') if quote else '')
        order = 0
        for sec in soup.select('section.hobbies'):
            h2 = sec.select_one('h2')
            if not h2:
                continue
            sub = sec.select_one('.section-description')
            s = AboutSection.objects.create(heading=h2.get_text(strip=True), subtitle=sub.get_text(strip=True) if sub else '', order=order)
            order += 1
            for i, act in enumerate(sec.select('.activity')):
                grids = act.select('.image-grid')
                imgs = '\n'.join(f"{im['src']} | {im.get('alt', '')}" for g in grids for im in g.select('img'))
                title = act.select_one('.text-block h3')
                body = '\n\n'.join(' '.join(p.get_text().split()) for p in act.select('.text-block p'))
                AboutActivity.objects.create(section=s, title=title.get_text(strip=True) if title else '', body=body, images=imgs, order=i)
