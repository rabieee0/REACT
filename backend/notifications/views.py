import os
import logging
from django.utils import timezone
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from users.models import User
from .models import Notification, UserNotification
from .serializers import NotificationSerializer, UserNotificationSerializer

logger = logging.getLogger(__name__)


def send_firebase_notification(tokens, title, body):
    """Mock Firebase Cloud Messaging push notification."""
    logger.info(f'[MOCK FCM] Sending "{title}" to {len(tokens)} device(s).')
    return True


def send_sms_alert(message):
    """Send SMS via Fast2SMS from backend — avoids CORS."""
    import requests as req
    api_key = os.environ.get('FAST2SMS_KEY', '')
    contacts = os.environ.get('EMERGENCY_CONTACTS', '')

    logger.info(f'[SMS DEBUG] KEY={api_key[:10] if api_key else "EMPTY"} CONTACTS={contacts}')

    if not api_key or not contacts:
        logger.info('[SMS] No API key or contacts configured — skipping.')
        return

    try:
        response = req.post(
            'https://www.fast2sms.com/dev/bulkV2',
            json={
                'route': 'q',
                'message': message,
                'language': 'english',
                'flash': 0,
                'numbers': contacts,
            },
            headers={
                'authorization': api_key,
                'Content-Type': 'application/json',
            },
            timeout=10
        )
        logger.info(f'[SMS] Response: {response.text}')
    except Exception as e:
        logger.error(f'[SMS] Failed: {e}')


class IsAdminOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated


class NotificationCreateView(generics.CreateAPIView):
    """Creates and broadcasts a notification."""
    serializer_class = NotificationSerializer
    permission_classes = [IsAdminOnly]

    def perform_create(self, serializer):
        notification = serializer.save(created_by=self.request.user)

        # Fan out to target users
        target_role = notification.target_role
        if target_role == 'all':
            users = User.objects.filter(is_active=True)
        else:
            users = User.objects.filter(role=target_role, is_active=True)

        user_notifications = [
            UserNotification(notification=notification, user=u) for u in users
        ]
        UserNotification.objects.bulk_create(user_notifications, ignore_conflicts=True)

        # Push via FCM (mocked)
        tokens = [u.fcm_token for u in users if u.fcm_token]
        if tokens:
            send_firebase_notification(tokens, notification.title, notification.body)

        # Send SMS via Fast2SMS for every notification
        send_sms_alert(f"NHCE ALERT: {notification.title}. {notification.body[:100]}")


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_notifications(request):
    """Get notifications for current user, newest first."""
    notifs = UserNotification.objects.filter(
        user=request.user
    ).select_related('notification').order_by('-notification__created_at')
    return Response(UserNotificationSerializer(notifs, many=True).data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_read(request, pk):
    """Mark a notification as read."""
    try:
        un = UserNotification.objects.get(pk=pk, user=request.user)
    except UserNotification.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    un.is_read = True
    un.read_at = timezone.now()
    un.save()
    return Response({'status': 'marked read'})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_all_read(request):
    """Mark all notifications as read."""
    UserNotification.objects.filter(user=request.user, is_read=False).update(
        is_read=True, read_at=timezone.now()
    )
    return Response({'status': 'all marked read'})


@api_view(['GET'])
@permission_classes([IsAdminOnly])
def all_notifications(request):
    """Admin view — list all sent notifications."""
    notifs = Notification.objects.all()
    return Response(NotificationSerializer(notifs, many=True).data)