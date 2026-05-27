from django.urls import path
from . import views

urlpatterns = [
    path('', views.ModuleListCreateView.as_view(), name='module_list'),
    path('<int:pk>/', views.ModuleDetailView.as_view(), name='module_detail'),
    path('<int:pk>/view/', views.mark_module_viewed, name='module_view'),
    path('my-progress/', views.my_module_progress, name='my_progress'),
]
