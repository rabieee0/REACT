from django.db import models
from users.models import User


class Drill(models.Model):
    """Disaster preparedness drill event."""

    class DrillType(models.TextChoices):
        EVACUATION = 'evacuation', 'Evacuation'
        FIRE = 'fire', 'Fire Drill'
        EARTHQUAKE = 'earthquake', 'Earthquake Drill'
        LOCKDOWN = 'lockdown', 'Lockdown'
        CHEMICAL = 'chemical', 'Chemical Hazard'

    class Status(models.TextChoices):
        SCHEDULED = 'scheduled', 'Scheduled'
        ACTIVE = 'active', 'Active'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'

    title = models.CharField(max_length=300)
    description = models.TextField()
    drill_type = models.CharField(max_length=20, choices=DrillType.choices)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.SCHEDULED)
    scheduled_at = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=30)
    location = models.CharField(max_length=300, blank=True)
    instructions = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_drills')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-scheduled_at']

    def __str__(self):
        return f'{self.title} ({self.scheduled_at.date()})'


class DrillParticipation(models.Model):
    """Track student participation in drills."""
    drill = models.ForeignKey(Drill, on_delete=models.CASCADE, related_name='participations')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='drill_participations')
    joined_at = models.DateTimeField(auto_now_add=True)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True, help_text='Observer/participant notes')

    class Meta:
        unique_together = ['drill', 'user']

    def __str__(self):
        return f'{self.user.username} → {self.drill.title}'
