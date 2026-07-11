import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import CaseStudy

itnt = CaseStudy.objects.get(slug='itnt-hub')
itnt.overview = "The iTNT Digital Ecosystem was a project to build a central online platform for Tamil Nadu's deep-tech innovation hub.\n\nBefore this, startups, researchers, students, investors, and government officials had no unified space to discover programs, collaborate, or manage their activities."
itnt.role_and_timeline = "As the lead product designer, I took end-to-end ownership from understanding requirements to handoff.\n\nTimeline: Dec 2023 - Feb 2024\nDomain: GovTech"
itnt.problem_statement = "Before the digital transformation, iTNT didn't have a unified, user-friendly platform to showcase its initiatives."
itnt.challenges = "1. No single place for startups to connect.\n2. Low awareness about programs.\n3. Complex registration processes."
itnt.goals = "Business Goals: Establish digital presence, streamline programs.\nUser Goals: Seamless onboarding, easy access to information."
itnt.research = "We identified five primary user groups: Startups, Researchers, Students, Corporate Partners, and Government Officials."
itnt.research_image_url = "/assets/projects/case_studies/itnt/user_groups.webp"
itnt.approach_and_ia = "I followed an iterative design process, combining classic UX principles with practical iterations."
itnt.approach_image_url = "/assets/projects/case_studies/itnt/agile_kanban_workflow.webp"
itnt.wireframes = "Low-fidelity wireframes were created to validate layout, navigation, and user flows before visual design."
itnt.wireframes_image_url = "/assets/projects/case_studies/wireframe.jpg"
itnt.visual_design = "A modular design system was developed to ensure consistency across screens and streamline future updates."
itnt.visual_design_image_url = "/assets/projects/case_studies/itnt/final_design.webp"
itnt.testing_and_impact = "The platform successfully onboarded thousands of users in its first month, significantly reducing registration drop-offs."
itnt.conclusion_and_learnings = "Designing for a massive ecosystem taught me the importance of scalable design systems and rigorous testing."
itnt.save()

zora = CaseStudy.objects.get(slug='zora')
zora.overview = "ZORA is a self-initiated product concept I designed to reimagine how people plan and experience travel."
zora.problem_statement = "I wanted to solve the frustration modern travelers face — juggling multiple apps to research, plan, and manage trips."
zora.research = "Surveyed 20+ participants. 70% book trips through websites/apps, 80% rely on social media, 65% struggle with budgeting."
zora.research_image_url = "/assets/projects/tasks/zora/zora_travel_survey.png"
zora.approach_and_ia = "The IA was structured to keep navigation intuitive — allowing users to easily move between inspiration, planning, and booking."
zora.wireframes = "Early wireframes focused on validating navigation flow and content structure."
zora.wireframes_image_url = "/assets/projects/tasks/zora/Wireframes_1.png"
zora.visual_design = "I designed the interface to feel warm, social, and modern — combining visual storytelling with functionality."
zora.visual_design_image_url = "/assets/projects/tasks/zora/visuals.png"
zora.prototype_link = "https://www.figma.com/proto/m289BxK2Vdn1WanElwl6SH/Zora-Travel-App?node-id=1-2&t=pRiprTgyVCEF7Cf0-1"
zora.conclusion_and_learnings = "Integrating discovery, planning, and booking in one flow makes travel planning effortless."
zora.save()

print("Populated plain text structured data.")
