from django.db import models

class MobileNavigationLink(models.Model):
    name = models.CharField(max_length=50)
    url = models.CharField(max_length=200, help_text="e.g. /works/ or https://...")
    icon_class = models.CharField(max_length=50, help_text="e.g. bx bx-home", default="bx bx-link")
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.name

class CaseStudy(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, help_text="URL slug for the case study, e.g. 'itnt-hub'")
    
    # Homepage Card Fields
    card_description = models.TextField(help_text="Short description for the homepage card")
    card_theme_class = models.CharField(max_length=50, help_text="e.g. card-theme-light-peach, card-theme-dark")
    card_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Relative path to image, e.g. /assets/projects/...")
    
    # Detail Page Header
    cover_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Relative path to cover image")
    
    # Structured Content Fields (Plain Text)
    overview = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    role_and_timeline = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    problem_statement = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    challenges = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    goals = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    
    research = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    research_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to research image")
    
    approach_and_ia = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    approach_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to approach image")
    
    wireframes = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    wireframes_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to wireframes image")
    
    visual_design = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    visual_design_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional path to visual design image")
    
    prototype_link = models.URLField(blank=True, null=True, help_text="Optional URL to Figma prototype")
    
    testing_and_impact = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    conclusion_and_learnings = models.TextField(blank=True, null=True, help_text="Plain text. New lines become paragraphs.")
    
    # Metadata
    website_link = models.URLField(blank=True, null=True)
    is_published = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']
        verbose_name_plural = "Case Studies"
        
    def __str__(self):
        return self.title

class Page(models.Model):
    title = models.CharField(max_length=200, help_text="Page title in the admin")
    slug = models.SlugField(max_length=200, unique=True, help_text="URL slug, e.g. 'about'")
    heading = models.CharField(max_length=200, blank=True, null=True, help_text="Main heading on the page, e.g. 'Hello I am...'")
    profile_image_url = models.CharField(max_length=255, blank=True, null=True, help_text="Optional profile/hero image URL, e.g. /assets/mine/raw.webp")
    content = models.TextField(help_text="Plain text. New lines become paragraphs.")
    quote = models.TextField(blank=True, null=True, help_text="Optional quote at the bottom of the page")

    def __str__(self):
        return self.title
