from django.db import models
from users.models import User


class DisasterModule(models.Model):
    """Educational disaster preparedness module."""

    class DisasterType(models.TextChoices):
        EARTHQUAKE = 'earthquake', 'Earthquake'
        FIRE = 'fire', 'Fire'
        FLOOD = 'flood', 'Flood'
        CHEMICAL = 'chemical', 'Chemical Hazard'
        GENERAL = 'general', 'General'

    title = models.CharField(max_length=300)
    description = models.TextField()
    content = models.TextField(help_text='Rich text content or instructions')
    video_url = models.URLField(blank=True, help_text='YouTube or external video link')
    disaster_type = models.CharField(max_length=20, choices=DisasterType.choices, default=DisasterType.GENERAL)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_modules')
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title


class ModuleView(models.Model):
    """Track which users viewed which modules."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='module_views')
    module = models.ForeignKey(DisasterModule, on_delete=models.CASCADE, related_name='views')
    viewed_at = models.DateTimeField(auto_now=True)
    completed = models.BooleanField(default=False)

    class Meta:
        unique_together = ['user', 'module']

    def __str__(self):
        return f'{self.user.username} → {self.module.title}'
