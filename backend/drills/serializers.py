from rest_framework import serializers
from .models import Drill, DrillParticipation


class DrillSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    participant_count = serializers.SerializerMethodField()
    user_joined = serializers.SerializerMethodField()

    class Meta:
        model = Drill
        fields = ['id', 'title', 'description', 'drill_type', 'status',
                  'scheduled_at', 'duration_minutes', 'location', 'instructions',
                  'created_by', 'created_by_name', 'participant_count',
                  'user_joined', 'created_at']
        read_only_fields = ['id', 'created_by', 'created_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return None

    def get_participant_count(self, obj):
        return obj.participations.count()

    def get_user_joined(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.participations.filter(user=request.user).exists()
        return False


class DrillParticipationSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    drill_title = serializers.CharField(source='drill.title', read_only=True)

    class Meta:
        model = DrillParticipation
        fields = ['id', 'drill', 'drill_title', 'user', 'username',
                  'joined_at', 'completed', 'completed_at', 'notes']
        read_only_fields = ['id', 'user', 'joined_at']
