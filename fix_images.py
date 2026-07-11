import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

# Restore image URLs
data = {
    'itnt-hub': {
        'card_image_url': '/assets/projects/tasks/itnt/1.png',
        'cover_image_url': '/assets/projects/tasks/itnt/itnt_cover.png',
        'research_image_url': '/assets/projects/case_studies/itnt/user_groups.webp',
        'approach_image_url': '/assets/projects/case_studies/itnt/agile_kanban_workflow.webp',
        'wireframes_image_url': '/assets/projects/case_studies/wireframe.jpg',
        'visual_design_image_url': '/assets/projects/case_studies/itnt/final_design.webp'
    },
    'zora': {
        'card_image_url': '/assets/projects/tasks/zora/zora_card.png',
        'cover_image_url': '/assets/projects/tasks/zora/zora_cover.png',
        'research_image_url': '/assets/projects/tasks/zora/zora_travel_survey.png',
        'wireframes_image_url': '/assets/projects/tasks/zora/Wireframes_1.png',
        'visual_design_image_url': '/assets/projects/tasks/zora/visuals.png'
    },
    'farmrobo-drone': {
        'card_image_url': '/assets/projects/tasks/farmrobo/farmrobo_card.png',
        'cover_image_url': '/assets/projects/tasks/farmrobo/farmrobo_cover.png'
    },
    'agrihitha': {
        'card_image_url': '/assets/projects/tasks/agrihitha/agrihitha_card.png',
        'cover_image_url': '/assets/projects/tasks/agrihitha/agrihitha_cover.png'
    }
}

for slug, images in data.items():
    try:
        cs = CaseStudy.objects.get(slug=slug)
        for k, v in images.items():
            setattr(cs, k, v)
        cs.save()
        print(f"Updated {slug}")
    except CaseStudy.DoesNotExist:
        pass
