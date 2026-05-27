from django.contrib import admin
from .models import Drill, DrillParticipation

@admin.register(Drill)
class DrillAdmin(admin.ModelAdmin):
    list_display = ['title', 'drill_type', 'status', 'scheduled_at', 'created_by']
    list_filter = ['drill_type', 'status']

@admin.register(DrillParticipation)
class DrillParticipationAdmin(admin.ModelAdmin):
    list_display = ['user', 'drill', 'completed', 'joined_at']
    list_filter = ['completed']
