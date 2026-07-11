import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import Page

try:
    about = Page.objects.get(slug='about')
    about.profile_image_url = '/assets/mine/raw.webp'
    about.save()
    print("About page image fixed.")
except Page.DoesNotExist:
    pass
