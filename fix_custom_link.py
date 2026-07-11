import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

farmrobo = CaseStudy.objects.get(slug='farmrobo')
farmrobo.website_link = '/project_3/'
farmrobo.save()

agri = CaseStudy.objects.get(slug='agrihitha')
agri.website_link = '/project_1/'
agri.save()

print("Links fixed")
