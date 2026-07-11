from django.contrib import admin
from .models import MobileNavigationLink, CaseStudy, Page

@admin.register(MobileNavigationLink)
class MobileNavigationLinkAdmin(admin.ModelAdmin):
    list_display = ('name', 'url', 'icon_class', 'order', 'is_active')
    list_editable = ('order', 'is_active')
    search_fields = ('name',)

@admin.register(CaseStudy)
class CaseStudyAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'is_published', 'order')
    list_editable = ('is_published', 'order')
    prepopulated_fields = {'slug': ('title',)}
    search_fields = ('title', 'card_description')

@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug')
    prepopulated_fields = {'slug': ('title',)}
    search_fields = ('title',)
