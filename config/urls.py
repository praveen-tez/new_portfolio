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
from django.conf import settings
from django.conf.urls.static import static
from portfolio import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home_view, name='home'),
    path('case-studies/<slug:slug>/', views.case_study_detail_view, name='case_study_detail'),
    path('about/', TemplateView.as_view(template_name='pages/common/whyme.html'), name='about'),
    path('skills/', TemplateView.as_view(template_name='pages/common/skills.html'), name='skills'),
    path('resources/', TemplateView.as_view(template_name='pages/common/resources.html'), name='resources'),
    path('works/', TemplateView.as_view(template_name='pages/common/works.html'), name='works'),
    path('thank-you/', TemplateView.as_view(template_name='pages/common/thank-you.html'), name='thank-you'),
    path('contact/', views.contact_view, name='contact'),
    path('coming-soon/', TemplateView.as_view(template_name='pages/common/comingsoon.html'), name='coming-soon'),
    path('project_1/', TemplateView.as_view(template_name='pages/case_studies/agrihitha_web.html')),
    path('project_2/', TemplateView.as_view(template_name='pages/case_studies/agrihithaa.html')),
    path('project_3/', TemplateView.as_view(template_name='pages/case_studies/farmrobo_drone.html')),
    path('project_4/', TemplateView.as_view(template_name='pages/case_studies/iTNT.html')),
    path('project_5/', TemplateView.as_view(template_name='pages/case_studies/naanmudhalvan.html')),
    path('project_6/', TemplateView.as_view(template_name='pages/case_studies/nutrifact.html')),
    path('project_7/', TemplateView.as_view(template_name='pages/case_studies/speedexam.html')),
    path('project_8/', TemplateView.as_view(template_name='pages/case_studies/task.html')),
    path('project_9/', TemplateView.as_view(template_name='pages/case_studies/vittiliving.html')),
    path('project_10/', TemplateView.as_view(template_name='pages/case_studies/zora_travelapp.html')),
    path('project_11/', TemplateView.as_view(template_name='pages/case_studies/zora.html')),
    path('dashboard/', TemplateView.as_view(template_name='dashboard.html'), name='dashboard'),
    path('login/', TemplateView.as_view(template_name='login.html'), name='login'),
    path('<slug:slug>/', views.page_detail_view, name='page_detail'),
]

# Add backward compatibility for cached HTML links
from django.views.generic.base import RedirectView
urlpatterns += [
    path('index.html', RedirectView.as_view(url='/', permanent=True)),
    path('pages/common/whyme.html', RedirectView.as_view(url='/about/', permanent=True)),
    path('pages/common/skills.html', RedirectView.as_view(url='/skills/', permanent=True)),
    path('pages/common/resources.html', RedirectView.as_view(url='/resources/', permanent=True)),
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

if settings.DEBUG:
    urlpatterns += static('/css/', document_root=settings.BASE_DIR / 'css')
    urlpatterns += static('/assets/', document_root=settings.BASE_DIR / 'assets')
    urlpatterns += static('/js/', document_root=settings.BASE_DIR / 'js')

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
