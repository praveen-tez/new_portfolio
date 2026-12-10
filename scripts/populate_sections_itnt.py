import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy, CaseStudySection
from bs4 import BeautifulSoup

def populate_itnt():
    case = CaseStudy.objects.get(slug='itnt-hub')
    CaseStudySection.objects.filter(case_study=case).delete()

    with open('pages/case_studies/iTNT.html', 'r') as f:
        soup = BeautifulSoup(f.read(), 'html.parser')
    
    sections_to_add = [
        ('Overview', 'overview'),
        ('Role & Timeline', 'role'),
        ('Challenge', 'challenge'),
        ('Goals', 'goal'),
        ('Research', 'research'),
        ('Approach', 'approach'),
        ('Design', 'design'),
        ('Testing', 'testing'),
        ('Impact', 'impact'),
        ('Design Decisions & Learnings', 'learnings'),
    ]

    for i, (title, html_id) in enumerate(sections_to_add):
        section_tag = soup.find('section', id=html_id)
        if section_tag:
            h2 = section_tag.find('h2')
            if h2:
                h2.extract() # Remove the <h2>
            content = "".join([str(c) for c in section_tag.contents]).strip()
            CaseStudySection.objects.create(
                case_study=case,
                title=title,
                html_id=html_id,
                content=content,
                order=i
            )

populate_itnt()
print("iTNT populated.")
