import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy, CaseStudySection
from bs4 import BeautifulSoup

def populate_zora():
    case = CaseStudy.objects.get(slug='zora')
    CaseStudySection.objects.filter(case_study=case).delete()

    with open('pages/case_studies/zora.html', 'r') as f:
        soup = BeautifulSoup(f.read(), 'html.parser')
    
    sections_to_add = [
        ('Objective', 'overview'),
        ('About', 'about'),
        ('Research', 'research'),
        ('Information Architecture', 'approach'),
        ('Wireframes', 'wireframe'),
        ('Visual Design', 'design'),
        ('Prototype', 'prototype'),
        ('Conclusion', 'conclusion'),
    ]

    for i, (title, html_id) in enumerate(sections_to_add):
        section_tag = soup.find('section', id=html_id)
        if section_tag:
            # We want the content inside <div class="mw-760"> or just the inner HTML minus the <h2>
            h2 = section_tag.find('h2')
            if h2:
                h2.extract() # Remove the <h2> as the template adds it
            content = "".join([str(c) for c in section_tag.contents]).strip()
            CaseStudySection.objects.create(
                case_study=case,
                title=title,
                html_id=html_id,
                content=content,
                order=i
            )

populate_zora()
print("Zora populated.")
