import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

CaseStudy.objects.get_or_create(
    slug='itnt-hub',
    defaults={
        'title': 'iTamil Nadu Technology (iTNT) Hub',
        'card_description': 'Designed a state-wide innovation platform that empowers startups and innovators to collaborate, discover programs, and scale their technology ventures through government initiatives and partnerships.',
        'card_theme_class': 'card-one card-theme-light-peach',
        'card_image_url': '/assets/projects/case_studies/itnt/cover1.webp',
        'cover_image_url': '/assets/projects/case_studies/itnt/cover1.webp',
        'project_overview': 'Placeholder overview for iTNT',
        'order': 0
    }
)

CaseStudy.objects.get_or_create(
    slug='zora',
    defaults={
        'title': 'ZORA — AI Travel App',
        'card_description': 'Created a next-gen AI travel assistant that personalizes itineraries, automates planning, and helps users discover destinations through intelligent recommendations and real-time insights.',
        'card_theme_class': 'card-two card-theme-dark',
        'card_image_url': '/assets/projects/tasks/zora/ZORA.png',
        'cover_image_url': '/assets/projects/tasks/zora/ZORA.png',
        'project_overview': 'Placeholder overview for ZORA',
        'order': 1
    }
)

CaseStudy.objects.get_or_create(
    slug='farmrobo',
    defaults={
        'title': 'Farmrobo — Smart Drone Control',
        'card_description': 'Designed a tablet app for FarmRobo drones, allowing operators to plan, control, and monitor agricultural drone operations with real-time mapping, auto-landing, and safety protocols.',
        'card_theme_class': 'card-three card-theme-light-purple',
        'card_image_url': '/assets/projects/case_studies/farmrobo/farmrobo_drone_cover.webp',
        'cover_image_url': '/assets/projects/case_studies/farmrobo/farmrobo_drone_cover.webp',
        'project_overview': '',
        'order': 2
    }
)

CaseStudy.objects.get_or_create(
    slug='agrihitha',
    defaults={
        'title': 'Agrihitha — Connected Farming Apps',
        'card_description': 'Designed mobile apps that connect farmers, operators, and field agents to book agricultural services, manage operations, and access real-time insights that strengthen the rural tech ecosystem.',
        'card_theme_class': 'card-four card-theme-light-green',
        'card_image_url': '/assets/projects/case_studies/agrihitha/agrihitha-mobile.webp',
        'cover_image_url': '/assets/projects/case_studies/agrihitha/agrihitha-mobile.webp',
        'project_overview': 'Placeholder overview for Agrihitha',
        'order': 3
    }
)
print("Database populated successfully.")
