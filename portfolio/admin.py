from django import forms
from django.contrib import admin, messages
from django.utils.safestring import mark_safe
from django.shortcuts import redirect
from django.urls import path
from django.utils.html import format_html
from .models import BoardGroup, TimelineEntry, AboutProfile, AboutSection, AboutActivity, SiteText, ContentBlock, SiteSection, Stat, TickerLine, ValueCard, ClientLogo, Testimonial, NavItem, SocialLink, MediaAsset, MobileNavigationLink, CaseStudy, Page, SiteSettings, Product, ContactMessage
from .views import send_automated_whatsapp

@admin.register(MobileNavigationLink)
class MobileNavigationLinkAdmin(admin.ModelAdmin):
    list_display = ('name', 'url', 'icon_class', 'order', 'is_active')
    list_editable = ('order', 'is_active')
    search_fields = ('name',)

ICON_SUGGESTIONS = [
    'bx bx-home', 'bx bx-briefcase', 'bx bx-user', 'bx bx-envelope', 'bx bx-file', 'bx bx-book', 'bx bx-link', 'bx bx-menu',
    'bx bx-phone', 'bx bx-lock-alt', 'bx bx-star', 'bx bx-heart', 'bx bx-code-alt', 'bx bx-palette', 'bx bx-bulb',
    'bxl bxl-linkedin', 'bxl bxl-instagram', 'bxl bxl-behance', 'bxl bxl-dribbble', 'bxl bxl-github', 'bxl bxl-twitter',
    'bxl bxl-youtube', 'bxl bxl-medium', 'bxl bxl-whatsapp', 'bxl bxl-figma',
    'fa-solid fa-house', 'fa-solid fa-briefcase', 'fa-solid fa-envelope', 'fa-solid fa-file-pdf', 'fa-solid fa-lock',
    'fa-brands fa-linkedin', 'fa-brands fa-instagram', 'fa-brands fa-behance', 'fa-brands fa-dribbble', 'fa-brands fa-github',
    'fa-brands fa-x-twitter', 'fa-brands fa-figma', 'fa-brands fa-medium',
]


class IconPickerWidget(forms.TextInput):
    """Text box with a suggestion list and a live preview of the icon."""
    def render(self, name, value, attrs=None, renderer=None):
        attrs = dict(attrs or {}, list='icon-suggestions', placeholder='e.g. bxl bxl-linkedin', size=36)
        html = super().render(name, value, attrs, renderer)
        opts = ''.join(f'<option value="{i}">' for i in ICON_SUGGESTIONS)
        preview = format_html('<span style="margin-left:12px;font-size:26px;vertical-align:middle"><i class="{}"></i></span>', value or '')
        return mark_safe(f'{html}<datalist id="icon-suggestions">{opts}</datalist>{preview}')


class IconAdminForm(forms.ModelForm):
    class Meta:
        widgets = {'icon_class': IconPickerWidget()}


class CaseStudyAdminForm(forms.ModelForm):
    new_password = forms.CharField(required=False, label='Set / change password', widget=forms.TextInput(attrs={'autocomplete': 'off'}),
                                   help_text='Type a password to protect this case study (used when Access = Password). Leave empty to keep the current one.')
    clear_password = forms.BooleanField(required=False, label='Remove the password')

    class Meta:
        model = CaseStudy
        exclude = ('password_hash',)
        help_texts = {
            'card_image': 'The picture used on the homepage, board and Works page.',
            'cover_image': 'The large picture at the top of the project page.',
        }

    def clean(self):
        data = super().clean()
        if data.get('access') == 'password' and not data.get('new_password') and not data.get('clear_password') \
                and not (self.instance and self.instance.password_hash):
            self.add_error('new_password', 'Set a password, or switch Access back to Public.')
        return data

    def save(self, commit=True):
        obj = super().save(commit=False)
        if self.cleaned_data.get('clear_password'):
            obj.password_hash = ''
            obj.access = 'public'
        elif self.cleaned_data.get('new_password'):
            obj.set_password(self.cleaned_data['new_password'])
        if commit:
            obj.save()
        return obj


class ContentBlockInline(admin.StackedInline):
    model = ContentBlock
    fk_name = 'case_study'
    extra = 0
    fieldsets = (
        (None, {'fields': (('order', 'enabled', 'block_type', 'stage'), ('nav_label', 'anchor'), 'heading', 'body'),
                'description': 'Stage = which of the ten investigation-report chapters this block sits in. Leave it empty to continue the previous block\'s stage. Chapters with no blocks are hidden automatically.'}),
        ('Media, items and links', {'classes': ('collapse',), 'fields': (('image', 'image_url'), ('image2', 'image2_url'), 'caption', 'items', ('link_label', 'link_url'))}),
    )


class PageBlockInline(ContentBlockInline):
    fk_name = 'page'


@admin.action(description='Publish selected')
def make_published(modeladmin, request, queryset):
    queryset.update(is_published=True)


@admin.action(description='Hide selected (unpublish)')
def make_hidden(modeladmin, request, queryset):
    queryset.update(is_published=False)


@admin.action(description='Make selected public')
def make_public(modeladmin, request, queryset):
    queryset.update(access='public')


@admin.register(CaseStudy)
class CaseStudyAdmin(admin.ModelAdmin):
    form = CaseStudyAdminForm
    inlines = [ContentBlockInline]
    actions = [make_published, make_hidden, make_public]
    list_display = ('thumb', 'title', 'category', 'is_published', 'show_on_board', 'show_on_home', 'show_on_works', 'order', 'view_link')
    list_display_links = ('thumb', 'title')
    list_editable = ('is_published', 'show_on_board', 'show_on_home', 'show_on_works', 'order')
    list_filter = ('is_published', 'access', 'show_on_board', 'show_on_home', 'show_on_works', 'category')
    prepopulated_fields = {'slug': ('title',)}
    search_fields = ('title', 'card_description')
    ordering = ('order',)
    fieldsets = (
        ('The project', {'fields': ('title', 'slug', 'category', 'tagline', 'card_description', 'card_image', 'cover_image'),
            'description': 'This is all a new project needs. Add the report itself under Content blocks at the bottom of this page.'}),
        ('Where it appears', {'fields': ('page_status', 'is_published', ('show_on_board', 'show_on_home', 'show_on_works'), 'access', 'new_password', 'clear_password'),
            'description': 'Locked projects still show their card (with a lock) and ask for the password when opened.'}),
        ('Case file facts (shown at the top of the page)', {'fields': ('my_role', 'team', 'timeline', 'platform', 'tools'),
            'description': 'Exact role, team size, dates. Say what you personally owned. Empty fields are hidden on the page.'}),
        ('Results, decisions and reflection', {'fields': ('metrics', 'decisions', 'accessibility_notes', 'reflection'),
            'description': 'Real facts only. Metrics: <code>value | label | how it was measured</code>, one per line. Decisions: <code>Decision | What I chose | What I rejected | Why</code>. Each shows as its own section on the case-study page.'}),
        ('Optional overrides', {'classes': ('collapse',), 'fields': (
            'order', 'works_order', 'page_title', 'works_title', 'works_description', 'filter_group', 'external_url',
            ('works_image', 'works_image_url'), 'card_image_url', 'cover_image_url', 'card_theme_class', 'works_gradient',
            'use_legacy_page', 'legacy_url')}),
        ('Old text fields (used only if there are no content blocks)', {'classes': ('collapse',), 'fields': (
            'overview', 'role_and_timeline', 'problem_statement', 'challenges', 'goals', 'research', 'approach_and_ia', 'wireframes', 'visual_design',
            'testing_and_impact', 'conclusion_and_learnings', 'prototype_link', 'website_link',
            'research_image', 'approach_and_ia_image', 'wireframes_image', 'visual_design_image', 'role_and_timeline_image' )}),
    )

    def get_fieldsets(self, request, obj=None):
        names = {f.name for f in CaseStudy._meta.get_fields()}
        out = []
        for title, opts in super().get_fieldsets(request, obj):
            flat = []
            for f in opts['fields']:
                if isinstance(f, (tuple, list)):
                    f = tuple(x for x in f if x in names or x in ('new_password', 'clear_password', 'page_status'))
                    if f: flat.append(f)
                elif f in names or f in ('new_password', 'clear_password', 'page_status'):
                    flat.append(f)
            out.append((title, dict(opts, fields=flat)))
        return out

    @admin.display(description='')
    def thumb(self, obj):
        src = obj.card_image_src
        lock = ' \U0001F512' if obj.is_protected else ''
        return format_html('<img src="{}" style="height:44px;width:72px;object-fit:cover;border-radius:6px;background:#eee"> {}', src, lock) if src else lock

    @admin.display(description='Open')
    def view_link(self, obj):
        return format_html('<a href="{}" target="_blank">View</a>', obj.card_link)

    readonly_fields = ('page_status',)

    @admin.display(description='Page status')
    def page_status(self, obj):
        if not obj.pk:
            return 'Save first, then check here.'
        n = obj.blocks.filter(enabled=True).count()
        missing = [lbl for lbl, v in (('tagline', obj.tagline), ('role', obj.my_role), ('metrics', obj.metrics), ('decisions', obj.decisions)) if not v]
        ready = 'Ready to publish.' if n >= 3 and not missing else 'Not ready: ' + ', '.join(([f'only {n} content block(s)'] if n < 3 else []) + [f'no {m}' for m in missing]) + '.'
        return format_html('{} <a href="{}" target="_blank">Open page</a>', ready, obj.card_link)


@admin.register(SiteSection)
class SiteSectionAdmin(admin.ModelAdmin):
    list_display = ('key', 'enabled', 'order', 'heading')
    list_editable = ('enabled', 'order')
    ordering = ('order',)
    fields = ('key', 'enabled', 'order', 'heading', 'description', 'button_label', 'button_url')


class OrderedAdmin(admin.ModelAdmin):
    list_editable = ('order', 'enabled')


@admin.register(Stat)
class StatAdmin(OrderedAdmin):
    list_display = ('value', 'label', 'order', 'enabled')


@admin.register(TickerLine)
class TickerLineAdmin(OrderedAdmin):
    list_display = ('text', 'style', 'order', 'enabled')


@admin.register(ValueCard)
class ValueCardAdmin(OrderedAdmin):
    list_display = ('title', 'tagline', 'order', 'enabled')


@admin.register(ClientLogo)
class ClientLogoAdmin(OrderedAdmin):
    list_display = ('name', 'order', 'enabled')


@admin.register(Testimonial)
class TestimonialAdmin(OrderedAdmin):
    list_display = ('name', 'role', 'order', 'enabled')


@admin.register(NavItem)
class NavItemAdmin(OrderedAdmin):
    form = IconAdminForm
    list_display = ('label', 'url', 'location', 'order', 'enabled')
    list_filter = ('location',)


@admin.register(SocialLink)
class SocialLinkAdmin(OrderedAdmin):
    form = IconAdminForm
    list_display = ('name', 'url', 'order', 'enabled')


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    list_display = ('title', 'file', 'copy_url', 'uploaded_at')

    @admin.display(description='URL to paste')
    def copy_url(self, obj):
        return obj.file.url


@admin.register(BoardGroup)
class BoardGroupAdmin(OrderedAdmin):
    list_display = ('name', 'categories', 'order', 'enabled')


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'menu', 'is_published')
    list_editable = ('menu', 'is_published')
    inlines = [PageBlockInline]
    prepopulated_fields = {'slug': ('title',)}
    search_fields = ('title',)

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'kind', 'status', 'featured', 'enabled', 'order')
    list_editable = ('status', 'featured', 'enabled', 'order')
    list_filter = ('kind', 'status')
    search_fields = ('name', 'tagline')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'whatsapp_number', 'contact_email', 'hero_title')
    fieldsets = (
        ('WhatsApp & Email Notifications', {
            'fields': ('whatsapp_number', 'whatsapp_api_key', 'contact_email'),
            'description': (
                '📌 <b>How to get automated WhatsApp alerts on your phone:</b><br>'
                '1. Enter your WhatsApp number with country code (e.g. <b>919876543210</b>).<br>'
                '2. On your phone, add <b>+34 623 91 22 04</b> to WhatsApp contacts (name it <i>CallMeBot</i>).<br>'
                '3. Send WhatsApp message: <b>I allow callmebot to send me messages</b> to that contact.<br>'
                '4. CallMeBot will reply with your API Key within seconds. Paste that API Key below.<br>'
                '5. Click <b>Save</b> at the bottom, then click <a href="test-whatsapp/" class="button" style="background:#25D366;color:white;padding:3px 8px;border-radius:4px;text-decoration:none;font-weight:bold;margin-left:5px;">📲 Send Test WhatsApp Alert</a> to verify!'
            )
        }),
        ('Hero Section', {
            'fields': ('hero_title', 'hero_subtitle', 'hero_description', 'availability_text', 'hero_company_name', 'hero_company_url', 'hero_company_role')
        }),
        ('Social Links & Resume', {
            'fields': ('resume_url', 'linkedin_url', 'instagram_url', 'behance_url')
        }),
        ('Impact Stats', {
            'fields': (
                ('stat_1_number', 'stat_1_label'),
                ('stat_2_number', 'stat_2_label'),
                ('stat_3_number', 'stat_3_label'),
                ('stat_4_number', 'stat_4_label'),
            )
        }),
        ('Featured Projects & Footer', {
            'fields': ('featured_projects_title', 'featured_projects_description', 'footer_text')
        }),
        ('SEO & Analytics', {
            'fields': ('seo_title', 'seo_description', 'google_analytics_id'),
            'classes': ('collapse',)
        }),
    )

    def changelist_view(self, request, extra_context=None):
        # Directly open the settings change form so users never get stuck on an empty changelist
        obj, _ = self.model.objects.get_or_create(pk=1)
        return redirect('admin:portfolio_sitesettings_change', obj.pk)

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('test-whatsapp/', self.admin_site.admin_view(self.test_whatsapp_view), name='sitesettings_test_whatsapp'),
        ]
        return custom_urls + urls

    def test_whatsapp_view(self, request):
        obj = self.model.objects.first()
        clean_phone = ''.join(c for c in str(obj.whatsapp_number) if c.isdigit()) if obj else ''
        api_key = obj.whatsapp_api_key.strip() if obj and obj.whatsapp_api_key else ''

        if not clean_phone:
            messages.warning(request, "⚠️ WhatsApp Number is not configured. Please enter your phone number with country code (e.g. 919876543210) and save first.")
        elif not api_key:
            messages.warning(request, "⚠️ WhatsApp API Key is missing. Send 'I allow callmebot to send me messages' to +34 623 91 22 04 on WhatsApp to get your free key, enter it below, and save.")
        else:
            test_msg = (
                "🚀 *Test WhatsApp Notification*\n\n"
                "Congratulations! Your portfolio WhatsApp alert system is 100% active and working.\n"
                "Whenever a visitor submits the contact form, you will receive their inquiry instantly here!"
            )
            success, detail = send_automated_whatsapp(clean_phone, test_msg, api_key)
            if success:
                messages.success(request, f"✅ Test WhatsApp message sent successfully to +{clean_phone}! Please check your WhatsApp app.")
            else:
                messages.error(request, f"❌ CallMeBot delivery failed: {detail}")

        return redirect('admin:portfolio_sitesettings_change', 1)

    def has_add_permission(self, request):
        if self.model.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'whatsapp_reply', 'created_at', 'is_read')
    list_filter = ('is_read', 'created_at')
    search_fields = ('name', 'email', 'phone', 'message')
    readonly_fields = ('name', 'email', 'phone', 'message', 'created_at')
    ordering = ('-created_at',)

    def whatsapp_reply(self, obj):
        clean = ''.join(c for c in str(obj.phone) if c.isdigit())
        if clean:
            return format_html(
                '<a href="https://wa.me/{}" target="_blank" style="display:inline-flex;align-items:center;gap:4px;background:#25D366;color:white;padding:3px 8px;border-radius:4px;font-weight:600;text-decoration:none;font-size:11px;">'
                '💬 Reply on WhatsApp'
                '</a>',
                clean
            )
        return "-"
    whatsapp_reply.short_description = "WhatsApp Action"


@admin.register(SiteText)
class SiteTextAdmin(admin.ModelAdmin):
    list_display = ('label', 'group', 'short_value')
    list_filter = ('group',)
    search_fields = ('label', 'value')
    readonly_fields = ('key', 'label', 'group')
    fields = ('label', 'group', 'key', 'value')

    @admin.display(description='Text')
    def short_value(self, obj):
        return obj.value[:90]

    def has_add_permission(self, request):
        return False


@admin.register(AboutProfile)
class AboutProfileAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not AboutProfile.objects.exists()


class AboutActivityInline(admin.StackedInline):
    model = AboutActivity
    extra = 0


@admin.register(AboutSection)
class AboutSectionAdmin(admin.ModelAdmin):
    list_display = ('heading', 'order', 'enabled')
    list_editable = ('order', 'enabled')
    inlines = [AboutActivityInline]


@admin.register(TimelineEntry)
class TimelineEntryAdmin(admin.ModelAdmin):
    # Empty-state guidance for the admin (the public About page simply hides empty sections).
    fieldsets = (
        (None, {'fields': ('kind', 'title', 'organisation', 'period', 'description', 'order', 'enabled'),
                'description': 'The About page has Experience, Education and Certifications sections. Each one appears only after you add at least one entry here, '
                               'so an empty list is fine. Add real facts only: the role, degree or certificate name, the organisation, and the period if you know it. '
                               'Experience entries with a description open and close on the page. Lower order numbers show first.'}),
    )
    list_display = ('title', 'kind', 'organisation', 'period', 'order', 'enabled')
    list_editable = ('order', 'enabled')
    list_filter = ('kind', 'enabled')
