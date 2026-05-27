from django.contrib import admin
from .models import DisasterModule, ModuleView

@admin.register(DisasterModule)
class DisasterModuleAdmin(admin.ModelAdmin):
    list_display = ['title', 'disaster_type', 'is_active', 'order', 'created_at']
    list_filter = ['disaster_type', 'is_active']
    search_fields = ['title', 'description']

@admin.register(ModuleView)
class ModuleViewAdmin(admin.ModelAdmin):
    list_display = ['user', 'module', 'completed', 'viewed_at']
