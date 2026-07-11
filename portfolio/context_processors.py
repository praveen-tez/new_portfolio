from .models import MobileNavigationLink

def mobile_navigation(request):
    links = MobileNavigationLink.objects.filter(is_active=True).order_by('order')
    return {
        'mobile_nav_links': links
    }
