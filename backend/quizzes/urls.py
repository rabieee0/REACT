from django.urls import path
from . import views

urlpatterns = [
    path('', views.QuizListCreateView.as_view(), name='quiz_list'),
    path('<int:pk>/', views.QuizDetailView.as_view(), name='quiz_detail'),
    path('<int:quiz_pk>/questions/', views.QuestionCreateView.as_view(), name='question_create'),
    path('<int:pk>/submit/', views.submit_quiz, name='submit_quiz'),
    path('<int:pk>/leaderboard/', views.quiz_leaderboard, name='quiz_leaderboard'),
    path('my-scores/', views.my_scores, name='my_scores'),
]
