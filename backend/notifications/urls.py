from django.urls import path
from . import views

urlpatterns = [
    path('', views.NotificationCreateView.as_view(), name='notification_create'),
    path('all/', views.all_notifications, name='all_notifications'),
    path('my/', views.my_notifications, name='my_notifications'),
    path('<int:pk>/read/', views.mark_read, name='mark_read'),
    path('read-all/', views.mark_all_read, name='mark_all_read'),
]
