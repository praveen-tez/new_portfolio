import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from portfolio.models import ToolCategory, DesignTool

# Create categories
cat_ui, _ = ToolCategory.objects.get_or_create(name='UI Design', slug='ui-design', order=1)
cat_proto, _ = ToolCategory.objects.get_or_create(name='Prototyping', slug='prototyping', order=2)
cat_ai, _ = ToolCategory.objects.get_or_create(name='AI Tools', slug='ai-tools', order=3)

# Create tools
DesignTool.objects.get_or_create(
    name='Figma',
    category=cat_ui,
    description='The collaborative interface design tool.',
    url='https://figma.com',
    image_url='https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg',
    order=1
)

DesignTool.objects.get_or_create(
    name='Framer',
    category=cat_proto,
    description='Design and publish stunning sites.',
    url='https://framer.com',
    image_url='https://upload.wikimedia.org/wikipedia/commons/5/52/Framer_logo.svg',
    order=1
)

DesignTool.objects.get_or_create(
    name='Midjourney',
    category=cat_ai,
    description='AI image generation.',
    url='https://midjourney.com',
    image_url='https://upload.wikimedia.org/wikipedia/commons/e/e6/Midjourney_Emblem.png',
    order=1
)

print("Dummy data added successfully!")
