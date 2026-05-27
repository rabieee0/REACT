from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/modules/', include('modules.urls')),
    path('api/drills/', include('drills.urls')),
    path('api/quizzes/', include('quizzes.urls')),
    path('api/notifications/', include('notifications.urls')),
]
