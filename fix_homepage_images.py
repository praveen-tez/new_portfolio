import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

data = {
    'itnt-hub': '/assets/projects/case_studies/itnt/cover1.webp',
    'zora': '/assets/projects/tasks/zora/ZORA.png',
    'farmrobo': '/assets/projects/case_studies/farmrobo/farmrobo_drone_cover.webp',
    'agrihitha': '/assets/projects/case_studies/agrihitha/agrihitha-mobile.webp'
}

for slug, url in data.items():
    try:
        cs = CaseStudy.objects.get(slug=slug)
        cs.card_image_url = url
        cs.save()
    except CaseStudy.DoesNotExist:
        pass

print("Fixed homepage images!")
