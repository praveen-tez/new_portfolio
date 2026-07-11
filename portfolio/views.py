from django.shortcuts import render, get_object_or_404, redirect
from .models import CaseStudy, Page

def home_view(request):
    case_studies = CaseStudy.objects.filter(is_published=True).order_by('order')
    return render(request, 'index.html', {'case_studies': case_studies})

def case_study_detail_view(request, slug):
    case_study = get_object_or_404(CaseStudy, slug=slug, is_published=True)
    return render(request, 'pages/case_studies/case_study_detail.html', {'case_study': case_study})

def page_detail_view(request, slug):
    page = get_object_or_404(Page, slug=slug)
    return render(request, 'pages/common/dynamic_page.html', {'page': page})

def contact_view(request):
    if request.method == 'POST':
        name = request.POST.get('name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        message = request.POST.get('message')
        # Here you can add logic to send an email or save to database
        return redirect('thank-you')
    return render(request, 'pages/common/contact.html')
