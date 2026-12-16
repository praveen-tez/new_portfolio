import datetime
from django.db import models
from django.utils.text import Truncator

class MobileNavigationLink(models.Model):
    name = models.CharField(max_length=50)
    url = models.CharField(max_length=200, help_text="e.g. /works/ or https://...")
    icon_class = models.CharField(max_length=50, help_text="e.g. bx bx-home", default="bx bx-link")
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Mobile Menu"
        verbose_name_plural = "Mobile Menus"

    def __str__(self):
        return self.name

class CaseStudy(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, help_text="URL slug for the case study, e.g. 'itnt-hub'")
    
    # Homepage Card Fields
    card_description = models.TextField(help_text="Short description for the homepage card")
    card_theme_class = models.CharField(max_length=50, blank=True, help_text="e.g. card-theme-light-peach, card-theme-dark")
    card_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Relative path to image, e.g. /assets/projects/...")
    
    # Detail Page Header
    cover_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Relative path to cover image")
    
    # Structured Content Fields (Plain Text)
    overview = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    role_and_timeline = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    problem_statement = models.TextField(blank=True, null=True, help_text="Who is the user, what was broken, and what evidence showed it? Plain text; new lines become paragraphs.")
    challenges = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    goals = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    
    research = models.TextField(blank=True, null=True, help_text="Method, sample size, and the 2 or 3 insights that changed the design. Plain text; new lines become paragraphs.")
    research_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to research image")
    
    approach_and_ia = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    approach_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to approach image")
    
    wireframes = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    wireframes_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to wireframes image")
    
    visual_design = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    visual_design_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to visual design image")
    
    prototype_link = models.URLField(blank=True, null=True, help_text="Optional URL to Figma prototype")
    
    testing_and_impact = models.TextField(blank=True, null=True, help_text="What you tested, what failed, what you changed, and the result. Plain text; new lines become paragraphs.")
    conclusion_and_learnings = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    
    # ---- Case-study "reviewer-ready" fields (all optional) ----
    page_title = models.CharField(max_length=200, blank=True, default="", help_text="Big title on the case-study page. Falls back to the project title.")
    tagline = models.CharField(max_length=220, blank=True, default="", help_text="ONE sentence with the outcome. e.g. 'Cut onboarding from 9 steps to 3 and lifted completion by 40%.' This is the first thing a reviewer reads.")
    my_role = models.CharField(max_length=160, blank=True, default="", help_text="Your exact role, e.g. 'Lead product designer (sole designer)'.")
    team = models.CharField(max_length=200, blank=True, default="", help_text="Who you worked with, e.g. '1 PM, 4 engineers, 1 researcher'.")
    timeline = models.CharField(max_length=120, blank=True, default="", help_text="e.g. '6 months, Jan to Jun 2024'.")
    platform = models.CharField(max_length=120, blank=True, default="", help_text="e.g. 'Web + Android'.")
    tools = models.CharField(max_length=200, blank=True, default="", help_text="e.g. 'Figma, FigJam, Maze'.")
    metrics = models.TextField(blank=True, default="", help_text="One per line: value | label | how it was measured.  Example:  65% | faster task completion | usability test, 12 users, before vs after")
    decisions = models.TextField(blank=True, default="", help_text="Your key design decisions, one per line: Decision | What I chose | What I rejected | Why.  Example:  Navigation | Bottom tab bar | Hamburger menu | Field users missed hidden menus in testing")
    accessibility_notes = models.TextField(blank=True, default="", help_text="Concrete accessibility work: contrast, text size, language support, screen-reader or low-literacy considerations.")
    reflection = models.TextField(blank=True, default="", help_text="What you would do differently, and what did not work. Honest reflection reads as seniority.")

    # ---- Visibility & access ----
    is_published = models.BooleanField("Published", default=True, help_text="Master switch. Off = hidden everywhere (home, works, direct URL).")
    show_on_home = models.BooleanField("Homepage", default=True, help_text="Show as a card in the homepage 'Featured projects' stack.")
    show_on_works = models.BooleanField("Works page", default=True, help_text="Show in the Works list.")
    show_on_board = models.BooleanField("Board", default=True, help_text="Pin on the homepage investigation board.")
    ACCESS_CHOICES = [('public', 'Public - anyone can read it'), ('password', 'Password protected - visitors must enter the password')]
    access = models.CharField(max_length=10, choices=ACCESS_CHOICES, default='public')
    password_hash = models.CharField(max_length=200, blank=True, default="", editable=False)
    order = models.IntegerField(default=0)

    # ---- Where the card links to ----
    external_url = models.URLField(blank=True, default="", help_text="Optional live product link (shown as the eye icon on the Works page).")
    legacy_url = models.CharField(max_length=200, blank=True, default="", help_text="Old hand-built page, e.g. /project_4/. Used only when 'Use legacy page' is on.")
    use_legacy_page = models.BooleanField(default=False, help_text="On = cards open the old hand-built page. Off = cards open the dynamic page built from the sections below.")

    # ---- Works page card ----
    category = models.CharField(max_length=60, blank=True, default="", help_text="Industry tag, e.g. GovTech, AgriTech. Becomes a filter pill on the Works page.")
    works_title = models.CharField(max_length=200, blank=True, default="", help_text="Shorter title for the Works list. Falls back to the project title.")
    filter_group = models.SlugField(max_length=40, blank=True, default="", help_text="Which filter pill this belongs to on the Works page, e.g. govtech, agritech, edtech, healthtech, ecommerce, automobile.")
    works_order = models.IntegerField(default=0, help_text="Order in the Works list (lower first). The 'order' field above controls the homepage.")
    works_description = models.TextField(blank=True, default="", help_text="Short blurb on the Works page card. Falls back to the homepage description.")
    works_gradient = models.CharField(max_length=40, blank=True, default="", help_text="Card background class, e.g. gradient-govtech. Leave empty for the default.")

    # ---- Image uploads (an upload wins over the path fields above) ----
    card_image = models.ImageField(upload_to='projects/', blank=True, null=True, help_text="Homepage card image. Upload, or use the path field above.")
    works_image = models.ImageField(upload_to='projects/', blank=True, null=True, help_text="Works page thumbnail (falls back to the homepage card image).")
    works_image_url = models.CharField(max_length=255, blank=True, default="", help_text="Path for the Works thumbnail, e.g. /assets/projects/...")
    cover_image = models.ImageField(upload_to='projects/', blank=True, null=True, help_text="Case-study cover. Upload, or use the cover path field.")

    # Compatibility: old field kept so nothing breaks until migrated.
    website_link = models.URLField(blank=True, null=True)
    
    class Meta:
        ordering = ['order']
        verbose_name = "Project"
        verbose_name_plural = "Projects"
        
    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if self._state.adding:  # a new project goes after the existing ones unless a position was typed
            last = CaseStudy.objects.aggregate(order=models.Max('order'), works_order=models.Max('works_order'))
            for field, highest in last.items():
                if not getattr(self, field) and highest is not None:
                    setattr(self, field, highest + 1)
        if self.category and not self.filter_group:
            from django.utils.text import slugify
            same = CaseStudy.objects.filter(category__iexact=self.category).exclude(filter_group='').first()
            self.filter_group = same.filter_group if same else slugify(self.category)[:40]
        super().save(*args, **kwargs)

    def get_absolute_url(self):  # gives admin its "View on site" button
        return self.card_link

    # ---- helpers used by templates ----
    @property
    def is_protected(self):
        return self.access == 'password' and bool(self.password_hash)

    def set_password(self, raw):
        from django.contrib.auth.hashers import make_password
        self.password_hash = make_password(raw) if raw else ""

    def check_password(self, raw):
        from django.contrib.auth.hashers import check_password
        return bool(self.password_hash) and check_password(raw or "", self.password_hash)

    @property
    def card_image_src(self):
        return self.card_image.url if self.card_image else (self.card_image_url or "")

    @property
    def works_image_src(self):
        if self.works_image:
            return self.works_image.url
        return self.works_image_url or self.card_image_src

    @property
    def cover_src(self):
        return self.cover_image.url if self.cover_image else (self.cover_image_url or "")

    @property
    def card_link(self):
        """Where a card should send the visitor."""
        if self.use_legacy_page and self.legacy_url:
            return self.legacy_url
        return f"/case-studies/{self.slug}/"

    @property
    def has_page(self):
        if self.use_legacy_page and self.legacy_url:
            return True
        return bool(self.overview) or self.blocks.filter(enabled=True).exists()

    @staticmethod
    def _pipe_rows(text, min_cols=2):
        rows = []
        for line in (text or '').splitlines():
            cells = [c.strip() for c in line.split('|')]
            if len(cells) >= min_cols and any(cells):
                rows.append(cells)
        return rows

    @property
    def facts(self):
        """Role / team / timeline / platform / tools as (label, value) pairs, only those filled in."""
        pairs = [('Role', self.my_role), ('Team', self.team), ('Timeline', self.timeline), ('Platform', self.platform), ('Tools', self.tools)]
        return [(k, v) for k, v in pairs if v]

    @property
    def metric_rows(self):
        """metrics field: value | label | how it was measured"""
        return [(r + ['', ''])[:3] for r in self._pipe_rows(self.metrics)]

    @property
    def decision_rows(self):
        """decisions field: Decision | What I chose | What I rejected | Why"""
        return [(r + ['', '', ''])[:4] for r in self._pipe_rows(self.decisions)]

    @property
    def is_full_study(self):
        """A real case study has several sections; a single block is just an overview page."""
        return self.blocks.filter(enabled=True).count() >= 3

    @property
    def category_slug(self):
        from django.utils.text import slugify
        return slugify(self.category) if self.category else ""

class Page(models.Model):
    title = models.CharField(max_length=200, help_text="Page title in the admin")
    slug = models.SlugField(max_length=200, unique=True, help_text="URL slug, e.g. 'about'")
    heading = models.CharField(max_length=200, blank=True, null=True, help_text="Main heading on the page, e.g. 'Hello I am...'")
    profile_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional profile/hero image URL, e.g. /assets/mine/raw.webp")
    content = models.TextField(help_text="Plain text. New lines become paragraphs.")
    quote = models.TextField(blank=True, null=True, help_text="Optional quote at the bottom of the page")
    is_published = models.BooleanField(default=True, help_text="Off = the page returns 'not found'.")
    MENUS = [('', 'Not in a menu'), ('header', 'Top menu'), ('footer', 'Footer'), ('legal', 'Legal links at the bottom')]
    menu = models.CharField('Show a link in', max_length=10, choices=MENUS, blank=True, default='', help_text="Adds a link to this page without creating a navigation link by hand.")

    def __str__(self):
        return self.title

class BoardGroup(models.Model):
    """A line of work on the homepage investigation board."""
    name = models.CharField(max_length=60)
    categories = models.CharField(max_length=300, blank=True, default="", help_text="Project categories that belong here, separated by commas, e.g. GovTech, Smart City. Leave empty to collect every category that no other group claims.")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order', 'id']
        verbose_name = "Board group"

    def __str__(self):
        return self.name

    @property
    def category_set(self):
        return {c.strip().lower() for c in self.categories.split(',') if c.strip()}


class Product(models.Model):
    STATUS = [('live', 'Live'), ('beta', 'Beta'), ('building', 'In development'), ('archived', 'Archived')]
    KIND = [('web', 'Web app'), ('mobile', 'Mobile app'), ('tool', 'Tool / Plugin'), ('other', 'Other')]
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True)
    tagline = models.CharField(max_length=200, help_text="One line: what it does")
    objective = models.CharField(max_length=240, blank=True, default="", help_text="What question or problem this experiment explores, in one sentence.")
    description = models.TextField(blank=True, help_text="Short paragraph about the product, why you built it, who it is for")
    kind = models.CharField(max_length=10, choices=KIND, default='web')
    status = models.CharField(max_length=10, choices=STATUS, default='live')
    image_url = models.CharField(max_length=255, blank=True, help_text="Screenshot/cover, e.g. /assets/products/foo.webp")
    icon_url = models.CharField(max_length=255, blank=True, help_text="Optional app icon / logo")
    tech = models.CharField(max_length=200, blank=True, help_text="Comma separated, e.g. Django, React, Figma")
    live_url = models.URLField(blank=True, help_text="Live site / app link")
    store_url = models.URLField(blank=True, help_text="Play Store / App Store link")
    source_url = models.URLField(blank=True, help_text="GitHub link")
    case_study = models.ForeignKey('CaseStudy', null=True, blank=True, on_delete=models.SET_NULL, related_name='products', help_text="Optional: link to the related case study")
    featured = models.BooleanField(default=False)
    enabled = models.BooleanField(default=True)
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name

    @property
    def tech_list(self):
        return [t.strip() for t in self.tech.split(',') if t.strip()]

SANS_FONTS = ['Space Grotesk', 'Inter', 'Manrope', 'Poppins', 'DM Sans', 'Outfit', 'Plus Jakarta Sans', 'Work Sans', 'Sora', 'Lexend', 'Rubik', 'Nunito Sans']
SERIF_FONTS = ['Instrument Serif', 'Playfair Display', 'DM Serif Display', 'Fraunces', 'Cormorant Garamond', 'Libre Baskerville', 'Lora', 'Young Serif']
MONO_FONTS = ['IBM Plex Mono', 'JetBrains Mono', 'Space Mono', 'DM Mono', 'Fira Code', 'Roboto Mono']
# Google Fonts weights each font really has (asking for one it lacks makes the whole request fail)
FONT_WEIGHTS = {'Instrument Serif': '', 'DM Serif Display': '', 'Young Serif': '', 'Libre Baskerville': ':wght@400;700',
                'Space Mono': ':wght@400;700', 'JetBrains Mono': ':wght@400;500', 'DM Mono': ':wght@400;500', 'Fira Code': ':wght@400;500', 'Roboto Mono': ':wght@400;500', 'IBM Plex Mono': ':wght@400;500'}
LOOK_DEFAULTS = {'font_heading': 'Space Grotesk', 'font_body': 'Space Grotesk', 'font_label': 'IBM Plex Mono', 'font_serif': 'Instrument Serif',
                 'color_accent': '#d9b84a', 'color_background': '#0b0c0e', 'color_text': '#ebe7dc', 'color_paper': '#e9e1cf'}


def _choices(names):
    return [(n, n) for n in names]


def _mix(hex_color, amount):
    """Lighten a #rrggbb colour by mixing in white."""
    h = hex_color.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return '#%02x%02x%02x' % tuple(round(c + (255 - c) * amount) for c in (r, g, b))


class SiteSettings(models.Model):
    # Hero Section
    hero_title = models.CharField(max_length=255, default="Hi, I’m Teja Alamanda")
    hero_subtitle = models.CharField(max_length=255, default="Product Designer")
    hero_description = models.CharField(max_length=255, default="crafting intuitive, impactful digital experiences")
    availability_text = models.CharField(max_length=120, blank=True, default="", help_text="Short status pill in the hero, e.g. 'Open to senior product design roles'. Leave empty to hide.")
    hero_company_name = models.CharField(max_length=100, default="LDEV", blank=True, help_text="e.g. LDEV")
    hero_company_url = models.URLField(default="https://ldev.tech/", blank=True)
    hero_company_role = models.CharField(max_length=255, default="leading end-to-end web and mobile design.", blank=True)

    # Social & Contact
    resume_url = models.CharField(max_length=500, default="/assets/Teja_Alamanda_Product_Designer_Resume.pdf", help_text="URL or relative path to resume PDF")
    linkedin_url = models.URLField(default="https://www.linkedin.com/in/praveen-tez/")
    instagram_url = models.URLField(default="https://www.instagram.com/praveen_tezz/")
    behance_url = models.URLField(default="https://www.behance.net/mister_tej")
    whatsapp_number = models.CharField(max_length=30, blank=True, default="", help_text="WhatsApp phone number with country code (e.g. 919876543210)")
    whatsapp_api_key = models.CharField(max_length=100, blank=True, default="", help_text="CallMeBot free API key for automated WhatsApp messages")
    contact_email = models.EmailField(default="tejaalamanda331@gmail.com", help_text="Email where contact form notifications will be received")

    # Analytics & SEO
    google_analytics_id = models.CharField(max_length=50, default="G-WPHQTTNLNE", blank=True, help_text="e.g. G-XXXXXXXXXX")
    seo_title = models.CharField(max_length=255, default="Teja Praveen Alamanda | Senior UX/UI & Product Designer Portfolio")
    seo_description = models.TextField(default="I am a Senior UX/UI & Product Designer focused on crafting human-centered digital experiences.")

    # Impact Stats
    stat_1_number = models.CharField(max_length=20, default="10M+", help_text="e.g. 10M+")
    stat_1_label = models.CharField(max_length=50, default="Users Impacted")
    stat_2_number = models.CharField(max_length=20, default="12+")
    stat_2_label = models.CharField(max_length=50, default="Industries Designed For")
    stat_3_number = models.CharField(max_length=20, default="21+")
    stat_3_label = models.CharField(max_length=50, default="Design Audits & Reviews")
    stat_4_number = models.CharField(max_length=20, default="9+")
    stat_4_label = models.CharField(max_length=50, default="Designers Mentored")

    # Featured Projects Text
    featured_projects_title = models.CharField(max_length=200, default="Design That Delivers Real Impact")
    featured_projects_description = models.TextField(default="Every project reflects my process understanding user needs, solving problems strategically, and crafting intuitive designs that drive measurable outcomes.")

    # Footer Text
    footer_text = models.CharField(max_length=255, default="Designed with passion, built with purpose.")

    # Fonts and colours of the whole site
    font_heading = models.CharField("Headings font", max_length=60, choices=_choices(SANS_FONTS + SERIF_FONTS), default=LOOK_DEFAULTS['font_heading'])
    font_body = models.CharField("Text font", max_length=60, choices=_choices(SANS_FONTS), default=LOOK_DEFAULTS['font_body'])
    font_serif = models.CharField("Big display font", max_length=60, choices=_choices(SERIF_FONTS), default=LOOK_DEFAULTS['font_serif'], help_text="Used for your large name and key words.")
    font_label = models.CharField("Small labels font", max_length=60, choices=_choices(MONO_FONTS), default=LOOK_DEFAULTS['font_label'], help_text="Used for small tags, numbers and captions.")
    color_accent = models.CharField("Accent color", max_length=7, default=LOOK_DEFAULTS['color_accent'], help_text="Highlights, buttons and underlines.")
    color_background = models.CharField("Background color", max_length=7, default=LOOK_DEFAULTS['color_background'], help_text="The page background. Keep it dark: the text is light.")
    color_text = models.CharField("Text color", max_length=7, default=LOOK_DEFAULTS['color_text'])
    color_paper = models.CharField("Paper color", max_length=7, default=LOOK_DEFAULTS['color_paper'], help_text="The light, paper-like cards.")

    # Who the site belongs to: used in the page head, the logo and the sitemap
    site_name = models.CharField("Your name", max_length=120, default="Teja Praveen Alamanda", help_text="Shown to search engines and when the site is shared.")
    job_title = models.CharField("What you do", max_length=120, default="Senior Product Designer", help_text="e.g. Senior Product Designer")
    site_url = models.CharField("Website address", max_length=200, default="https://tejaalamanda.netlify.app", help_text="The live address of this site, e.g. https://yourname.com")
    logo_url = models.CharField("Logo (top of every page)", max_length=255, default="/assets/logos/TA Logo_White.webp", help_text="Pick a file or type its path. A light logo works best on the dark header.")
    favicon_url = models.CharField("Browser tab icon", max_length=255, default="/assets/logos/TA Logo_Black.webp", help_text="The small icon in the browser tab.")
    share_image_url = models.CharField("Picture when the site is shared", max_length=255, default="/assets/mine/raw.webp", help_text="Shown in WhatsApp, LinkedIn and Google when someone shares a link.")
    seo_keywords = models.TextField("Search keywords", blank=True, default="Teja Praveen Alamanda, Teja Alamanda, Praveen Tej, Praveen Tez, UX Designer, UI UX Designer, Product Designer, Teja Alamanda Portfolio, Teja Praveen Alamanda Portfolio, UX Design Case Studies", help_text="Words people might search for, separated by commas.")


    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def __str__(self):
        return "Global Site Settings"

    def absolute(self, path=""):
        """Full web address for a path on this site (or a ready-made address, left as it is)."""
        path = path or ""
        if path.startswith(("http://", "https://")):
            return path
        return self.site_url.rstrip("/") + (path if path.startswith("/") else "/" + path)

    def clean(self):
        import re
        from django.core.exceptions import ValidationError
        for name in ('color_accent', 'color_background', 'color_text', 'color_paper'):
            if not re.fullmatch(r'#[0-9a-fA-F]{6}', getattr(self, name) or ''):
                raise ValidationError({name: 'Pick a color with the color box.'})

    @property
    def look_css(self):
        """Only what differs from the built-in look, so an untouched site renders exactly as designed."""
        v = {k: getattr(self, k) for k in LOOK_DEFAULTS}
        css = []
        for field, var, stack in (('font_heading', '--f-display', 'system-ui,sans-serif'), ('font_body', '--f-body', 'system-ui,sans-serif'),
                                  ('font_label', '--f-mono', 'ui-monospace,Menlo,monospace'), ('font_serif', '--f-serif', 'Georgia,serif')):
            if v[field] != LOOK_DEFAULTS[field]:
                css.append("%s:'%s',%s" % (var, v[field].replace("'", ''), stack))
        if v['color_accent'] != LOOK_DEFAULTS['color_accent']:
            css.append('--yellow:%s' % v['color_accent'])
        if v['color_background'] != LOOK_DEFAULTS['color_background']:
            bg = v['color_background']
            css += ['--ink:%s' % bg, '--gun:%s' % _mix(bg, .05), '--steel:%s' % _mix(bg, .09), '--steel-2:%s' % _mix(bg, .14)]
        if v['color_text'] != LOOK_DEFAULTS['color_text']:
            css.append('--text:%s' % v['color_text'])
        if v['color_paper'] != LOOK_DEFAULTS['color_paper']:
            css += ['--paper:%s' % v['color_paper'], '--paper-2:%s' % _mix(v['color_paper'], .4)]
        return ':root{%s}' % ';'.join(css) if css else ''

    @property
    def fonts_url(self):
        """One Google Fonts address for the fonts chosen, or empty when they are the built-in ones."""
        names = [getattr(self, f) for f in ('font_heading', 'font_body', 'font_label', 'font_serif')]
        if all(getattr(self, f) == LOOK_DEFAULTS[f] for f in LOOK_DEFAULTS if f.startswith('font_')):
            return ''
        seen, parts = set(), []
        for n in names:
            if n not in seen:
                seen.add(n)
                parts.append('family=' + n.replace(' ', '+') + FONT_WEIGHTS.get(n, ':wght@400;500;600;700'))
        return 'https://fonts.googleapis.com/css2?' + '&'.join(parts) + '&display=swap'

    @property
    def jsonld(self):
        import json
        data = {"@context": "https://schema.org", "@type": "Person", "name": self.site_name, "jobTitle": self.job_title,
                "url": self.absolute(), "sameAs": [u for u in (self.linkedin_url, self.behance_url) if u]}
        return json.dumps(data).replace("<", "\\u003c")

    def save(self, *args, **kwargs):
        # Ensure only one instance exists
        self.pk = 1
        super(SiteSettings, self).save(*args, **kwargs)


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=50, blank=True, default="")
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"

    def __str__(self):
        return f"{self.name} ({self.email}) - {self.created_at.strftime('%Y-%m-%d %H:%M')}"



# ======================================================================
# Dynamic site content: icons, navigation, homepage sections
# ======================================================================
class IconFields(models.Model):
    """Reusable icon options. An uploaded/path image wins over an icon class."""
    icon_class = models.CharField(max_length=100, blank=True, default="", help_text="Icon font class, e.g. 'bx bx-home' (Boxicons) or 'fa-brands fa-linkedin' (Font Awesome). Pick from the suggestions.")
    icon_image = models.ImageField(upload_to='icons/', blank=True, null=True, help_text="Or upload your own icon (SVG/PNG/WebP).")
    icon_image_url = models.CharField(max_length=300, blank=True, default="", help_text="Or an existing image path/URL.")

    class Meta:
        abstract = True

    @property
    def icon_src(self):
        return self.icon_image.url if self.icon_image else self.icon_image_url


class SiteSection(models.Model):
    """One block of the homepage. Turn it on/off and reorder it in admin."""
    KEYS = [('hero', 'Hero'), ('stats', 'Impact stats'), ('work', 'Featured projects'), ('ticker', 'Skills tape'),
            ('values', 'Core values (flip cards)'), ('clients', 'Client logos'), ('testimonials', 'Testimonials'), ('cta', 'Closing call to action')]
    key = models.CharField(max_length=20, choices=KEYS, unique=True)
    enabled = models.BooleanField(default=True, help_text="Untick to hide this section on the homepage.")
    order = models.IntegerField(default=0, help_text="Lower numbers appear first.")
    heading = models.CharField(max_length=200, blank=True, default="")
    description = models.TextField(blank=True, default="")
    button_label = models.CharField(max_length=60, blank=True, default="")
    button_url = models.CharField(max_length=300, blank=True, default="")

    class Meta:
        ordering = ['order']
        verbose_name = "Homepage section"
        verbose_name_plural = "Homepage sections"

    def __str__(self):
        return self.get_key_display()


class Stat(models.Model):
    value = models.CharField(max_length=20, help_text="e.g. 10M+")
    label = models.CharField(max_length=60)
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Impact stat"
        verbose_name_plural = "Impact stats"

    def __str__(self):
        return f"{self.value} {self.label}"


class TickerLine(models.Model):
    text = models.CharField(max_length=300, help_text="Use | to separate skills. Shown in the scrolling tape.")
    style = models.CharField(max_length=10, choices=[('primary', 'Green tape'), ('secondary', 'Yellow tape')], default='primary')
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Skills tape line"
        verbose_name_plural = "Skills tape lines"

    def __str__(self):
        return Truncator(self.text).chars(40)


class ValueCard(models.Model):
    title = models.CharField(max_length=80, help_text="Shown to screen readers and in admin, e.g. 'Project Driver'.")
    tagline = models.CharField(max_length=160, blank=True, default="", help_text="The line printed on the card, e.g. 'If I start it, I deliver it.'")
    front_image = models.ImageField(upload_to='values/', blank=True, null=True)
    front_image_url = models.CharField(max_length=300, blank=True, default="/assets/svgs/cards/card_front.png")
    back_image = models.ImageField(upload_to='values/', blank=True, null=True, help_text="The face that shows your value. Upload or use the path below.")
    back_image_url = models.CharField(max_length=300, blank=True, default="")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Core value card"
        verbose_name_plural = "Core value cards"

    def __str__(self):
        return self.title

    @property
    def front_src(self):
        return self.front_image.url if self.front_image else self.front_image_url

    @property
    def back_src(self):
        return self.back_image.url if self.back_image else self.back_image_url


class ClientLogo(models.Model):
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='logos/', blank=True, null=True)
    image_url = models.CharField(max_length=300, blank=True, default="")
    link = models.URLField(blank=True, default="")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Client logo"
        verbose_name_plural = "Client logos"

    def __str__(self):
        return self.name

    @property
    def src(self):
        return self.image.url if self.image else self.image_url


class Testimonial(models.Model):
    quote = models.TextField()
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=160, blank=True, default="")
    photo = models.ImageField(upload_to='testimonials/', blank=True, null=True)
    photo_url = models.CharField(max_length=300, blank=True, default="")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.name

    @property
    def photo_src(self):
        return self.photo.url if self.photo else self.photo_url


class NavItem(IconFields):
    LOCATIONS = [('header', 'Top navigation'), ('footer', 'Footer links'), ('legal', 'Footer legal links')]
    label = models.CharField(max_length=60)
    url = models.CharField(max_length=300, help_text="e.g. /works/ or https://...")
    location = models.CharField(max_length=10, choices=LOCATIONS, default='header')
    open_in_new_tab = models.BooleanField(default=False)
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['location', 'order']
        verbose_name = "Navigation link"
        verbose_name_plural = "Navigation links"

    def __str__(self):
        return f"{self.get_location_display()}: {self.label}"


class SocialLink(IconFields):
    name = models.CharField(max_length=60, help_text="e.g. LinkedIn")
    url = models.URLField()
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Social link"
        verbose_name_plural = "Social links"

    def __str__(self):
        return self.name


class MediaAsset(models.Model):
    title = models.CharField(max_length=150)
    file = models.FileField(upload_to='library/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = "Media file"
        verbose_name_plural = "Media library"

    def __str__(self):
        return self.title


# ======================================================================
# Block builder used by case studies and pages
# ======================================================================
class ContentBlock(models.Model):
    TYPES = [
        ('text', 'Text section (heading + rich text)'),
        ('image', 'Image with caption'),
        ('gallery', 'Image gallery'),
        ('kpis', 'KPI / metric cards'),
        ('cards', 'Learning / insight cards'),
        ('table', 'Comparison table (two or more columns)'),
        ('compare', 'Before / after slider'),
        ('quote', 'Quote / callout'),
        ('embed', 'Embed (Figma, YouTube, Loom)'),
        ('button', 'Button link'),
        ('html', 'Raw HTML (advanced / imported)'),
    ]
    STAGES = [
        ('briefing', 'Case briefing'), ('evidence', 'Evidence collection'), ('problem', 'Problem identification'),
        ('analysis', 'Forensic analysis'), ('findings', 'Investigation findings'), ('strategy', 'Hypothesis and design strategy'),
        ('solution', 'Solution reconstruction'), ('validation', 'Prototyping and validation'),
        ('report', 'Final investigation report'), ('outcomes', 'Outcomes and learnings'),
    ]
    stage = models.CharField(max_length=12, choices=STAGES, blank=True, default="", help_text="Which stage of the investigation report this block belongs to. Blocks with no stage continue the previous one.")
    case_study = models.ForeignKey('CaseStudy', null=True, blank=True, on_delete=models.CASCADE, related_name='blocks')
    page = models.ForeignKey('Page', null=True, blank=True, on_delete=models.CASCADE, related_name='blocks')
    order = models.IntegerField(default=0, help_text="Lower numbers appear first.")
    enabled = models.BooleanField(default=True, help_text="Untick to hide this block without deleting it.")
    block_type = models.CharField(max_length=10, choices=TYPES, default='text')

    anchor = models.SlugField(max_length=80, blank=True, default="", help_text="Optional URL anchor for the section, e.g. 'research'. Auto-made from the side-nav label if empty.")
    nav_label = models.CharField(max_length=80, blank=True, default="", help_text="Starts a NEW section and adds this label to the side navigation. Leave empty to continue the previous section.")
    heading = models.CharField(max_length=200, blank=True, default="", help_text="Heading shown above the content.")
    body = models.TextField(blank=True, default="", help_text="Text. Blank line = new paragraph. HTML such as &lt;b&gt;, &lt;ul&gt;, &lt;a&gt; is allowed. For 'Raw HTML' blocks this is the whole content.")
    image = models.ImageField(upload_to='casestudies/', blank=True, null=True)
    image_url = models.CharField(max_length=300, blank=True, default="", help_text="Path/URL if you are not uploading, e.g. /assets/projects/...")
    image2 = models.ImageField(upload_to='casestudies/', blank=True, null=True, help_text="'After' image for before/after sliders.")
    image2_url = models.CharField(max_length=300, blank=True, default="")
    caption = models.CharField(max_length=300, blank=True, default="")
    items = models.TextField(blank=True, default="", help_text="One item per line. KPIs: Title | Text | #colour(optional). Cards: Title | Text. Gallery: image path | caption. Table: first line = column titles, split by |.")
    link_label = models.CharField(max_length=80, blank=True, default="")
    link_url = models.CharField(max_length=500, blank=True, default="", help_text="Button link, or the embed URL.")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = "Content block"
        verbose_name_plural = "Content blocks"

    def __str__(self):
        return f"{self.get_block_type_display()}: {self.nav_label or self.heading or self.pk}"

    @property
    def rows(self):
        """items split into cells: [['Title', 'Text', '#colour'], ...]"""
        out = []
        for line in (self.items or '').splitlines():
            if line.strip():
                out.append([c.strip() for c in line.split('|')])
        return out

    @property
    def image_src(self):
        return self.image.url if self.image else self.image_url

    @property
    def image2_src(self):
        return self.image2.url if self.image2 else self.image2_url


# ======================================================================
# Editable copy and the About page
# ======================================================================
class SiteText(models.Model):
    """Any sentence on the site that is not part of a bigger model. Edit the value, the page updates."""
    key = models.SlugField(max_length=80, unique=True, help_text="Internal name. Do not change.")
    label = models.CharField(max_length=150, help_text="Where this text appears.")
    group = models.CharField(max_length=40, default="General")
    value = models.TextField(blank=True, help_text="Plain text. Basic HTML such as &lt;b&gt; and &lt;br&gt; is allowed.")

    class Meta:
        ordering = ['group', 'label']
        verbose_name = "Site text"
        verbose_name_plural = "Site texts (all page copy)"

    def __str__(self):
        return f"{self.group}: {self.label}"


class AboutProfile(models.Model):
    """The top of the About page (single row)."""
    heading = models.CharField(max_length=200, default="Hello 👋 <br> I am Teja Praveen Alamanda")
    photo = models.ImageField(upload_to='about/', blank=True, null=True)
    photo_url = models.CharField(max_length=300, blank=True, default="/assets/mine/raw.webp")
    body = models.TextField(blank=True, help_text="Blank line = new paragraph. &lt;b&gt;bold&lt;/b&gt; is allowed.")
    quote = models.TextField(blank=True, help_text="Pull quote under the intro. Leave empty to hide.")

    class Meta:
        verbose_name = "About: profile"
        verbose_name_plural = "About: profile"

    def __str__(self):
        return "About profile"

    def save(self, *a, **k):
        self.pk = 1
        super().save(*a, **k)

    @property
    def photo_src(self):
        return self.photo.url if self.photo else self.photo_url


class AboutSection(models.Model):
    heading = models.CharField(max_length=120)
    subtitle = models.CharField(max_length=200, blank=True, default="")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "About: section"
        verbose_name_plural = "About: sections"

    def __str__(self):
        return self.heading

    @property
    def live_activities(self):
        return self.activities.filter(enabled=True)


class AboutActivity(models.Model):
    section = models.ForeignKey(AboutSection, on_delete=models.CASCADE, related_name='activities')
    title = models.CharField(max_length=120, blank=True, default="")
    body = models.TextField(blank=True, help_text="Blank line = new paragraph.")
    images = models.TextField(blank=True, help_text="One image per line: /path/to/image.png | alt text. Uploads: add the file in Media library and paste its URL.")
    order = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']
        verbose_name = "Activity / image group"

    def __str__(self):
        return self.title or f"Group {self.pk}"

    @property
    def image_list(self):
        out = []
        for line in self.images.splitlines():
            if line.strip():
                src, _, alt = line.partition('|')
                out.append((src.strip(), alt.strip()))
        return out


class TimelineEntry(models.Model):
    """Career timeline, education and certifications for the About page (all optional, real facts only)."""
    KINDS = [('experience', 'Experience'), ('education', 'Education'), ('certification', 'Certification')]
    kind = models.CharField(max_length=14, choices=KINDS, default='experience')
    title = models.CharField(max_length=160, help_text="Role, degree or certificate name.")
    organisation = models.CharField(max_length=160, blank=True, default="")
    period = models.CharField(max_length=60, blank=True, default="", help_text="e.g. '2021 to 2024'. Leave empty if unknown.")
    description = models.TextField(blank=True, default="", help_text="One or two sentences. Blank line = new paragraph.")
    order = models.IntegerField(default=0, help_text="Lower numbers first.")
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ['kind', 'order', 'id']
        verbose_name = "About: timeline entry"
        verbose_name_plural = "About: timeline (experience, education, certifications)"

    def __str__(self):
        return f"{self.get_kind_display()}: {self.title}"


class PageView(models.Model):
    """Visits counted per day, page, source site and device type. No cookies, no IP addresses, nothing about the visitor."""
    date = models.DateField(db_index=True)
    path = models.CharField(max_length=300)
    source = models.CharField(max_length=120, blank=True, default="", help_text="The website the visitor came from. Empty means they typed the address or used a bookmark.")
    device = models.CharField(max_length=10, default='desktop')
    views = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ('date', 'path', 'source', 'device')

    def __str__(self):
        return f"{self.date} {self.path} x{self.views}"


class BlogPost(models.Model):
    """An article. Written in the admin, shown at /blog/, and can be pulled in from Medium."""
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, help_text="The web address of the post, e.g. dark-patterns-in-ux")
    summary = models.CharField(max_length=300, blank=True, default="", help_text="One or two sentences shown on the blog list and in search results.")
    body = models.TextField(help_text="Write in plain text. Leave an empty line between paragraphs. Start a line with ## to make a heading.")
    cover_image_url = models.CharField('Cover picture', max_length=255, blank=True, default="", help_text="Optional. Shown at the top of the post.")
    tags = models.CharField(max_length=200, blank=True, default="", help_text="Separate with commas, e.g. UX, Dark patterns")
    medium_url = models.URLField('Medium link', blank=True, default="", help_text="If this post also lives on Medium, paste its link. Posts pulled in from Medium fill this by themselves.")
    published_on = models.DateField(default=datetime.date.today)
    is_published = models.BooleanField('Published', default=False, help_text="Off = a draft that only you can see.")

    class Meta:
        ordering = ['-published_on', '-id']
        verbose_name = 'Blog post'

    def __str__(self):
        return self.title

    @property
    def tag_list(self):
        return [t.strip() for t in self.tags.split(',') if t.strip()]

    @property
    def minutes(self):
        return max(1, round(len((self.body or '').split()) / 210))

    def get_absolute_url(self):
        return f'/blog/{self.slug}/'
