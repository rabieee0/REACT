from django.db import models
from users.models import User


class Quiz(models.Model):
    """Quiz linked to disaster type."""

    class DisasterType(models.TextChoices):
        EARTHQUAKE = 'earthquake', 'Earthquake'
        FIRE = 'fire', 'Fire'
        FLOOD = 'flood', 'Flood'
        CHEMICAL = 'chemical', 'Chemical Hazard'
        GENERAL = 'general', 'General'

    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    disaster_type = models.CharField(max_length=20, choices=DisasterType.choices, default=DisasterType.GENERAL)
    time_limit_minutes = models.PositiveIntegerField(default=30, help_text='0 = no limit')
    passing_score = models.PositiveIntegerField(default=70, help_text='Percentage to pass')
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_quizzes')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'quizzes'

    def __str__(self):
        return self.title


class Question(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField()
    order = models.PositiveIntegerField(default=0)
    points = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'{self.quiz.title}: Q{self.order}'


class Answer(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='answers')
    text = models.CharField(max_length=500)
    is_correct = models.BooleanField(default=False)

    def __str__(self):
        return f'{"✓" if self.is_correct else "✗"} {self.text[:50]}'


class Score(models.Model):
    """Stores a user's quiz attempt result."""
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='scores')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_scores')
    raw_score = models.PositiveIntegerField(default=0, help_text='Points earned')
    max_score = models.PositiveIntegerField(default=0, help_text='Total possible points')
    percentage = models.FloatField(default=0.0)
    passed = models.BooleanField(default=False)
    answers_data = models.JSONField(default=dict, help_text='Snapshot of user answers')
    attempted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-attempted_at']

    def __str__(self):
        return f'{self.user.username} → {self.quiz.title}: {self.percentage:.1f}%'
