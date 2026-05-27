from django.utils import timezone
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Drill, DrillParticipation
from .serializers import DrillSerializer, DrillParticipationSerializer


class IsAdminOrTeacherOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and (
            request.user.is_admin_role or request.user.is_teacher
        )


class DrillListCreateView(generics.ListCreateAPIView):
    serializer_class = DrillSerializer
    permission_classes = [IsAdminOrTeacherOrReadOnly]

    def get_queryset(self):
        qs = Drill.objects.all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DrillDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Drill.objects.all()
    serializer_class = DrillSerializer
    permission_classes = [IsAdminOrTeacherOrReadOnly]


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def join_drill(request, pk):
    """Student joins a drill."""
    try:
        drill = Drill.objects.get(pk=pk)
    except Drill.DoesNotExist:
        return Response({'error': 'Drill not found'}, status=status.HTTP_404_NOT_FOUND)

    if drill.status == Drill.Status.CANCELLED:
        return Response({'error': 'Drill is cancelled'}, status=status.HTTP_400_BAD_REQUEST)

    participation, created = DrillParticipation.objects.get_or_create(
        drill=drill, user=request.user
    )
    return Response(
        DrillParticipationSerializer(participation).data,
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def complete_drill(request, pk):
    """Mark drill participation as completed."""
    try:
        participation = DrillParticipation.objects.get(drill_id=pk, user=request.user)
    except DrillParticipation.DoesNotExist:
        return Response({'error': 'You have not joined this drill'}, status=status.HTTP_404_NOT_FOUND)

    participation.completed = True
    participation.completed_at = timezone.now()
    participation.notes = request.data.get('notes', participation.notes)
    participation.save()
    return Response(DrillParticipationSerializer(participation).data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def drill_participants(request, pk):
    """Admin/Teacher: view all participants for a drill."""
    if not (request.user.is_admin_role or request.user.is_teacher):
        return Response({'error': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    try:
        drill = Drill.objects.get(pk=pk)
    except Drill.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

    participations = drill.participations.select_related('user')
    return Response(DrillParticipationSerializer(participations, many=True).data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_drills(request):
    """Get current user's drill participations."""
    participations = DrillParticipation.objects.filter(
        user=request.user
    ).select_related('drill')
    return Response(DrillParticipationSerializer(participations, many=True).data)
