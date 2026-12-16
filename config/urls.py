"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from django.views.generic import TemplateView
from django.views.generic.base import RedirectView
from django.conf import settings
from django.conf.urls.static import static
from portfolio import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home_view, name='home'),
    path('case-studies/<slug:slug>/', views.case_study_detail_view, name='case_study_detail'),
    path('contact/', views.contact_view, name='contact'),
    path('thank-you/', views.page_detail_view, {'slug': 'thank-you'}, name='thank-you'),
    path('about/', views.page_detail_view, {'slug': 'about'}, name='about'),
    path('skills/', RedirectView.as_view(url='/about/', permanent=False), name='skills'),
    path('blog/', views.blog_list_view, name='blog'),
    path('blog/feed/', views.blog_feed_view, name='blog_feed'),
    path('blog/<slug:slug>/', views.blog_detail_view, name='blog_post'),
    path('products/', views.products_view, name='products'),
    path('resources/', RedirectView.as_view(url='/products/', permanent=True)),
    path('works/', views.works_view, name='works'),
    path('coming-soon/', views.page_detail_view, {'slug': 'coming-soon'}, name='coming-soon'),
    path('project_1/', RedirectView.as_view(url='/case-studies/agrihitha/', permanent=True)),
    path('project_2/', RedirectView.as_view(url='/case-studies/agrihitha-mobile/', permanent=True)),
    path('project_3/', RedirectView.as_view(url='/case-studies/farmrobo/', permanent=True)),
    path('project_4/', RedirectView.as_view(url='/case-studies/itnt-hub/', permanent=True)),
    path('project_5/', RedirectView.as_view(url='/case-studies/naan-mudhalvan/', permanent=True)),
    path('project_6/', RedirectView.as_view(url='/case-studies/nutrifact/', permanent=True)),
    path('project_7/', RedirectView.as_view(url='/case-studies/speed-exam/', permanent=True)),
    path('project_8/', RedirectView.as_view(url='/case-studies/task/', permanent=True)),
    path('project_9/', RedirectView.as_view(url='/case-studies/vitti-living/', permanent=True)),
    path('project_10/', TemplateView.as_view(template_name='pages/case_studies/zora_travelapp.html')),
    path('project_11/', RedirectView.as_view(url='/case-studies/zora/', permanent=True)),
    path('privacy-policy/', views.page_detail_view, {'slug': 'privacy-policy'}, name='privacy'),
    path('terms/', views.page_detail_view, {'slug': 'terms'}, name='terms'),
    path('robots.txt', TemplateView.as_view(template_name='robots.txt', content_type='text/plain')),
    path('sitemap.xml', views.sitemap_view),
    path('<slug:slug>/', views.page_detail_view, name='page_detail'),
]

# Add backward compatibility for cached HTML links
from django.views.generic.base import RedirectView
urlpatterns += [
    path('index.html', RedirectView.as_view(url='/', permanent=True)),
    path('pages/common/whyme.html', RedirectView.as_view(url='/about/', permanent=True)),
    path('pages/common/skills.html', RedirectView.as_view(url='/skills/', permanent=True)),
    path('pages/common/resources.html', RedirectView.as_view(url='/products/', permanent=True)),
    path('pages/common/works.html', RedirectView.as_view(url='/works/', permanent=True)),
    path('pages/common/thank-you.html', RedirectView.as_view(url='/thank-you/', permanent=True)),
    path('pages/common/contact.html', RedirectView.as_view(url='/contact/', permanent=True)),
    path('pages/common/comingsoon.html', RedirectView.as_view(url='/coming-soon/', permanent=True)),
    
    path('pages/case_studies/agrihitha_web.html', RedirectView.as_view(url='/project_1/', permanent=True)),
    path('pages/case_studies/agrihithaa.html', RedirectView.as_view(url='/project_2/', permanent=True)),
    path('pages/case_studies/farmrobo_drone.html', RedirectView.as_view(url='/project_3/', permanent=True)),
    path('pages/case_studies/iTNT.html', RedirectView.as_view(url='/project_4/', permanent=True)),
    path('pages/case_studies/naanmudhalvan.html', RedirectView.as_view(url='/project_5/', permanent=True)),
    path('pages/case_studies/nutrifact.html', RedirectView.as_view(url='/project_6/', permanent=True)),
    path('pages/case_studies/speedexam.html', RedirectView.as_view(url='/project_7/', permanent=True)),
    path('pages/case_studies/task.html', RedirectView.as_view(url='/project_8/', permanent=True)),
    path('pages/case_studies/vittiliving.html', RedirectView.as_view(url='/project_9/', permanent=True)),
    path('pages/case_studies/zora_travelapp.html', RedirectView.as_view(url='/project_10/', permanent=True)),
    path('pages/case_studies/zora.html', RedirectView.as_view(url='/project_10/', permanent=True)),
]

from django.conf import settings
from django.conf.urls.static import static

# Serve css/js/assets in every environment (no separate static host configured).
from django.urls import re_path
from django.views.static import serve as _serve
for _prefix, _dir in (('css', 'css'), ('assets', 'assets'), ('js', 'js')):
    urlpatterns += [re_path(r'^%s/(?P<path>.*)$' % _prefix, _serve, {'document_root': settings.BASE_DIR / _dir})]

# Admin uploads (thumbnails, icons, case-study images) must work in production too.
urlpatterns += [re_path(r'^media/(?P<path>.*)$', _serve, {'document_root': settings.MEDIA_ROOT})]
