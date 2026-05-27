from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User
from .serializers import (
    RegisterSerializer, UserSerializer,
    CustomTokenObtainPairSerializer, UpdateFCMTokenSerializer
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    """Admin only — list all users."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_admin_role:
            return User.objects.filter(id=self.request.user.id)
        return User.objects.all().order_by('-created_at')


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def update_fcm_token(request):
    """Update Firebase Cloud Messaging token for push notifications."""
    serializer = UpdateFCMTokenSerializer(data=request.data)
    if serializer.is_valid():
        request.user.fcm_token = serializer.validated_data['fcm_token']
        request.user.save()
        return Response({'status': 'FCM token updated'})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_stats(request):
    """Per-user dashboard stats summary."""
    from modules.models import DisasterModule
    from drills.models import DrillParticipation
    from quizzes.models import Score

    user = request.user
    stats = {
        'total_modules': DisasterModule.objects.filter(is_active=True).count(),
        'drill_participations': DrillParticipation.objects.filter(user=user).count(),
        'completed_drills': DrillParticipation.objects.filter(user=user, completed=True).count(),
        'quiz_attempts': Score.objects.filter(user=user).count(),
        'avg_quiz_score': 0,
    }

    scores = Score.objects.filter(user=user)
    if scores.exists():
        avg = sum(s.percentage for s in scores) / scores.count()
        stats['avg_quiz_score'] = round(avg, 1)

    return Response(stats)
