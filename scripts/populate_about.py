import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import Page

about, created = Page.objects.get_or_create(slug='about')
about.title = "About Me"
about.heading = "Hello 👋 <br> I am Teja Praveen Alamanda"
about.content = """I'm a self-taught UX & Product Designer based in Visakhapatnam (VIZAG) — passionate about crafting clean, meaningful digital experiences that solve real user problems.

Currently, I work as a Senior UX & Product Designer. Over the years, I've collaborated with cross-functional teams to lead and deliver 18+ end-to-end projects, mentoring junior designers and improving design systems.

I enjoy challenges, problem-solving, and learning new tools or methods to enhance user experience and business impact.

When not designing, I love exploring AI tools, movies, and sharing creative ideas with others."""
about.quote = '"Like Bruce Lee said — it’s not about doing 10,000 things once, but mastering one thing 10,000 times. That’s how I approach design — through <span style="font-weight: 700;">repetition, reflection,</span> and <span style="font-weight: 700;">refinement</span> — while constantly learning and adapting with each project."'
about.save()

print("About page populated.")
