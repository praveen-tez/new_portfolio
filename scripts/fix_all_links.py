import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

links = {
    'itnt-hub': '/project_4/',
    'zora': '/project_11/',
    'farmrobo': '/project_3/',
    'agrihitha': '/project_1/'
}

for slug, link in links.items():
    try:
        cs = CaseStudy.objects.get(slug=slug)
        cs.website_link = link
        cs.save()
    except CaseStudy.DoesNotExist:
        pass

print("All links restored")
