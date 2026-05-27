from django.contrib import admin
from .models import Quiz, Question, Answer, Score

class AnswerInline(admin.TabularInline):
    model = Answer
    extra = 4

class QuestionInline(admin.StackedInline):
    model = Question
    extra = 1
    show_change_link = True

@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ['title', 'disaster_type', 'passing_score', 'is_active']
    inlines = [QuestionInline]

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    inlines = [AnswerInline]

@admin.register(Score)
class ScoreAdmin(admin.ModelAdmin):
    list_display = ['user', 'quiz', 'percentage', 'passed', 'attempted_at']
    list_filter = ['passed']
