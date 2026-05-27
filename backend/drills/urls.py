from django.urls import path
from . import views

urlpatterns = [
    path('', views.DrillListCreateView.as_view(), name='drill_list'),
    path('<int:pk>/', views.DrillDetailView.as_view(), name='drill_detail'),
    path('<int:pk>/join/', views.join_drill, name='join_drill'),
    path('<int:pk>/complete/', views.complete_drill, name='complete_drill'),
    path('<int:pk>/participants/', views.drill_participants, name='drill_participants'),
    path('my/', views.my_drills, name='my_drills'),
]
