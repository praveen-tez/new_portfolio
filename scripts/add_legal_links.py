import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import MobileNavigationLink

links_to_add = [
    {'name': 'Blogs', 'url': '/blogs/', 'icon_class': 'bx bx-book-content', 'order': 5},
    {'name': 'Privacy Policy', 'url': '/privacy-policy/', 'icon_class': 'bx bx-shield', 'order': 6},
    {'name': 'Terms & Conditions', 'url': '/terms/', 'icon_class': 'bx bx-file', 'order': 7},
]

for link_data in links_to_add:
    MobileNavigationLink.objects.update_or_create(
        name=link_data['name'],
        defaults={
            'url': link_data['url'],
            'icon_class': link_data['icon_class'],
            'order': link_data['order']
        }
    )

print("Legal links added to mobile nav!")
