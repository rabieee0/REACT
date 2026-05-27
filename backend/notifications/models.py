from django.db import models
from users.models import User


class Notification(models.Model):
    """In-app + push notification (Firebase mocked)."""

    class NotificationType(models.TextChoices):
        ALERT = 'alert', 'Emergency Alert'
        DRILL = 'drill', 'Drill Reminder'
        QUIZ = 'quiz', 'Quiz Available'
        MODULE = 'module', 'New Module'
        GENERAL = 'general', 'General'

    class TargetRole(models.TextChoices):
        ALL = 'all', 'All Users'
        STUDENT = 'student', 'Students'
        TEACHER = 'teacher', 'Teachers'
        ADMIN = 'admin', 'Admins'

    title = models.CharField(max_length=300)
    body = models.TextField()
    notification_type = models.CharField(max_length=15, choices=NotificationType.choices, default=NotificationType.GENERAL)
    target_role = models.CharField(max_length=10, choices=TargetRole.choices, default=TargetRole.ALL)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='sent_notifications')
    created_at = models.DateTimeField(auto_now_add=True)
    is_emergency = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class UserNotification(models.Model):
    """Per-user notification read status."""
    notification = models.ForeignKey(Notification, on_delete=models.CASCADE, related_name='user_notifications')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ['notification', 'user']

    def __str__(self):
        return f'{self.user.username}: {self.notification.title}'
