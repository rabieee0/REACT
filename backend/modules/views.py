from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import DisasterModule, ModuleView
from .serializers import DisasterModuleSerializer, ModuleViewSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    """Admin can write; others read-only."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.is_admin_role


class ModuleListCreateView(generics.ListCreateAPIView):
    serializer_class = DisasterModuleSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = DisasterModule.objects.filter(is_active=True)
        disaster_type = self.request.query_params.get('type')
        if disaster_type:
            qs = qs.filter(disaster_type=disaster_type)
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ModuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = DisasterModule.objects.all()
    serializer_class = DisasterModuleSerializer
    permission_classes = [IsAdminOrReadOnly]


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_module_viewed(request, pk):
    """Mark module as viewed/completed for current user."""
    try:
        module = DisasterModule.objects.get(pk=pk, is_active=True)
    except DisasterModule.DoesNotExist:
        return Response({'error': 'Module not found'}, status=status.HTTP_404_NOT_FOUND)

    completed = request.data.get('completed', False)
    view, _ = ModuleView.objects.get_or_create(user=request.user, module=module)
    if completed:
        view.completed = True
        view.save()

    return Response(ModuleViewSerializer(view).data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_module_progress(request):
    """Get current user's module completion progress."""
    views = ModuleView.objects.filter(user=request.user).select_related('module')
    return Response(ModuleViewSerializer(views, many=True).data)
