import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.test import Client

c = Client()
response = c.get('/')
print("HOME:", response.status_code)

response = c.get('/case-studies/zora/')
print("ZORA:", response.status_code)

response = c.get('/project_3/')
print("FARMROBO:", response.status_code)
